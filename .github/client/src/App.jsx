import { useEffect, useState } from 'react';
import api from './services/api';

function App() {
  const [status, setStatus] = useState({
    loading: true,
    connected: false,
    message: 'Connecting to BHMS API...',
  });

  useEffect(() => {
    api
      .get('/health')
      .then((res) => {
        setStatus({
          loading: false,
          connected: true,
          message: `${res.data.service} (v${res.data.version}) — Online`,
        });
      })
      .catch(() => {
        setStatus({
          loading: false,
          connected: false,
          message: 'Backend offline. Run "npm run dev" from the repository root.',
        });
      });
  }, []);

  return (
    <div style={{ maxWidth: '800px', margin: '3rem auto', padding: '0 1.5rem' }}>
      <header style={{ borderBottom: '1px solid #e4e4e7', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Bani Hostel Management System</h1>
        <p style={{ color: '#52525b', marginTop: '0.25rem' }}>
          DCIT 321 Software Evolution Simulation — University of Ghana (Legon)
        </p>
      </header>

      <section
        style={{
          padding: '1rem 1.25rem',
          borderRadius: '8px',
          backgroundColor: status.connected ? '#ecfdf5' : '#fef2f2',
          border: `1px solid ${status.connected ? '#a7f3d0' : '#fecaca'}`,
          color: status.connected ? '#065f46' : '#991b1b',
        }}
      >
        <strong>System Health:</strong> {status.message}
      </section>
    </div>
  );
}

export default App;
