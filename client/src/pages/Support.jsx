// Screen 08 · Support & complaints (CR-01)
import { useRef, useState } from 'react';
import Icon from '../components/Icon';
import { Badge, Button, Card, Chips, ErrorMessage, Field, IconTile, Loading, PageTitle, SectionHeader, Toast, useToast } from '../components/ui';
import { getSupport, submitComplaint } from '../services/hostelService';
import { booking } from '../services/mockData';
import useAsync from '../utils/useAsync';

const CATEGORIES = ['Plumbing', 'Electrical', 'Wi-Fi', 'Cleaning', 'Security', 'Payment', 'Other'];
const STATUS_TONE = { Submitted: 'blue', 'In progress': 'amber', Resolved: 'green' };

export default function Support() {
  const { data, loading, error, reload } = useAsync(getSupport, []);
  const fileRef = useRef(null);
  const [form, setForm] = useState({ category: null, urgency: 'Normal', details: '', photo: null });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [newTickets, setNewTickets] = useState([]);
  const [openFaq, setOpenFaq] = useState(null);
  const [toast, showToast] = useToast();

  if (loading) return <Loading />;
  if (error) return <ErrorMessage error={error} onRetry={reload} />;

  const { contacts, tickets, faqs } = data;
  const tel = (n) => `tel:${n.replace(/\s/g, '')}`;
  const wa = `https://wa.me/233${contacts.whatsapp.replace(/\s/g, '').slice(1)}`;

  async function submit(e) {
    e.preventDefault();
    const found = {};
    if (!form.category) found.category = 'Choose a category';
    if (form.details.trim().length < 10) found.details = 'Describe the problem (at least 10 characters)';
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    const ticket = await submitComplaint({ ...form, room: booking.room, photo: form.photo?.name || null });
    setNewTickets([{ id: ticket.id, title: form.details.slice(0, 40), status: 'Submitted', note: 'Just now' }, ...newTickets]);
    setForm({ category: null, urgency: 'Normal', details: '', photo: null });
    setBusy(false);
    showToast(`Complaint #${ticket.id} sent. We’ll update you here.`);
  }

  return (
    <>
      <PageTitle title="Help & support" subtitle="We usually reply within 24 hours." />

      <div className="grid-3">
        <a className="mini" href={tel(contacts.phone)}>
          <IconTile name="phone" size={38} />
          <b className="text-sm">Call</b>
          <span className="text-muted" style={{ fontSize: 11 }}>
            {contacts.phone}
          </span>
        </a>
        <a className="mini" href={wa} target="_blank" rel="noreferrer">
          <IconTile name="help" tone="green" size={38} />
          <b className="text-sm">WhatsApp</b>
          <span className="text-muted" style={{ fontSize: 11 }}>
            {contacts.whatsapp}
          </span>
        </a>
        <a className="mini" href={`mailto:${contacts.email}`}>
          <IconTile name="mail" size={38} />
          <b className="text-sm">Email</b>
          <span className="text-muted" style={{ fontSize: 11 }}>
            Hall office
          </span>
        </a>
      </div>

      <a href={tel(contacts.porterLodge)} className="note note--red" style={{ alignItems: 'center' }}>
        <Icon name="shield" />
        <div>
          <b>Security emergency?</b>
          Porters’ lodge is open 24/7 — tap to call
        </div>
      </a>

      <form id="report" className="card" onSubmit={submit} noValidate style={{ gap: 14 }}>
        <h2 className="h-section">Report a problem</h2>
        <div className="field">
          <span className="field__label">Category</span>
          <Chips options={CATEGORIES} value={form.category} onChange={(v) => setForm({ ...form, category: v })} />
          {errors.category && <span className="field__error">{errors.category}</span>}
        </div>
        <div className="btn-row">
          <Field label="Room" value={booking.room} readOnly />
          <Field label="Urgency" as="select" value={form.urgency} onChange={(e) => setForm({ ...form, urgency: e.target.value })}>
            <option>Low</option>
            <option>Normal</option>
            <option>Urgent</option>
          </Field>
        </div>
        <Field
          label="Describe the issue"
          as="textarea"
          rows={4}
          placeholder="e.g. The bathroom tap has been leaking since Monday…"
          value={form.details}
          onChange={(e) => setForm({ ...form, details: e.target.value })}
          error={errors.details}
        />
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => setForm({ ...form, photo: e.target.files[0] || null })} />
        <button type="button" className="dashed" onClick={() => fileRef.current?.click()}>
          <Icon name="camera" />
          <span className="text-sm" style={{ fontWeight: 500, fontSize: 14 }}>
            {form.photo ? form.photo.name : 'Add a photo (optional)'}
          </span>
        </button>
        <Button type="submit" block disabled={busy}>
          {busy ? 'Sending…' : 'Submit complaint'}
        </Button>
      </form>

      <SectionHeader title="My complaints" />
      {[...newTickets, ...tickets].map((t) => (
        <Card key={t.id} style={{ gap: 6 }}>
          <div className="row row--between">
            <span className="text-xs text-muted bold">#{t.id}</span>
            <Badge tone={STATUS_TONE[t.status]}>{t.status}</Badge>
          </div>
          <b style={{ fontSize: 15 }}>{t.title}</b>
          <span className="row text-xs text-muted" style={{ gap: 6 }}>
            <Icon name="clock" size={14} />
            {t.note}
          </span>
          {t.status === 'Resolved' && (
            <button type="button" className="link-btn" style={{ alignSelf: 'flex-start' }} onClick={() => showToast('Ticket reopened. The hall office has been notified.')}>
              Not fixed? Reopen (within 48 hours)
            </button>
          )}
        </Card>
      ))}

      <h2 className="h-section">FAQs</h2>
      <Card flush>
        {faqs.map((f, i) => (
          <div key={f.q}>
            <button type="button" className="list-item" onClick={() => setOpenFaq(openFaq === i ? null : i)} aria-expanded={openFaq === i}>
              <span style={{ color: 'var(--navy)', display: 'inline-flex' }}>
                <Icon name="faq" size={18} />
              </span>
              <span className="grow" style={{ fontSize: 14, fontWeight: 500 }}>
                {f.q}
              </span>
              <Icon name={openFaq === i ? 'down' : 'chev'} size={18} />
            </button>
            {openFaq === i && (
              <p className="text-sm text-muted" style={{ padding: '0 16px 14px 46px' }}>
                {f.a}
              </p>
            )}
          </div>
        ))}
      </Card>
      <Toast message={toast} />
    </>
  );
}
