import { useEffect, useState } from 'react';
import { saveWorkRecord, getWorkRecords } from '../services/api';
const STORAGE_KEY = 'kaamproof_work_records';

function loadSavedRecords() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function WorkRecordWorkspace({ transcript = '', audioId = null }) {
  const [workerName, setWorkerName] = useState('');
  const [workDescription, setWorkDescription] = useState('');
  const [workDate, setWorkDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [startTime, setStartTime] = useState('');
const [endTime, setEndTime] = useState('');
  const [agreedWage, setAgreedWage] = useState('');
  const [amountPaid, setAmountPaid] = useState('');
  const [message, setMessage] = useState('');
const [editingRecordId, setEditingRecordId] = useState(null);
  // Load previously saved records when the component opens.
  const [savedRecords, setSavedRecords] = useState([]);
useEffect(() => {
  const loadRecords = async () => {
    try {
      const records = await getWorkRecords();
      setSavedRecords(records);
    } catch (error) {
      setMessage(error.message);
    }
  };

  loadRecords();
}, []);
  const pendingAmount =
    Number(agreedWage || 0) - Number(amountPaid || 0);
    const workingHours = (() => {
  if (!startTime || !endTime) return '';

  const [startHour, startMinute] = startTime.split(':').map(Number);
  const [endHour, endMinute] = endTime.split(':').map(Number);

  let start = startHour * 60 + startMinute;
  let end = endHour * 60 + endMinute;

  // Supports work that continues past midnight
  if (end < start) {
    end += 24 * 60;
  }

  const totalMinutes = end - start;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${hours}h ${minutes}m`;
})();
const handleUseTranscript = () => {
  if (!transcript.trim()) {
    setMessage('No transcript available yet. Please record audio first.');
    return;
  }

  setWorkDescription(transcript.trim());
  setMessage('Transcript added to Work Description. Please review it.');
};
 const handleSubmit = async (e) => {
  e.preventDefault();

  if (
    !workerName.trim() ||
    !workDescription.trim() ||
    agreedWage === ''
  ) {
    setMessage('Please fill in all required fields.');
    return;
  }

  if (
    Number(agreedWage) < 0 ||
    Number(amountPaid || 0) < 0
  ) {
    setMessage('Wage and payment cannot be negative.');
    return;
  }

  if (Number(amountPaid || 0) > Number(agreedWage)) {
    setMessage(
      'Amount paid cannot be greater than the agreed wage.'
    );
    return;
  }

  // Backend currently supports creating records, not editing.
  if (editingRecordId !== null) {
    setMessage(
      'Editing existing records is not supported by the backend yet.'
    );
    return;
  }

  const recordData = {
    workerName: workerName.trim(),
    workDescription: workDescription.trim(),
    workDate,
    startTime,
    endTime,
    agreedWage: Number(agreedWage),
    amountPaid: Number(amountPaid || 0),
    audioId,
  };

  try {
    setMessage('Saving work record...');

    await saveWorkRecord(recordData);

    const records = await getWorkRecords();
    setSavedRecords(records);

    setMessage('Work record saved successfully!');

    setEditingRecordId(null);
    setWorkerName('');
    setWorkDescription('');
    setStartTime('');
    setEndTime('');
    setAgreedWage('');
    setAmountPaid('');
  } catch (error) {
    console.error('Unable to save work record:', error);
    setMessage(error.message || 'Unable to save record. Please try again.');
  }
};
  const handleDeleteRecord = (id) => {
    const updatedRecords = savedRecords.filter(
      (record) => record.id !== id
    );

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedRecords)
      );

      setSavedRecords(updatedRecords);
      setMessage('Work record deleted successfully!');
    } catch (error) {
      console.error('Unable to delete work record:', error);
      setMessage('Unable to delete record. Please try again.');
    }
  };
  const handleEditRecord = (record) => {
  setEditingRecordId(record.id);
  setWorkerName(record.workerName);
  setWorkDescription(record.workDescription);
  setWorkDate(record.workDate);
    setStartTime(record.startTime || '');
  setEndTime(record.endTime || '');
  setAgreedWage(String(record.agreedWage));
  setAmountPaid(String(record.amountPaid));
  setMessage('Editing work record...');
};
  return (
    <section className="work-record-workspace">
      <h2>KaamProof Work Record</h2>
      <p>Record work details, wages and payments.</p>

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
          Work Description *
          <textarea
            value={workDescription}
            onChange={(e) => setWorkDescription(e.target.value)}
            placeholder="Example: House painting, 2 days"
            required
          />
        </label>

        <button
          type="button"
          onClick={handleUseTranscript}
          disabled={!transcript.trim()}
        >
          Use Transcript
        </button>

        <label>
          Work Date
          <input
            type="date"
            value={workDate}
            onChange={(e) => setWorkDate(e.target.value)}
          />
        </label>
<label>
  Work Start Time
  <input
    type="time"
    value={startTime}
    onChange={(e) => setStartTime(e.target.value)}
  />
</label>

<label>
  Work End Time
  <input
    type="time"
    value={endTime}
    onChange={(e) => setEndTime(e.target.value)}
  />
</label>
{workingHours !== '' && (
  <div className="working-hours">
    <strong>Total Working Hours:</strong> {workingHours}
  </div>
)}
        <label>
          Agreed Wage (₹) *
          <input
            type="number"
            min="0"
            value={agreedWage}
            onChange={(e) => setAgreedWage(e.target.value)}
            placeholder="Enter agreed wage"
            required
          />
        </label>

        <label>
          Amount Paid (₹)
          <input
            type="number"
            min="0"
            value={amountPaid}
            onChange={(e) => setAmountPaid(e.target.value)}
            placeholder="Enter amount paid"
          />
        </label>

        <div className="pending-amount">
          <strong>Pending Amount:</strong> ₹
          {Math.max(0, pendingAmount).toLocaleString('en-IN')}
        </div>

        <button type="submit">Save Work Record</button>

        {message && <p role="status">{message}</p>}
      </form>

      <div className="saved-work-records">
        <h3>Saved Work Records</h3>

        {savedRecords.length === 0 ? (
          <p>No work records saved yet.</p>
        ) : (
          [...savedRecords]
  .sort((a, b) => new Date(b.workDate) - new Date(a.workDate))
  .map((record) => (
            <div className="work-record-card" key={record.id}>
              <h4>{record.workerName}</h4>

              <p>{record.workDescription}</p>
              <p>Work Date: {record.workDate}</p>
              <p>
  <strong>Payment Status:</strong>{' '}
  {record.amountPaid >= record.agreedWage
    ? 'Paid'
    : record.amountPaid > 0
    ? 'Partially Paid'
    : 'Unpaid'}
</p>
              {record.startTime && record.endTime && (
  <>
    <p>Start Time: {record.startTime}</p>
    <p>End Time: {record.endTime}</p>
    <p>
      <strong>
        Total Working Hours: {record.workingHours}
      </strong>
    </p>
  </>
)}

              <p>
                Agreed Wage: ₹
                {record.agreedWage.toLocaleString('en-IN')}
              </p>

              <p>
                Amount Paid: ₹
                {record.amountPaid.toLocaleString('en-IN')}
              </p>

              <p
  style={{
    color: record.pendingAmount > 0 ? '#b91c1c' : '#15803d',
    backgroundColor:
      record.pendingAmount > 0 ? '#fee2e2' : '#dcfce7',
    padding: '10px',
    borderRadius: '8px',
    fontWeight: 'bold',
  }}
>
  Pending Amount: ₹
  {record.pendingAmount.toLocaleString('en-IN')}
</p>
              <button
  type="button"
  onClick={() => handleEditRecord(record)}
>
  Edit Record
</button>
                            <button
                type="button"
                onClick={() => handleDeleteRecord(record.id)}
              >
                Delete Record
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export default WorkRecordWorkspace;