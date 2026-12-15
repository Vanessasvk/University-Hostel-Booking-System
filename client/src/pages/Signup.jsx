// Screen 02 · Sign up – 4 steps (FR-BASE-01.1, 01.2)
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';
import { Button, Chips, Field, PasswordField } from '../components/ui';
import { PASSWORD_RULES, passwordStrength, STRENGTH_LABEL, suggestPassword } from '../utils/password';
import { isUgEmail, schoolForEmail, UG_EMAIL_ERROR } from '../utils/validation';

const STEPS = ['About you', 'School', 'Guardian', 'Password'];


const EMPTY = {
  firstName: '',
  lastName: '',
  studentId: '',
  email: '',
  phone: '',
  dob: '',
  gender: null,
  institution: 'University of Ghana',
  programme: '',
  level: '',
  stayType: 'Regular semester',
  guardianName: '',
  guardianPhone: '',
  guardianRelation: '',
  password: '',
  confirm: '',
  agree: false,
};

function validate(step, f) {
  const e = {};
  if (step === 0) {
    if (!f.firstName.trim()) e.firstName = 'Enter your first name';
    if (!f.lastName.trim()) e.lastName = 'Enter your last name';
    if (!/^\d{6,10}$/.test(f.studentId)) e.studentId = 'Enter your student ID (numbers only)';
    if (!isUgEmail(f.email)) e.email = UG_EMAIL_ERROR;
    if (f.phone.trim() && !/^0\d{9}$/.test(f.phone.replace(/\s/g, ''))) e.phone = 'Enter a 10-digit phone number, e.g. 024 123 4567';
    if (!f.gender) e.gender = 'Choose one';
  }
  if (step === 1) {
    if (!f.programme.trim()) e.programme = 'Enter your programme';
    if (!f.level) e.level = 'Choose your level';
  }
  if (step === 2) {
    if (f.guardianPhone.trim() && !/^0\d{9}$/.test(f.guardianPhone.replace(/\s/g, ''))) e.guardianPhone = 'Enter a 10-digit phone number';
  }
  if (step === 3) {
    if (!PASSWORD_RULES.every((r) => r.test(f.password))) e.password = 'Your password is too weak. Meet all the rules or use the suggestion below.';
    if (f.confirm !== f.password) e.confirm = 'Passwords don’t match';
    if (!f.agree) e.agree = 'Please accept the hall terms';
  }
  return e;
}

