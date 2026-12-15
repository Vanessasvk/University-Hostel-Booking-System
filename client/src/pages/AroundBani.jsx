// Screen 06 · Around Bani (CR-03, change requests #7 and #9)
import { useEffect, useState } from 'react';
import Icon from '../components/Icon';
import { Badge, Button, Card, Chips, ErrorMessage, IconTile, Loading, PageTitle, Progress, Toast, useToast } from '../components/ui';
import { cancelSeat, getPlaces, getStudyRoomNow, reserveSeat, simulateStudyRoomTraffic } from '../services/hostelService';
import { USE_MOCK } from '../services/api';
import useAsync from '../utils/useAsync';
import useDbVersion from '../utils/useDb';

const GROUPS = [
  { key: 'Food', title: 'Food & drinks', icon: 'food' },
  { key: 'Salons', title: 'Salons & barbers', icon: 'scissors' },
  { key: 'Services', title: 'Services', icon: 'bag' },
];
const SERVICE_ICON = { 'Laundry service': 'shirt' };

const intl = (phone) => `233${phone.replace(/\D/g, '').replace(/^0/, '')}`;

function ago(ts, now) {
  const s = Math.max(0, Math.round((now - ts) / 1000));
  if (s < 5) return 'just now';
  if (s < 60) return `${s}s ago`;
  return `${Math.round(s / 60)} min ago`;
}

function StudyRoomCard() {
  const version = useDbVersion();
  const [now, setNow] = useState(Date.now());
  const [busy, setBusy] = useState(false);
  const [toast, showToast] = useToast();
  // eslint-disable-next-line no-unused-vars
  const room = getStudyRoomNow(version);

  // Live updates: other students arrive and leave every few seconds
  useEffect(() => {
    const clock = setInterval(() => setNow(Date.now()), 1000);
    const traffic = USE_MOCK ? setInterval(simulateStudyRoomTraffic, 5000) : null;
    return () => {
      clearInterval(clock);
      if (traffic) clearInterval(traffic);
    };
  }, []);

  const used = room.totalSeats - room.freeSeats;
  const level = room.freeSeats === 0 ? 'Full' : room.freeSeats <= 5 ? 'Almost full' : room.freeSeats <= 15 ? 'Busy' : 'Quiet';
  const minsLeft = room.myReservation ? Math.max(0, Math.round((room.myReservation - now) / 60000)) : 0;

  async function toggle() {
    setBusy(true);
    try {
      if (room.myReservation) {
        await cancelSeat();
        showToast('Reservation cancelled. Your seat is free for someone else.');
      } else {
        await reserveSeat();
        showToast('Seat reserved for 2 hours. Show your student ID at the door.');
      }
    } catch (err) {
      showToast(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card card--navy" style={{ padding: 18, gap: 12 }}>
      <div className="row" style={{ gap: 12 }}>
        <IconTile name="book" tone="white" size={44} />
        <div className="col grow">
          <b style={{ fontSize: 16 }}>{room.name}</b>
          <span className="text-xs" style={{ color: 'var(--soft)' }}>
            {room.location}
          </span>
        </div>
        <span className="live-pill">
          <span className="live-dot" /> LIVE
        </span>
      </div>
      <div className="row row--between">
        <span className="text-sm bold" aria-live="polite">
          {room.freeSeats} of {room.totalSeats} seats free · {level}
        </span>
        <span className="text-xs" style={{ color: 'var(--soft)' }}>
          Updated {ago(room.updatedAt, now)}
        </span>
      </div>
      <Progress value={(room.freeSeats / room.totalSeats) * 100} />
      <span className="text-xs" style={{ color: 'var(--soft)' }}>
        {used} people studying now{room.myReservation ? ' (including you)' : ''}
      </span>
      {room.myReservation && (
        <div className="note note--green" style={{ alignItems: 'center' }}>
          <Icon name="check" size={18} />
          <span>Your seat is held for {minsLeft >= 60 ? `${Math.floor(minsLeft / 60)} h ${minsLeft % 60} min` : `${minsLeft} min`}.</span>
        </div>
      )}
      <Button variant="light" disabled={busy || (!room.myReservation && room.freeSeats === 0)} onClick={toggle}>
        {busy ? 'Please wait…' : room.myReservation ? 'Cancel my reservation' : room.freeSeats === 0 ? 'Full right now' : 'Reserve a seat'}
      </Button>
      <Toast message={toast} />
    </div>
  );
}

export default function AroundBani() {
  const { data, loading, error, reload } = useAsync(getPlaces, []);
  const [filter, setFilter] = useState('All');
  const [open, setOpen] = useState(null);

  if (loading) return <Loading />;
  if (error) return <ErrorMessage error={error} onRetry={reload} />;

  const { places } = data;
  const show = (key) => filter === 'All' || filter === key;

  return (
    <>
      <PageTitle title="Around Bani" subtitle="Food, salons, study spaces and services inside the hall" />
      <Chips options={['All', 'Food', 'Salons', 'Study', 'Services']} value={filter} onChange={(v) => setFilter(v || 'All')} />

      {show('Study') && <StudyRoomCard />}

      {GROUPS.filter((g) => show(g.key)).map((g) => (
        <section key={g.key} className="stack">
          <h2 className="h-section">{g.title}</h2>
          <Card flush>
            {places
              .filter((p) => p.category === g.key)
              .map((p) => (
                <div key={p.id}>
                  <button type="button" className="list-item" onClick={() => setOpen(open === p.id ? null : p.id)} aria-expanded={open === p.id}>
                    <IconTile name={SERVICE_ICON[p.name] || g.icon} size={44} />
                    <div className="col grow" style={{ gap: 3 }}>
                      <b style={{ fontSize: 14 }}>{p.name}</b>
                      <span className="text-xs text-muted">{p.location}</span>
                      <span className="row" style={{ gap: 6 }}>
                        <Badge tone={p.open ? 'green' : 'red'}>{p.open ? 'Open now' : 'Closed'}</Badge>
                        <span className="row text-xs bold" style={{ gap: 3 }}>
                          <span style={{ color: 'var(--amber)', display: 'inline-flex' }}>
                            <Icon name="star" size={13} />
                          </span>
                          {p.rating.toFixed(1)}
                        </span>
                      </span>
                    </div>
                    <Icon name={open === p.id ? 'down' : 'chev'} size={18} />
                  </button>
                  {open === p.id && (
                    <div style={{ padding: '0 16px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <span className="text-xs text-muted">
                        Hours: {p.hours} · {p.phone.replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3')}
                      </span>
                      <div className="contact-actions">
                        <Button size="sm" variant="soft" icon="phone" to={`tel:${p.phone}`}>
                          Call
                        </Button>
                        <Button size="sm" variant="soft" icon="help" to={`https://wa.me/${intl(p.phone)}?text=${encodeURIComponent(`Hi ${p.name}, I found you on the Bani Hall app.`)}`} target="_blank" rel="noreferrer" style={{ color: '#15803D' }}>
                          WhatsApp
                        </Button>
                        <Button size="sm" variant="soft" icon="mail" to={`sms:${p.phone}?body=${encodeURIComponent(`Hi ${p.name}, `)}`}>
                          Message
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
          </Card>
        </section>
      ))}

      <div className="note note--blue">Run a business in Bani? Ask the hall office to list it here.</div>
    </>
  );
}
