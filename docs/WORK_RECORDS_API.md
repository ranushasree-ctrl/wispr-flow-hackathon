# Work Records & Attendance API

New endpoints added on branch `feature/work-records-attendance`. Existing endpoints (`/api/health`, `/api/transcribe`, `/api/cleanup`, `/api/rewrite`) are unchanged.

- Base URL: `http://localhost:5000`
- Storage: JSON files in `backend/data/` (created automatically, git-ignored). No database install or new packages.
- No new environment variables.
- Errors always look like: `{ "success": false, "message": "...", "errors": ["..."] }` (`errors` lists every validation problem; `message` is the first one).

## POST /api/work-records

Request (JSON). Field names match `WorkRecordWorkspace.jsx`.

| Field | Required | Rules |
| --- | --- | --- |
| `workerName` | Yes | Text, max 100 characters |
| `workDescription` | Yes | Text, max 5000 characters |
| `workDate` | No | `YYYY-MM-DD`. Defaults to today |
| `startTime` | No | `HH:MM` (24-hour) |
| `endTime` | No | `HH:MM`. Needs `startTime`. Earlier than start = past midnight |
| `agreedWage` | Yes | Number (or numeric string), 0 to 10000000 |
| `amountPaid` | No | Number, default 0. Cannot be more than `agreedWage` |
| `audioId` | No | Text, max 200 characters |

```json
{ "workerName": "Ravi", "workDescription": "House painting", "workDate": "2026-11-29",
  "startTime": "09:00", "endTime": "17:30", "agreedWage": 800, "amountPaid": 500 }
```

Success `201`. The server calculates `workingHours` and `pendingAmount`:

```json
{ "success": true, "record": {
  "id": "d557f460-d948-441d-99ca-6b7865d1e25e", "workerName": "Ravi",
  "workDescription": "House painting", "workDate": "2026-11-29",
  "startTime": "09:00", "endTime": "17:30", "workingHours": "8h 30m",
  "agreedWage": 800, "amountPaid": 500, "pendingAmount": 300,
  "createdAt": "2026-11-29T11:43:33.899Z" } }
```

Errors `400`: `workerName is required.` · `workDescription is required.` · `agreedWage is required.` · `agreedWage must be a number between 0 and 10000000.` · `amountPaid must be a number between 0 and 10000000.` · `Amount paid cannot be greater than the agreed wage.` · `workDate must be a valid date in YYYY-MM-DD format.` · `startTime must be a time in HH:MM (24-hour) format.` · `startTime is required when endTime is given.`

## GET /api/work-records

Optional query: `?workerName=Ravi` (exact match, any case). Sorted newest `workDate` first.

```json
{ "success": true, "count": 1, "records": [ { "...": "same shape as above" } ] }
```

## POST /api/attendance

| Field | Required | Rules |
| --- | --- | --- |
| `workerName` | Yes | Text, max 100 characters |
| `date` | Yes | `YYYY-MM-DD` |
| `status` | Yes | `present`, `absent` or `half-day` (any case) |
| `checkIn` | No | `HH:MM`. Not allowed when absent |
| `checkOut` | No | `HH:MM`. Needs `checkIn`. Earlier than check-in = past midnight |

```json
{ "workerName": "Ravi", "date": "2026-11-29", "status": "present", "checkIn": "09:00", "checkOut": "17:30" }
```

Success `201`:

```json
{ "success": true, "entry": {
  "id": "...", "workerName": "Ravi", "date": "2026-11-29", "status": "present",
  "checkIn": "09:00", "checkOut": "17:30", "workingHours": "8h 30m",
  "createdAt": "..." } }
```

Errors: `400` for invalid fields (`status must be one of: present, absent, half-day.`, `An absent entry cannot have checkIn or checkOut.`, etc.) · `409` `Attendance for this worker and date already exists.`

## GET /api/attendance

Optional query: `?workerName=Ravi` and/or `?date=2026-11-29`. Sorted newest `date` first.

```json
{ "success": true, "count": 1, "entries": [ { "...": "same shape as above" } ] }
```

## Not included (out of scope for today)

Edit/delete via API, authentication, PDF reports. Work Record IDs are created by the server (UUID text), not `Date.now()` numbers.

## Tests

`npm test` runs `tests/api.test.js` (existing) and `tests/records.test.js` (15 new tests, using a temporary data folder).