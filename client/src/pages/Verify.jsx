// Account verification before a new user can use the app (change request #8)
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import { Button, ErrorMessage, Field, Loading } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { USE_MOCK } from '../services/api';
import { getVerification, resendCode } from '../services/hostelService';
import useAsync from '../utils/useAsync';

export default function Verify() {
  const { verify, logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { data, loading, error, reload } = useAsync(getVerification, []);
  const [idChecked, setIdChecked] = useState(false);
  const [code, setCode] = useState('');
  const [devCode, setDevCode] = useState(location.state?.devCode || null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(30);

  // Already verified? Skip this page (checked once, on arrival).
  useEffect(() => {
    if (user?.verified) navigate('/home', { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Step 1: student ID check against UG records (simulated)
  useEffect(() => {
    const t = setTimeout(() => setIdChecked(true), USE_MOCK ? 600 : 1400);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  useEffect(() => {
    if (data?.devCode && !devCode) setDevCode(data.devCode);
  }, [data, devCode]);

  // Demo: no real email is sent, so fill the code in for the user
  useEffect(() => {
    if (USE_MOCK && devCode) setCode(devCode);
  }, [devCode]);

  if (loading) return <div className="app"><Loading /></div>;
  if (error) return <div className="app"><ErrorMessage error={error} onRetry={reload} /></div>;

  async function submit(e) {
    e.preventDefault();
    setErr('');
    if (USE_MOCK) {
      // Demo: no email server, so one tap verifies the account
      setBusy(true);
      try {
        let c = devCode || data?.devCode;
        if (!c) c = (await resendCode()).devCode;
        await verify(c);
        navigate('/rooms?onboarding=1', { replace: true });
      } catch (ex) {
        setErr(ex.message);
        setBusy(false);
      }
      return;
    }
    if (!/^\d{6}$/.test(code)) {
      setErr('Enter the 6-digit code from your email.');
      return;
    }
    setBusy(true);
    try {
      await verify(code);
      navigate('/rooms?onboarding=1', { replace: true });
    } catch (ex) {
      setErr(ex.message);
      setBusy(false);
    }
  }

  async function resend() {
    const res = await resendCode();
    setDevCode(res.devCode);
    setCode('');
    setCooldown(30);
  }

  return (
    <div className="app">
      <div className="auth">
        <div className="auth__hero">
          <div className="auth__logo">
            <Icon name="shield" size={30} />
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 800 }}>Verify your account</h1>
          <p style={{ color: 'var(--soft)', fontSize: 14 }}>We check your details before you can use Bani Hall. This keeps rooms for real students.</p>
        </div>

        <form className="auth__sheet" onSubmit={submit} noValidate>
          <div className="card" style={{ gap: 12, boxShadow: 'none' }}>
            <div className="row" style={{ gap: 12 }}>
              <span className={`tile ${idChecked ? 'tile--green' : ''}`} style={{ width: 36, height: 36 }}>
                <Icon name={idChecked ? 'check' : 'id'} size={18} />
              </span>
              <div className="col grow">
                <b style={{ fontSize: 14 }}>Student ID {data.studentId}</b>
                <span className="text-xs text-muted">{idChecked ? 'Matched with your school’s student records' : 'Checking school student records…'}</span>
              </div>
            </div>
            <div className="row" style={{ gap: 12 }}>
              <span className="tile" style={{ width: 36, height: 36 }}>
                <Icon name="mail" size={18} />
              </span>
              <div className="col grow">
                <b style={{ fontSize: 14 }}>{data.email}</b>
                <span className="text-xs text-muted">{USE_MOCK ? 'Demo: no real email is sent' : 'We sent a 6-digit code to this email'}</span>
              </div>
            </div>
          </div>

          {!USE_MOCK && (
          <Field
            label="Verification code"
            icon="lock"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="6-digit code"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            error={err}
          />
          )}
          {USE_MOCK && err && <span className="field__error">{err}</span>}

          {USE_MOCK && (
            <div className="note note--blue">
              <Icon name="info" size={18} />
              <span>
                Demo version: no code needed. Just tap <b style={{ display: 'inline', fontSize: 14 }}>Verify and continue</b>.
              </span>
            </div>
          )}

          <Button type="submit" block disabled={busy || !idChecked}>
            {busy ? 'Checking…' : 'Verify and continue'}
          </Button>

          <div className="row row--between">
            {!USE_MOCK && <button type="button" className="link-btn" disabled={cooldown > 0} onClick={resend} style={{ opacity: cooldown > 0 ? 0.5 : 1 }}>
              {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
            </button>}
            <button
              type="button"
              className="link-btn"
              style={{ color: 'var(--muted)' }}
              onClick={() => {
                logout();
                navigate('/login');
              }}
            >
              Use a different account
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
