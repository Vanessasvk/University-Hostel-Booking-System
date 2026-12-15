// Screen 13 · Room change request (CR-04, FR-EVO-04.1–04.3)
import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import { Button, Card, Chips, ErrorMessage, Field, IconTile, Loading, Note, PageHeader } from '../components/ui';
import { getRoomChangeOptions, submitRoomChange } from '../services/hostelService';
import { formatGHS } from '../utils/format';
import useAsync from '../utils/useAsync';

export default function RoomChangeRequest() {
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const { data, loading, error, reload } = useAsync(getRoomChangeOptions, []);
  const [form, setForm] = useState({
    reason: null,
    block: 'Perseverance',
    roomType: '2 in a room · S/C · balcony',
    moveDate: '2026-11-20',
    details: '',
    file: null,
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  if (loading) return <Loading />;
  if (error) return <ErrorMessage error={error} onRetry={reload} />;

  const { booking, reasons, blocks, roomTypes } = data;
  if (!booking) {
    return (
      <>
        <PageHeader title="Request a room change" />
        <Card style={{ alignItems: 'center', textAlign: 'center' }}>
          <IconTile name="bed" />
          <b>You don’t have a room yet</b>
          <span className="text-sm text-muted">Book a room first. You can ask to change it later.</span>
          <Button to="/rooms">Find a room</Button>
        </Card>
      </>
    );
  }
  const diff = (roomTypes[form.roomType] ?? booking.totalFee) - booking.totalFee;
  const set = (key) => (e) => setForm({ ...form, [key]: e?.target ? e.target.value : e });

  async function submit(e) {
    e.preventDefault();
    const found = {};
    if (!form.reason) found.reason = 'Choose a reason';
    if (form.details.trim().length < 10) found.details = 'Tell us a bit more (at least 10 characters)';
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    await submitRoomChange({ ...form, file: form.file?.name || null });
    navigate('/rooms/change/status');
  }

  return (
    <form onSubmit={submit} noValidate style={{ display: 'contents' }}>
      <PageHeader title="Request a room change" />
      <p className="text-sm text-muted">Requests are reviewed by the hall warden within 5 working days.</p>

      <div className="row" style={{ background: 'var(--navy)', color: '#fff', borderRadius: 16, padding: 16, gap: 12 }}>
        <span className="tile" style={{ width: 44, height: 44, background: 'var(--navy-2)', color: '#fff' }}>
          <Icon name="bed" size={22} />
        </span>
        <div className="col">
          <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--amber)' }}>CURRENT ROOM</span>
          <b style={{ fontSize: 16 }}>
            {booking.room} · {booking.block}
          </b>
          <span className="text-xs" style={{ color: 'var(--soft)' }}>
            {booking.roomType} · {formatGHS(booking.totalFee)}
          </span>
        </div>
      </div>

      <div className="field">
        <span className="field__label">Reason for change</span>
        <Chips options={reasons} value={form.reason} onChange={set('reason')} />
        {errors.reason && <span className="field__error">{errors.reason}</span>}
      </div>

      <Field label="Preferred block" icon="swap" as="select" value={form.block} onChange={set('block')}>
        {blocks.map((b) => (
          <option key={b}>{b}</option>
        ))}
      </Field>
      <Field label="Preferred room type" icon="bed" as="select" value={form.roomType} onChange={set('roomType')}>
        {Object.keys(roomTypes).map((t) => (
          <option key={t}>{t}</option>
        ))}
      </Field>
      <Field label="Earliest move date" icon="cal" type="date" min="2026-11-18" value={form.moveDate} onChange={set('moveDate')} />
      <Field
        label="Explain your request"
        as="textarea"
        rows={4}
        placeholder="e.g. I have asthma and need a room with better airflow. My clinic letter is attached."
        value={form.details}
        onChange={set('details')}
        error={errors.details}
      />

      <input
        ref={fileRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        hidden
        onChange={(e) => setForm({ ...form, file: e.target.files[0] || null })}
      />
      <button type="button" className="dashed" onClick={() => fileRef.current?.click()}>
        <Icon name="doc" />
        <span className="col">
          <b className="text-sm" style={{ fontSize: 14 }}>
            {form.file ? form.file.name : 'Attach a supporting document'}
          </b>
          <span className="text-xs text-muted">
            {form.file ? `${Math.round(form.file.size / 1024)} KB` : 'Optional · PDF or photo, e.g. a clinic letter'}
          </span>
        </span>
      </button>

      <Note title={`Estimated fee difference: ${diff > 0 ? '+ ' : diff < 0 ? '− ' : ''}${formatGHS(Math.abs(diff))}`}>
        {diff > 0 &&
          `This room type costs ${formatGHS(roomTypes[form.roomType])}. If approved, the difference is added to your plan as a new instalment.`}
        {diff < 0 && 'This room type is cheaper. If approved, the difference is credited to your next instalment.'}
        {diff === 0 && 'Same price as your current room, so nothing changes on your bill.'}
        {' '}We’ll check there is a free bed for you before the request is sent.
      </Note>

      <Button type="submit" block disabled={busy}>
        {busy ? 'Submitting…' : 'Submit request'}
      </Button>
      <Link to="/rooms/change/status" className="link-btn" style={{ textAlign: 'center' }}>
        Track my existing request
      </Link>
    </form>
  );
}
