import { useEffect, useState } from 'react';
import { saveAttendance, getAttendance } from '../services/api';

function getTodayLocal() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function AttendanceWorkspace() {
  const [workerName, setWorkerName] = useState('');
  const [date, setDate] = useState(getTodayLocal());
  const [status, setStatus] = useState('present');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [attendanceEntries, setAttendanceEntries] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let cancelled = false;

    const loadAttendance = async () => {
      try {
        const entries = await getAttendance();

        if (!cancelled) {
          setAttendanceEntries(entries);
        }
      } catch (error) {
        if (!cancelled) {
          setMessage(error.message);
        }
      }
    };

    loadAttendance();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!workerName.trim() || !date) {
      setMessage('Please enter worker name and date.');
      return;
    }

    const attendanceData = {
      workerName: workerName.trim(),
      date,
      status,
      ...(checkIn ? { checkIn } : {}),
      ...(checkOut ? { checkOut } : {}),
    };

    try {
      setMessage('Saving attendance...');

      await saveAttendance(attendanceData);

      const entries = await getAttendance();
      setAttendanceEntries(entries);

      setMessage('Attendance saved successfully!');

      setCheckIn('');
      setCheckOut('');
    } catch (error) {
      setMessage(
        error.message || 'Unable to save attendance. Please try again.'
      );
    }
  };

  return (
    <section className="attendance-workspace">
      <h2>Attendance</h2>
      <p>Record workers' daily attendance and working times.</p>

      <form onSubmit={handleSubmit}>
        <label>
          Worker Name *
          <input
            type="text"
            value={workerName}
            onChange={(e) => setWorkerName(e.target.value)}
            placeholder="Enter worker name"
            required
          />
        </label>

        <label>
          Date *
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </label>

        <label>
          Attendance Status *
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="present">Present</option>
            <option value="absent">Absent</option>
            <option value="half-day">Half Day</option>
          </select>
        </label>

        <label>
          Check-in Time
          <input
            type="time"
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
          />
        </label>

        <label>
          Check-out Time
          <input
            type="time"
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
          />
        </label>

        <button type="submit">Save Attendance</button>

        {message && <p role="status">{message}</p>}
      </form>

      <div className="saved-attendance">
        <h3>Attendance Records</h3>

        {attendanceEntries.length === 0 ? (
          <p>No attendance records saved yet.</p>
        ) : (
          [...attendanceEntries]
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .map((entry) => (
              <div className="attendance-card" key={entry.id}>
                <h4>{entry.workerName}</h4>

                <p>Date: {entry.date}</p>
                <p>
                  Status:{' '}
                  {entry.status === 'half-day'
                    ? 'Half Day'
                    : entry.status.charAt(0).toUpperCase() +
                      entry.status.slice(1)}
                </p>

                {entry.checkIn && <p>Check-in: {entry.checkIn}</p>}
                {entry.checkOut && <p>Check-out: {entry.checkOut}</p>}
              </div>
            ))
        )}
      </div>
    </section>
  );
}

export default AttendanceWorkspace;