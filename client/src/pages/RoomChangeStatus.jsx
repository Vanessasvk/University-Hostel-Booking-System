// Screen 14 · Room change status (CR-04, FR-EVO-04.4–04.7)
import { useState } from 'react';
import Icon from '../components/Icon';
import { Badge, Button, Card, ErrorMessage, IconTile, Loading, PageHeader, Toast, useToast } from '../components/ui';
import { cancelRoomChange, getRoomChange } from '../services/hostelService';
import { formatDate } from '../utils/format';
import useAsync from '../utils/useAsync';

const TONE = { Submitted: 'blue', 'Under review': 'amber', Approved: 'green', Declined: 'red', Cancelled: 'red' };

export default function RoomChangeStatus() {
  const { data, loading, error, reload } = useAsync(getRoomChange, []);
  const [cancelled, setCancelled] = useState(false);
  const [toast, showToast] = useToast();

  if (loading) return <Loading />;
  if (error) return <ErrorMessage error={error} onRetry={reload} />;

  if (!data) {
    return (
      <>
        <PageHeader title="My room change" />
        <Card style={{ alignItems: 'center', textAlign: 'center' }}>
          <IconTile name="swap" />
          <b>No room change requests</b>
          <span className="text-sm text-muted">If you need to move, you can send a request to the hall warden.</span>
          <Button to="/rooms/change">Request a room change</Button>
        </Card>
      </>
    );
  }

  const status = cancelled ? 'Cancelled' : data.status;
  const canCancel = !cancelled && ['Submitted', 'Under review'].includes(data.status);

  return (
    <>
      <PageHeader title="My room change" />

      <Card>
        <div className="row row--between">
          <span className="text-xs text-muted bold">{data.id}</span>
          <Badge tone={TONE[status]}>{status}</Badge>
        </div>
        <div className="row">
          <div className="col grow" style={{ background: 'var(--bg)', borderRadius: 12, padding: 12 }}>
            <span className="text-muted bold" style={{ fontSize: 11 }}>
              FROM
            </span>
            <b style={{ fontSize: 18, fontWeight: 800, color: 'var(--navy)' }}>{data.from.room}</b>
            <span className="text-muted" style={{ fontSize: 11 }}>
              {data.from.label}
            </span>
          </div>
          <span style={{ color: 'var(--navy)' }}>
            <Icon name="arrow" size={22} />
          </span>
          <div className="col grow" style={{ background: 'var(--blue-bg)', borderRadius: 12, padding: 12 }}>
            <span className="text-muted bold" style={{ fontSize: 11 }}>
              TO
            </span>
            <b style={{ fontSize: 18, fontWeight: 800, color: 'var(--navy)' }}>{data.to.room}</b>
            <span className="text-muted" style={{ fontSize: 11 }}>
              {data.to.label}
            </span>
          </div>
        </div>
        <span className="text-xs text-muted">
          Reason: {data.reason} · submitted {formatDate(data.submitted)}
        </span>
      </Card>

      <h2 className="h-section">Progress</h2>
      <Card>
        <ol className="steps" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {data.steps.map((s, i) => {
            const last = i === data.steps.length - 1;
            return (
              <li key={s.title} className="step">
                <div className="step__rail">
                  <span className={`step__dot${s.state === 'now' ? ' step__dot--now' : s.state === 'todo' ? ' step__dot--todo' : ''}`}>
                    {s.state === 'done' && <Icon name="check" size={14} />}
                  </span>
                  {!last && <span className={`step__line${data.steps[i + 1].state === 'todo' ? ' step__line--todo' : ''}`} />}
                </div>
                <div className="step__body">
                  <b style={{ fontSize: 14, color: s.state === 'now' ? 'var(--navy)' : undefined, fontWeight: s.state === 'now' ? 800 : 700 }}>
                    {s.title}
                  </b>
                  <p className="text-xs text-muted">{s.detail}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </Card>

      <div className="btn-row">
        <Button variant="outline" size="sm" icon="cal" onClick={() => showToast('Move day added to your calendar.')}>
          Add to calendar
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!canCancel}
          style={{ color: canCancel ? 'var(--red)' : undefined }}
          title={canCancel ? undefined : 'Requests can only be cancelled before they are approved'}
          onClick={async () => {
            await cancelRoomChange();
            setCancelled(true);
            showToast('Request cancelled.');
          }}
        >
          Cancel request
        </Button>
      </div>

      <h2 className="h-section">Earlier requests</h2>
      <Card flush>
        {(data.history || []).length === 0 && <p className="text-sm text-muted" style={{ padding: 16 }}>No earlier requests.</p>}
        {(data.history || []).map((h) => (
          <div key={h.id} className="list-item">
            <div className="col grow">
              <b style={{ fontSize: 14 }}>
                {h.id} · {h.reason}
              </b>
              <span className="text-xs text-muted">{h.label}</span>
            </div>
            <Badge tone={TONE[h.status]}>{h.status}</Badge>
          </div>
        ))}
      </Card>
      <Toast message={toast} />
    </>
  );
}
