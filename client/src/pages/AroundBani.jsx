// Screen 06 · Around Bani (CR-03)
import { useState } from 'react';
import Icon from '../components/Icon';
import { Badge, Button, Card, Chips, ErrorMessage, IconTile, Loading, PageTitle, Progress, Toast, useToast } from '../components/ui';
import { getPlaces, reserveSeat } from '../services/hostelService';
import useAsync from '../utils/useAsync';

const GROUPS = [
  { key: 'Food', title: 'Food & drinks', icon: 'food' },
  { key: 'Salons', title: 'Salons & barbers', icon: 'scissors' },
  { key: 'Services', title: 'Services', icon: 'bag' },
];
const SERVICE_ICON = { 'Laundry service': 'shirt' };

export default function AroundBani() {
  const { data, loading, error, reload } = useAsync(getPlaces, []);
  const [filter, setFilter] = useState('All');
  const [open, setOpen] = useState(null);
  const [reserved, setReserved] = useState(false);
  const [toast, showToast] = useToast();

  if (loading) return <Loading />;
  if (error) return <ErrorMessage error={error} onRetry={reload} />;

  const { places, studyRoom } = data;
  const freeSeats = studyRoom.freeSeats - (reserved ? 1 : 0);
  const show = (key) => filter === 'All' || filter === key;

  async function reserve() {
    await reserveSeat();
    setReserved(true);
    showToast('Seat reserved for the next 2 hours. Show your student ID at the door.');
  }

  return (
    <>
      <PageTitle title="Around Bani" subtitle="Food, salons, study spaces and services inside the hall" />
      <Chips options={['All', 'Food', 'Salons', 'Study', 'Services']} value={filter} onChange={(v) => setFilter(v || 'All')} />

      {show('Study') && (
        <div className="card card--navy" style={{ padding: 18, gap: 12 }}>
          <div className="row" style={{ gap: 12 }}>
            <IconTile name="book" tone="white" size={44} />
            <div className="col">
              <b style={{ fontSize: 16 }}>{studyRoom.name}</b>
              <span className="text-xs" style={{ color: 'var(--soft)' }}>
                {studyRoom.location}
              </span>
            </div>
          </div>
          <div className="row row--between">
            <span className="text-sm bold">
              {freeSeats} of {studyRoom.totalSeats} seats free
            </span>
            <span className="text-xs" style={{ color: 'var(--soft)' }}>
              Updated {studyRoom.updated}
            </span>
          </div>
          <Progress value={(freeSeats / studyRoom.totalSeats) * 100} />
          <Button variant="light" disabled={reserved} onClick={reserve}>
            {reserved ? 'Seat reserved ✓' : 'Reserve a seat'}
          </Button>
        </div>
      )}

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
                    <div className="row" style={{ padding: '0 16px 14px 72px', gap: 8 }}>
                      <span className="text-xs text-muted grow">Hours: {p.hours}</span>
                      <Button size="sm" variant="soft" icon="phone" to={`tel:${p.phone}`}>
                        Call
                      </Button>
                    </div>
                  )}
                </div>
              ))}
          </Card>
        </section>
      ))}

      <div className="note note--blue">Run a business in Bani? Ask the hall office to list it here.</div>
      <Toast message={toast} />
    </>
  );
}
