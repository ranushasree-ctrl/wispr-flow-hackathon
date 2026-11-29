// KaamProof Work Records + Attendance API
// Saves data to JSON files in backend/data/ (git-ignored). No database install needed.
//
//   POST /api/work-records   save a work record
//   GET  /api/work-records   list work records (newest work date first), optional ?workerName=
//   POST /api/attendance     save an attendance entry (one per worker per date)
//   GET  /api/attendance     list attendance entries, optional ?workerName= and ?date=
//
// Mounted in server.js with:  app.use("/api", require("./records"));
const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const router = express.Router();

// ---------- Storage (JSON files) ----------
const dataDir = () => process.env.DATA_DIR || path.join(__dirname, "data");

function readList(fileName) {
  try {
    const data = JSON.parse(fs.readFileSync(path.join(dataDir(), fileName), "utf8"));
    return Array.isArray(data) ? data : [];
  } catch (err) {
    if (err.code === "ENOENT") return []; // nothing saved yet
    throw err;
  }
}

function writeList(fileName, items) {
  fs.mkdirSync(dataDir(), { recursive: true });
  const file = path.join(dataDir(), fileName);
  const tmp = file + ".tmp";
  const json = JSON.stringify(items, null, 2);
  fs.writeFileSync(tmp, json, "utf8");
  try {
    fs.renameSync(tmp, file); // replace in one go, so a crash never leaves half a file
  } catch {
    fs.writeFileSync(file, json, "utf8");
    fs.rmSync(tmp, { force: true });
  }
}

function addItem(fileName, item) {
  const items = readList(fileName);
  const saved = { id: crypto.randomUUID(), ...item, createdAt: new Date().toISOString() };
  items.push(saved);
  writeList(fileName, items);
  return saved;
}

// ---------- Validation helpers ----------
const MAX_AMOUNT = 10000000; // 1 crore

const str = (v) => (typeof v === "string" ? v.trim() : "");
const isEmpty = (v) => v === undefined || v === null || (typeof v === "string" && v.trim() === "");
const toNumber = (v) =>
  typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;

function isValidDate(v) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(v + "T00:00:00Z");
  return !isNaN(d) && d.toISOString().slice(0, 10) === v;
}

const isValidTime = (v) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
const toMinutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

// Same rule as the frontend: an end time earlier than the start means work went past midnight.
function workedMinutes(start, end) {
  let diff = toMinutes(end) - toMinutes(start);
  if (diff < 0) diff += 24 * 60;
  return diff;
}

// Same text format as the frontend, e.g. "8h 30m"
const formatHours = (mins) => `${Math.floor(mins / 60)}h ${mins % 60}m`;

function checkName(value, errors) {
  const name = str(value);
  if (!name) errors.push("workerName is required.");
  else if (name.length > 100) errors.push("workerName must be 100 characters or less.");
  return name;
}

function checkTimes(start, end, startLabel, endLabel, errors) {
  if (start && !isValidTime(start)) errors.push(`${startLabel} must be a time in HH:MM (24-hour) format.`);
  if (end && !isValidTime(end)) errors.push(`${endLabel} must be a time in HH:MM (24-hour) format.`);
  if (end && !start) errors.push(`${startLabel} is required when ${endLabel} is given.`);
}

// ---------- Work Records ----------
const WORK_FILE = "work-records.json";

