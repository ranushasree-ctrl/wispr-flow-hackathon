// Tests for Work Records + Attendance. Uses a temporary data folder, so real data is never touched.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "kaamproof-test-"));
const app = require("../server");

let server;
let base;

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  base = `http://localhost:${server.address().port}`;
});
test.after(() => {
  server.close();
  fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true });
});

const postJson = (p, body) =>
  fetch(base + p, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

async function expectError(res, status) {
  assert.strictEqual(res.status, status);
  const data = await res.json();
  assert.strictEqual(data.success, false);
  assert.strictEqual(typeof data.message, "string");
  return data;
}

const validRecord = {
  workerName: "Ravi",
  workDescription: "House painting, 2 rooms",
  workDate: "2026-11-28",
  startTime: "09:00",
  endTime: "17:30",
  agreedWage: 800,
  amountPaid: 500,
};

test("work-records: save a valid record -> 201", async () => {
  const res = await postJson("/api/work-records", validRecord);
  assert.strictEqual(res.status, 201);
  const { success, record } = await res.json();
  assert.strictEqual(success, true);
  assert.ok(record.id && record.createdAt);
  assert.strictEqual(record.workerName, "Ravi");
  assert.strictEqual(record.workingHours, "8h 30m");
  assert.strictEqual(record.pendingAmount, 300);
});

test("work-records: numbers sent as strings are accepted", async () => {
  const res = await postJson("/api/work-records", { ...validRecord, workerName: "Sita", agreedWage: "600", amountPaid: "" });
  assert.strictEqual(res.status, 201);
  const { record } = await res.json();
  assert.strictEqual(record.agreedWage, 600);
  assert.strictEqual(record.amountPaid, 0);
  assert.strictEqual(record.pendingAmount, 600);
});

test("work-records: overnight shift counts past midnight", async () => {
  const res = await postJson("/api/work-records", { ...validRecord, startTime: "22:00", endTime: "06:00" });
  assert.strictEqual(res.status, 201);
  assert.strictEqual((await res.json()).record.workingHours, "8h 0m");
});

test("work-records: list returns saved records, newest work date first", async () => {
  await postJson("/api/work-records", { ...validRecord, workDate: "2026-11-29" });
  const res = await fetch(base + "/api/work-records");
  assert.strictEqual(res.status, 200);
  const data = await res.json();
  assert.strictEqual(data.success, true);
  assert.strictEqual(data.count, data.records.length);
  assert.ok(data.count >= 4);
  assert.strictEqual(data.records[0].workDate, "2026-11-29");
});

test("work-records: filter by workerName", async () => {
  const data = await (await fetch(base + "/api/work-records?workerName=sita")).json();
  assert.strictEqual(data.count, 1);
  assert.strictEqual(data.records[0].workerName, "Sita");
});

test("work-records: missing required fields -> 400", async () => {
  const data = await expectError(await postJson("/api/work-records", {}), 400);
  assert.ok(data.errors.includes("workerName is required."));
  assert.ok(data.errors.includes("workDescription is required."));
  assert.ok(data.errors.includes("agreedWage is required."));
});

test("work-records: negative wage -> 400", async () =>
  expectError(await postJson("/api/work-records", { ...validRecord, agreedWage: -5 }), 400));

test("work-records: amount paid more than agreed wage -> 400", async () => {
  const data = await expectError(await postJson("/api/work-records", { ...validRecord, amountPaid: 900 }), 400);
  assert.strictEqual(data.message, "Amount paid cannot be greater than the agreed wage.");
});

test("work-records: invalid date and time -> 400", async () =>
  expectError(await postJson("/api/work-records", { ...validRecord, workDate: "2026-02-30", startTime: "25:00" }), 400));

test("attendance: save present entry with hours -> 201", async () => {
  const res = await postJson("/api/attendance", { workerName: "Ravi", date: "2026-11-29", status: "Present", checkIn: "09:00", checkOut: "17:30" });
  assert.strictEqual(res.status, 201);
  const { entry } = await res.json();
  assert.strictEqual(entry.status, "present");
  assert.strictEqual(entry.workingHours, "8h 30m");
});

test("attendance: same worker and date again -> 409", async () =>
  expectError(await postJson("/api/attendance", { workerName: "ravi", date: "2026-11-29", status: "present" }), 409));

test("attendance: absent with times -> 400", async () =>
  expectError(await postJson("/api/attendance", { workerName: "Sita", date: "2026-11-29", status: "absent", checkIn: "09:00" }), 400));

test("attendance: invalid status -> 400", async () =>
  expectError(await postJson("/api/attendance", { workerName: "Sita", date: "2026-11-29", status: "late" }), 400));

test("attendance: list with filters", async () => {
  await postJson("/api/attendance", { workerName: "Sita", date: "2026-11-28", status: "half-day" });
  const all = await (await fetch(base + "/api/attendance")).json();
  assert.strictEqual(all.success, true);
  assert.strictEqual(all.count, 2);
  const byDate = await (await fetch(base + "/api/attendance?date=2026-11-28")).json();
  assert.strictEqual(byDate.count, 1);
  assert.strictEqual(byDate.entries[0].workerName, "Sita");
});

test("existing routes still work: health", async () => {
  const res = await fetch(base + "/api/health");
  assert.deepStrictEqual(await res.json(), { success: true, message: "Backend is running" });
});