export default function Signup() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    ...EMPTY,
    stayType: params.get('stay') === 'vacation' ? 'Vacation stay' : 'Regular semester',
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [suggestion, setSuggestion] = useState(suggestPassword);
  const strength = passwordStrength(form.password);

  const set = (key) => (e) => setForm({ ...form, [key]: e?.target ? e.target.value : e });

  async function next(e) {
    e.preventDefault();
    const found = validate(step, form);
    setErrors(found);
    if (Object.keys(found).length) return;
    if (step < STEPS.length - 1) {
      if (step === 0) setForm((f) => ({ ...f, institution: schoolForEmail(f.email) || f.institution }));
      setStep(step + 1);
      window.scrollTo(0, 0);
      return;
    }
    setBusy(true);
    try {
      const { confirm, agree, ...details } = form;
      const res = await register(details);
      navigate('/verify', { replace: true, state: { devCode: res.devCode, fresh: true } });
    } catch (err) {
      setErrors({ submit: err?.response?.data?.message || err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="app">
      <div className="auth">
        <div className="auth__hero" style={{ paddingTop: 24 }}>
          <button
            type="button"
            className="page-header__back"
            style={{ background: 'var(--navy-2)', border: 0, color: '#fff' }}
            onClick={() => (step ? setStep(step - 1) : navigate('/login'))}
            aria-label="Go back"
          >
            <Icon name="back" />
          </button>
          <h1 style={{ fontSize: 26, fontWeight: 800 }}>Create your account</h1>
          <p style={{ color: 'var(--soft)', fontSize: 14, marginTop: -6 }}>
            Takes about 3 minutes. You’ll need your student ID.
          </p>
          <div className="stepper-bars" aria-hidden>
            {STEPS.map((s, i) => (
              <span key={s} className={i <= step ? 'done' : ''} />
            ))}
          </div>
          <div className="row row--between text-xs">
            <span style={{ color: 'var(--amber)', fontWeight: 700 }}>
              Step {step + 1} of 4 · {STEPS[step]}
            </span>
            {step < 3 && <span style={{ color: 'var(--soft)' }}>Next: {STEPS[step + 1]}</span>}
          </div>
        </div>

        <form className="auth__sheet" onSubmit={next} noValidate>
          {step === 0 && (
            <>
              <div className="btn-row" style={{ alignItems: 'flex-start' }}>
                <div className="note note--blue">
                <Icon name="info" size={18} />
                <span>Demo version: made-up details are fine. Only the email needs to end in @st.ug.edu.gh or @upsamail.edu.gh.</span>
              </div>
              <Field label="First name" icon="user" value={form.firstName} onChange={set('firstName')} error={errors.firstName} autoComplete="given-name" />
                <Field label="Last name" icon="user" value={form.lastName} onChange={set('lastName')} error={errors.lastName} autoComplete="family-name" />
              </div>
              <Field label="Student ID" icon="id" inputMode="numeric" maxLength={10} placeholder="e.g. 10987654" value={form.studentId} onChange={set('studentId')} error={errors.studentId} />
              <Field label="Student email" icon="mail" type="email" placeholder="you@st.ug.edu.gh or @upsamail.edu.gh" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
              <Field label="Phone number (optional)" icon="phone" type="tel" placeholder="024 123 4567" value={form.phone} onChange={set('phone')} error={errors.phone} autoComplete="tel" />
              <Field label="Date of birth (optional)" icon="cal" type="date" value={form.dob} onChange={set('dob')} error={errors.dob} />
              <div className="field">
                <span className="field__label">Gender (used for room allocation)</span>
                <div className="btn-row">
                  {['Male', 'Female'].map((g) => (
                    <Button key={g} variant={form.gender === g ? 'primary' : 'outline'} onClick={() => setForm({ ...form, gender: g })}>
                      {g}
                    </Button>
                  ))}
                </div>
                {errors.gender && <span className="field__error">{errors.gender}</span>}
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <Field label="Institution" icon="cap" as="select" value={form.institution} onChange={set('institution')}>
                <option>University of Ghana</option>
                <option>UPSA</option>
              </Field>
              <Field label="Programme" icon="book" placeholder="e.g. BSc Information Technology" value={form.programme} onChange={set('programme')} error={errors.programme} />
              <Field label="Level" icon="cap" as="select" value={form.level} onChange={set('level')} error={errors.level}>
                <option value="">Choose your level</option>
                {[100, 200, 300, 400].map((l) => (
                  <option key={l} value={l}>
                    Level {l}
                  </option>
                ))}
              </Field>
              <div className="field">
                <span className="field__label">Type of stay</span>
                <Chips options={['Regular semester', 'Vacation stay']} value={form.stayType} onChange={(v) => v && setForm({ ...form, stayType: v })} />
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <p className="text-sm text-muted">We only contact your guardian in an emergency.</p>
              <Field label="Guardian’s full name (optional)" icon="users" value={form.guardianName} onChange={set('guardianName')} error={errors.guardianName} />
              <Field label="Guardian’s phone (optional)" icon="phone" type="tel" placeholder="020 123 4567" value={form.guardianPhone} onChange={set('guardianPhone')} error={errors.guardianPhone} />
              <Field label="Relationship (optional)" icon="user" placeholder="e.g. Mother" value={form.guardianRelation} onChange={set('guardianRelation')} />
            </>
          )}

          {step === 3 && (
            <>
              <PasswordField label="Create password" value={form.password} onChange={set('password')} error={errors.password} autoComplete="new-password" />
              {form.password && (
                <div className="row" style={{ gap: 8 }}>
                  <div className="grow progress progress--light" aria-hidden>
                    <div
                      className="progress__fill"
                      style={{ width: `${(strength / 3) * 100}%`, background: ['', 'var(--red)', 'var(--amber)', 'var(--green)'][strength] }}
                    />
                  </div>
                  <span className="text-xs bold" style={{ color: ['', 'var(--red)', '#B45309', 'var(--green)'][strength] }}>
                    {STRENGTH_LABEL[strength]}
                  </span>
                </div>
              )}
              {form.password && strength < 3 && (
                <div className="note note--amber" style={{ flexDirection: 'column', gap: 8 }}>
                  <div>
                    <b>Try a stronger password</b>
                    Easy to remember, hard to guess:
                  </div>
                  <code style={{ fontSize: 15, fontWeight: 700, color: 'var(--ink)', background: '#fff', padding: '8px 10px', borderRadius: 8 }}>{suggestion}</code>
                  <div className="btn-row">
                    <Button size="sm" onClick={() => setForm({ ...form, password: suggestion, confirm: suggestion })}>
                      Use this password
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setSuggestion(suggestPassword())}>
                      Show another
                    </Button>
                  </div>
                </div>
              )}
              <div className="rules" aria-live="polite">
                {PASSWORD_RULES.map((rule) => {
                  const ok = rule.test(form.password);
                  return (
                    <div key={rule.label} className={`rule${ok ? ' rule--ok' : ''}`}>
                      <span className="rule__dot">{ok && <Icon name="check" size={11} />}</span>
                      {rule.label}
                    </div>
                  );
                })}
              </div>
              <PasswordField label="Confirm password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} autoComplete="new-password" />
              <label className="checkbox">
                <input type="checkbox" checked={form.agree} onChange={(e) => setForm({ ...form, agree: e.target.checked })} />
                <span>I agree to the Bani Hall terms, including the fee payment and refund policy.</span>
              </label>
              {errors.agree && <span className="field__error">{errors.agree}</span>}
            </>
          )}

          {errors.submit && <p className="field__error">{errors.submit}</p>}

          <Button type="submit" block disabled={busy}>
            {step < 3 ? 'Continue' : busy ? 'Creating account…' : 'Create account'}
          </Button>

          <p className="text-sm text-muted" style={{ textAlign: 'center' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ fontWeight: 700 }}>
              Log in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