function validateWorkRecord(body) {
  const b = body && typeof body === "object" ? body : {};
  const errors = [];

  const workerName = checkName(b.workerName, errors);

  const workDescription = str(b.workDescription);
  if (!workDescription) errors.push("workDescription is required.");
  else if (workDescription.length > 5000) errors.push("workDescription must be 5000 characters or less.");

  let workDate = str(b.workDate);
  if (!workDate) workDate = new Date().toISOString().slice(0, 10); // same default as the frontend
  else if (!isValidDate(workDate)) errors.push("workDate must be a valid date in YYYY-MM-DD format.");

  const startTime = str(b.startTime);
  const endTime = str(b.endTime);
  checkTimes(startTime, endTime, "startTime", "endTime", errors);

  let agreedWage = NaN;
  if (isEmpty(b.agreedWage)) errors.push("agreedWage is required.");
  else {
    agreedWage = toNumber(b.agreedWage);
    if (!Number.isFinite(agreedWage) || agreedWage < 0 || agreedWage > MAX_AMOUNT)
      errors.push(`agreedWage must be a number between 0 and ${MAX_AMOUNT}.`);
  }

  let amountPaid = 0; // optional, same as the frontend
  if (!isEmpty(b.amountPaid)) {
    amountPaid = toNumber(b.amountPaid);
    if (!Number.isFinite(amountPaid) || amountPaid < 0 || amountPaid > MAX_AMOUNT)
      errors.push(`amountPaid must be a number between 0 and ${MAX_AMOUNT}.`);
  }

  if (Number.isFinite(agreedWage) && Number.isFinite(amountPaid) && amountPaid > agreedWage)
    errors.push("Amount paid cannot be greater than the agreed wage.");

  let audioId;
  if (!isEmpty(b.audioId)) {
    audioId = String(b.audioId).trim();
    if (audioId.length > 200) errors.push("audioId must be 200 characters or less.");
  }

  if (errors.length) return { errors };

  const record = {
    workerName,
    workDescription,
    workDate,
    startTime,
    endTime,
    workingHours: startTime && endTime ? formatHours(workedMinutes(startTime, endTime)) : "",
    agreedWage,
    amountPaid,
    pendingAmount: Math.max(0, agreedWage - amountPaid),
  };
  if (audioId) record.audioId = audioId;
  return { record };
}

router.post("/work-records", (req, res, next) => {
  try {
    const { errors, record } = validateWorkRecord(req.body);
    if (errors) return res.status(400).json({ success: false, message: errors[0], errors });
    res.status(201).json({ success: true, record: addItem(WORK_FILE, record) });
  } catch (err) {
    next(err);
  }
});

router.get("/work-records", (req, res, next) => {
  try {
    let records = readList(WORK_FILE);
    const name = str(req.query.workerName).toLowerCase();
    if (name) records = records.filter((r) => String(r.workerName || "").toLowerCase() === name);
    records.sort(
      (a, b) =>
        String(b.workDate).localeCompare(String(a.workDate)) ||
        String(b.createdAt).localeCompare(String(a.createdAt))
    );
    res.json({ success: true, count: records.length, records });
  } catch (err) {
    next(err);
  }
});

// ---------- Attendance ----------
const ATTENDANCE_FILE = "attendance.json";
const STATUSES = ["present", "absent", "half-day"];

function validateAttendance(body) {
  const b = body && typeof body === "object" ? body : {};
  const errors = [];

  const workerName = checkName(b.workerName, errors);

  const date = str(b.date);
  if (!date) errors.push("date is required.");
  else if (!isValidDate(date)) errors.push("date must be a valid date in YYYY-MM-DD format.");

  const status = str(b.status).toLowerCase();
  if (!STATUSES.includes(status)) errors.push(`status must be one of: ${STATUSES.join(", ")}.`);

  const checkIn = str(b.checkIn);
  const checkOut = str(b.checkOut);
  checkTimes(checkIn, checkOut, "checkIn", "checkOut", errors);
  if (status === "absent" && (checkIn || checkOut))
    errors.push("An absent entry cannot have checkIn or checkOut.");

  if (errors.length) return { errors };

  const entry = { workerName, date, status, checkIn, checkOut, workingHours: "" };
  if (checkIn && checkOut) entry.workingHours = formatHours(workedMinutes(checkIn, checkOut));
  return { entry };
}

router.post("/attendance", (req, res, next) => {
  try {
    const { errors, entry } = validateAttendance(req.body);
    if (errors) return res.status(400).json({ success: false, message: errors[0], errors });

    const duplicate = readList(ATTENDANCE_FILE).some(
      (e) => e.date === entry.date && String(e.workerName).toLowerCase() === entry.workerName.toLowerCase()
    );
    if (duplicate)
      return res
        .status(409)
        .json({ success: false, message: "Attendance for this worker and date already exists." });

    res.status(201).json({ success: true, entry: addItem(ATTENDANCE_FILE, entry) });
  } catch (err) {
    next(err);
  }
});

router.get("/attendance", (req, res, next) => {
  try {
    let entries = readList(ATTENDANCE_FILE);
    const name = str(req.query.workerName).toLowerCase();
    const date = str(req.query.date);
    if (name) entries = entries.filter((e) => String(e.workerName || "").toLowerCase() === name);
    if (date) entries = entries.filter((e) => e.date === date);
    entries.sort(
      (a, b) =>
        String(b.date).localeCompare(String(a.date)) ||
        String(b.createdAt).localeCompare(String(a.createdAt))
    );
    res.json({ success: true, count: entries.length, entries });
  } catch (err) {
    next(err);
  }
});

module.exports = router;