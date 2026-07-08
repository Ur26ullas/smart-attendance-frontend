import { useState, useEffect } from 'react';
import axios from 'axios';

interface AttendanceRecord {
  id: string;
  studentName: string;
  status: string;
  timestamp: string;
}

function App() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [studentName, setStudentName] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Get the Live API base URL from our .env file
  const API_URL = import.meta.env.VITE_API_BASE_URL || 'https://smart-attendance-backend-c821.onrender.com/api/v1';

  // Fetch current attendance logs when the dashboard loads
  const fetchAttendance = async () => {
    try {
      const response = await axios.get(`${API_URL}/attendance`);
      setRecords(response.data || []);
    } catch (error) {
      console.error("Error fetching attendance records:", error);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  // Handle marking new attendance
  const handleCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim()) return;

    setLoading(true);
    setMessage('');

    try {
      const response = await axios.post(`${API_URL}/attendance`, {
        name: studentName,
        status: 'Present'
      });

      if (response.status === 200 || response.status === 201) {
        setMessage('🎉 Attendance marked successfully!');
        setStudentName('');
        fetchAttendance(); // Refresh the list
      }
    } catch (error) {
      console.error("Error saving attendance:", error);
      setMessage('❌ Failed to mark attendance. Check your connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1>Smart Attendance System</h1>
        <p>Live Dashboard Connecting to Render Cloud</p>
      </header>

      <main style={styles.mainGrid}>
        {/* Form Panel */}
        <section style={styles.card}>
          <h2>Student Check-In</h2>
          <form onSubmit={handleCheckIn} style={styles.form}>
            <label style={styles.label}>Full Name</label>
            <input 
              type="text" 
              placeholder="Enter your name" 
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              style={styles.input}
              required
            />
            <button type="submit" disabled={loading} style={styles.button}>
              {loading ? 'Processing...' : 'Mark Present'}
            </button>
          </form>
          {message && <p style={styles.message}>{message}</p>}
        </section>

        {/* Logs Panel */}
        <section style={styles.card}>
          <h2>Live Attendance Logs</h2>
          <div style={styles.tableWrapper}>
            {records.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#666' }}>No records logged yet today.</p>
            ) : (
              <table style={styles.table}>
                <thead>
                  <tr style={styles.thRow}>
                    <th style={styles.th}>Name</th>
                    <th style={styles.th}>Status</th>
                    <th style={styles.th}>Time Logged</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((record) => (
                    <tr key={record.id} style={styles.tr}>
                      <td style={styles.td}><strong>{record.studentName}</strong></td>
                      <td style={styles.td}>
                        <span style={styles.badge}>{record.status}</span>
                      </td>
                      <td style={styles.td}>
                        {new Date(record.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

// Inline styles for rapid layout prototyping
const styles: { [key: string]: React.CSSProperties } = {
  container: { fontFamily: 'system-ui, sans-serif', backgroundColor: '#f4f6f9', minHeight: '100vh', padding: '20px', color: '#333' },
  header: { textAlign: 'center', marginBottom: '40px', borderBottom: '2px solid #e2e8f0', paddingBottom: '20px' },
  mainGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', maxWidth: '1100px', margin: '0 auto' },
  card: { backgroundColor: '#ffffff', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' },
  form: { display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' },
  label: { fontWeight: '600', fontSize: '14px' },
  input: { padding: '12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '16px' },
  button: { backgroundColor: '#2563eb', color: '#fff', border: 'none', padding: '12px', borderRadius: '6px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', transition: 'background 0.2s' },
  message: { marginTop: '14px', padding: '10px', borderRadius: '6px', backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', fontWeight: '500', textAlign: 'center' },
  tableWrapper: { marginTop: '16px', overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left' },
  thRow: { backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' },
  th: { padding: '12px', color: '#475569', fontSize: '14px' },
  tr: { borderBottom: '1px solid #f1f5f9' },
  td: { padding: '12px', fontSize: '15px' },
  badge: { backgroundColor: '#dcfce7', color: '#15803d', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }
};

export default App;