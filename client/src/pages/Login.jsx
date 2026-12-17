// Screen 01 · Log in (FR-BASE-01.3, 01.4)
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';
import { Button, Field, PasswordField } from '../components/ui';
import { contacts } from '../services/mockData';
import { USE_MOCK } from '../services/api';
import { isUgEmail, UG_EMAIL_ERROR } from '../utils/validation';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function doLogin(email, password) {
    setError('');
    if (!isUgEmail(email)) {
      setError(UG_EMAIL_ERROR);
      return;
    }
    setBusy(true);
    try {
      const user = await login(email.trim(), password);
      const fallback = user.role === 'admin' ? '/admin' : user.verified ? '/home' : '/verify';
      navigate(location.state?.from || fallback, { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Could not log in.');
    } finally {
      setBusy(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    doLogin(form.email, form.password);
  }

  // Presentation shortcuts
  function demo(email) {
    setForm({ email, password: 'demo' });
    doLogin(email, 'demo');
  }

  return (
    <div className="app">
      <div className="auth">
        <div className="auth__hero">
          <div className="auth__logo">BIH</div>
          <h1 style={{ fontSize: 30, fontWeight: 800 }}>Bani Hall</h1>
          <p style={{ color: 'var(--soft)', fontSize: 14 }}>Student portal · University of Ghana, Legon</p>
        </div>

        <form className="auth__sheet" onSubmit={handleSubmit} noValidate>
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 700 }}>Welcome back</h2>
            <p className="subtitle">Log in to see your room, payments and requests.</p>
          </div>

          <Field
            label="Email"
            icon="mail"
            type="email"
            autoComplete="email"
            placeholder="Your student email"
            value={form.email}
            onChange={update('email')}
          />
          <PasswordField
            label="Password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={form.password}
            onChange={update('password')}
          />

          <div style={{ textAlign: 'right', marginTop: -6 }}>
            <Link to="/login" className="link-btn">
              Forgot password?
            </Link>
          </div>

          {error && <p className="field__error">{error}</p>}

          <Button type="submit" block disabled={busy}>
            {busy ? 'Logging in…' : 'Log in'}
          </Button>

          {USE_MOCK && (
            <div className="demo-box">
              <span className="text-xs bold">Demo mode: any UG or UPSA email and any password works</span>
              <div className="btn-row">
                <Button size="sm" variant="soft" disabled={busy} onClick={() => demo('kasante@st.ug.edu.gh')}>
                  Demo student
                </Button>
                <Button size="sm" variant="soft" disabled={busy} onClick={() => demo(`new.student${Math.floor(Math.random() * 900 + 100)}@st.ug.edu.gh`)}>
                  New student
                </Button>
                <Button size="sm" variant="soft" disabled={busy} onClick={() => demo('admin@st.ug.edu.gh')}>
                  Admin
                </Button>
              </div>
            </div>
          )}

          <p className="divider-text">New to Bani?</p>

          <div className="btn-row">
            <Button variant="outline" to="/signup">
              Register
            </Button>
            <Button variant="outline" to="/signup?stay=vacation">
              Vacation stay
            </Button>
          </div>

          <div className="note note--blue" style={{ alignItems: 'center' }}>
            <Icon name="phone" size={18} />
            <span style={{ fontWeight: 500 }}>
              Need help? Call {contacts.phone} or WhatsApp {contacts.whatsapp}
            </span>
          </div>

        </form>
      </div>
    </div>
  );
}
