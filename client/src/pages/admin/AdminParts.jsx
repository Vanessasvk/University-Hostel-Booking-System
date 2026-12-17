// Shared building blocks for the admin console
import Icon from '../../components/Icon';
import { Badge } from '../../components/ui';
import { formatGHS } from '../../utils/format';

export const money = (n) => formatGHS(n, { decimals: n % 1 ? 2 : 0 });

export const STATUS_TONE = {
  'Paid up': 'green',
  'On track': 'blue',
  Overdue: 'red',
  'No room': 'gray',
  'No plan': 'amber',
  Pending: 'amber',
  'In review': 'blue',
  Approved: 'green',
  Declined: 'red',
  Cancelled: 'gray',
  Submitted: 'amber',
  'In progress': 'blue',
  Resolved: 'green',
  Rejected: 'red',
  'Checked in': 'green',
  Allotted: 'blue',
  Reserved: 'amber',
  'Checked out': 'gray',
  Urgent: 'red',
  Normal: 'blue',
  Low: 'gray',
  PAID: 'green',
  PENDING: 'amber',
  OVERDUE: 'red',
};

export function Status({ value }) {
  const label = { PAID: 'Paid', PENDING: 'Pending', OVERDUE: 'Overdue' }[value] || value;
  return <Badge tone={STATUS_TONE[value] || 'blue'}>{label}</Badge>;
}

export function downloadCsv(rows, filename) {
  const csv = rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function Kpi({ label, value, note, tone = 'blue', icon }) {
  return (
    <div className="card kpi">
      <div className="row row--between">
        <Badge tone={tone}>{label}</Badge>
        {icon && (
          <span className={`kpi__icon kpi__icon--${tone}`}>
            <Icon name={icon} size={16} />
          </span>
        )}
      </div>
      <span className="kpi__value">{value}</span>
      {note && <span className="text-xs text-muted">{note}</span>}
    </div>
  );
}

export function Panel({ title, right, children, flush }) {
  return (
    <section className={`card admin-panel${flush ? ' card--flush' : ''}`}>
      {(title || right) && (
        <div className="admin-panel__head">
          <h2 className="h-section">{title}</h2>
          {right && <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>{right}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function Search({ value, onChange, placeholder = 'Search' }) {
  return (
    <label className="field__box admin__search">
      <Icon name="search" size={16} />
      <span className="sr-only">{placeholder}</span>
      <input className="field__input" style={{ padding: '9px 0', fontSize: 13 }} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function FilterChips({ options, value, onChange, counts }) {
  return (
    <div className="chips" style={{ flexWrap: 'wrap' }}>
      {options.map((o) => (
        <button type="button" key={o} className={`chip${value === o ? ' chip--on' : ''}`} style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => onChange(o)}>
          {o}
          {counts?.[o] !== undefined && <span style={{ opacity: 0.7 }}> · {counts[o]}</span>}
        </button>
      ))}
    </div>
  );
}

export function Select({ value, onChange, options, label }) {
  return (
    <select className="admin-select" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );
}

// Horizontal bars: [{ label, value, note }]
export function Bars({ items, max, format = (v) => v, tone = 'navy' }) {
  const top = max || Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="bars">
      {items.map((i) => (
        <div key={i.label} className="bars__row">
          <span className="bars__label">{i.label}</span>
          <div className="bars__track">
            <div className={`bars__fill bars__fill--${i.tone || tone}`} style={{ width: `${Math.max(2, (i.value / top) * 100)}%` }} />
          </div>
          <b className="bars__value">{format(i.value)}</b>
        </div>
      ))}
    </div>
  );
}

// Vertical columns: [{ label, value }]
export function Columns({ items, format = (v) => v }) {
  const top = Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="cols">
      {items.map((i) => (
        <div key={i.label} className="cols__item" title={`${i.label}: ${format(i.value)}`}>
          <span className="cols__value">{format(i.value)}</span>
          <div className="cols__bar" style={{ height: `${Math.max(3, (i.value / top) * 100)}%` }} />
          <span className="cols__label">{i.label}</span>
        </div>
      ))}
    </div>
  );
}

export function Empty({ children = 'Nothing here yet.' }) {
  return <p className="text-sm text-muted" style={{ padding: 24, textAlign: 'center' }}>{children}</p>;
}

export function Drawer({ title, sub, onClose, children }) {
  return (
    <div className="drawer-wrap" onClick={onClose}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={title}>
        <div className="drawer__head">
          <div className="col grow">
            <b style={{ fontSize: 17 }}>{title}</b>
            {sub && <span className="text-xs text-muted">{sub}</span>}
          </div>
          <button type="button" className="round-btn" style={{ width: 36, height: 36 }} onClick={onClose} aria-label="Close">
            <Icon name="x" size={18} />
          </button>
        </div>
        <div className="drawer__body">{children}</div>
      </aside>
    </div>
  );
}

export function InfoGrid({ rows }) {
  return (
    <dl className="info-grid">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v ?? '—'}</dd>
        </div>
      ))}
    </dl>
  );
}
