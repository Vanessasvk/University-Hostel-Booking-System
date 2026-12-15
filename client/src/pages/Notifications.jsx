// In-app notifications (change request #4)
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import { Card, ErrorMessage, IconTile, Loading, PageHeader } from '../components/ui';
import { getNotifications, markNotificationsRead } from '../services/hostelService';
import useAsync from '../utils/useAsync';
import useDbVersion from '../utils/useDb';

const KIND = {
  payment: { icon: 'card', tone: undefined },
  room: { icon: 'bed', tone: 'green' },
  support: { icon: 'help', tone: 'amber' },
  info: { icon: 'bell', tone: undefined },
};

function timeAgo(iso) {
  const mins = Math.round((Date.now() - new Date(iso)) / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} h ago`;
  const days = Math.round(hrs / 24);
  if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export default function Notifications() {
  const navigate = useNavigate();
  const version = useDbVersion();
  const { data, loading, error, reload } = useAsync(getNotifications, [version]);

  // Opening the page marks everything as seen (after a short moment so the blue dots are visible)
  useEffect(() => {
    const t = setTimeout(() => markNotificationsRead(), 2500);
    return () => clearTimeout(t);
  }, []);

  if (loading && !data) return <Loading />;
  if (error) return <ErrorMessage error={error} onRetry={reload} />;

  const unread = data.filter((n) => !n.read).length;

  return (
    <>
      <PageHeader
        title="Notifications"
        right={
          unread > 0 && (
            <button type="button" className="link-btn" onClick={() => markNotificationsRead()}>
              Mark all read
            </button>
          )
        }
      />
      {data.length === 0 ? (
        <Card style={{ alignItems: 'center', textAlign: 'center' }}>
          <IconTile name="bell" />
          <b>No notifications yet</b>
          <span className="text-sm text-muted">Payment reminders, room updates and complaint replies will show up here.</span>
        </Card>
      ) : (
        <Card flush>
          {data.map((n) => {
            const k = KIND[n.kind] || KIND.info;
            return (
              <button
                type="button"
                key={n.id}
                className={`notif${n.read ? '' : ' notif--unread'}`}
                onClick={() => {
                  markNotificationsRead(n.id);
                  if (n.link) navigate(n.link);
                }}
              >
                <IconTile name={k.icon} tone={k.tone} size={36} />
                <div className="col grow" style={{ gap: 3 }}>
                  <b style={{ fontSize: 14 }}>{n.title}</b>
                  <span className="text-xs text-muted">{n.body}</span>
                  <span className="text-xs" style={{ color: 'var(--placeholder)' }}>{timeAgo(n.date)}</span>
                </div>
                {!n.read ? <span className="notif__dot" aria-label="Unread" /> : <Icon name="chev" size={16} />}
              </button>
            );
          })}
        </Card>
      )}
    </>
  );
}
