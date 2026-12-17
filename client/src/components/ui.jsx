// Small building blocks shared by every page.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from './Icon';

const cx = (...parts) => parts.filter(Boolean).join(' ');

export function Button({ variant = 'primary', size, block, icon, to, children, className, ...props }) {
  const classes = cx(
    'btn',
    variant !== 'primary' && `btn--${variant}`,
    size === 'sm' && 'btn--sm',
    block && 'btn--block',
    className,
  );
  const content = (
    <>
      {icon && <Icon name={icon} size={18} />}
      {children}
    </>
  );
  if (to && /^(https?:|tel:|mailto:|sms:)/.test(to)) {
    return (
      <a href={to} className={classes} {...props}>
        {content}
      </a>
    );
  }
  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" className={classes} {...props}>
      {content}
    </button>
  );
}

export function Card({ flush, navy, className, children, ...props }) {
  return (
    <div className={cx('card', flush && 'card--flush', navy && 'card--navy', className)} {...props}>
      {children}
    </div>
  );
}

export function Badge({ tone = 'blue', children }) {
  return <span className={`badge badge--${tone}`}>{children}</span>;
}

export function IconTile({ name, tone, size = 40 }) {
  return (
    <span className={cx('tile', tone && `tile--${tone}`)} style={{ width: size, height: size }}>
      <Icon name={name} size={Math.round(size * 0.5)} />
    </span>
  );
}

export function Field({ label, icon, error, trailing, as = 'input', children, id, ...props }) {
  const fieldId = id || `f-${label?.toLowerCase().replace(/\W+/g, '-')}`;
  const Tag = as;
  return (
    <div className="field">
      {label && (
        <label className="field__label" htmlFor={fieldId}>
          {label}
        </label>
      )}
      <div className={cx('field__box', error && 'field__box--error')}>
        {icon && <Icon name={icon} size={18} />}
        <Tag id={fieldId} className="field__input" {...props}>
          {children}
        </Tag>
        {as === 'select' && <Icon name="down" size={18} />}
        {trailing}
      </div>
      {error && <span className="field__error">{error}</span>}
    </div>
  );
}

export function PasswordField(props) {
  const [show, setShow] = useState(false);
  return (
    <Field
      {...props}
      icon="lock"
      type={show ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          className="icon-btn"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? 'Hide password' : 'Show password'}
        >
          <Icon name={show ? 'eyeOff' : 'eye'} size={18} />
        </button>
      }
    />
  );
}

export function Chips({ options, value, onChange, multiple }) {
  const isOn = (opt) => (multiple ? value.includes(opt) : value === opt);
  const toggle = (opt) => {
    if (!multiple) return onChange(value === opt ? null : opt);
    return onChange(isOn(opt) ? value.filter((v) => v !== opt) : [...value, opt]);
  };
  return (
    <div className="chips" role="group">
      {options.map((opt) => (
        <button
          type="button"
          key={opt}
          className={cx('chip', isOn(opt) && 'chip--on')}
          aria-pressed={isOn(opt)}
          onClick={() => toggle(opt)}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

export function Toggle({ on, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      className={cx('toggle', on && 'toggle--on')}
      onClick={() => onChange(!on)}
    />
  );
}

export function SectionHeader({ title, action, to, onAction }) {
  return (
    <div className="row row--between">
      <h2 className="h-section">{title}</h2>
      {action && to && (
        <Link to={to} className="link-btn">
          {action}
        </Link>
      )}
      {action && !to && (
        <button type="button" className="link-btn" onClick={onAction}>
          {action}
        </button>
      )}
    </div>
  );
}

export function PageHeader({ title, back = true, right }) {
  const navigate = useNavigate();
  return (
    <div className="page-header">
      {back && (
        <button type="button" className="page-header__back" onClick={() => navigate(-1)} aria-label="Go back">
          <Icon name="back" />
        </button>
      )}
      <h1 className="page-header__title">{title}</h1>
      {right}
    </div>
  );
}

export function PageTitle({ title, subtitle }) {
  return (
    <div>
      <h1 className="title">{title}</h1>
      {subtitle && <p className="subtitle">{subtitle}</p>}
    </div>
  );
}

export function Progress({ value, light }) {
  return (
    <div className={cx('progress', light && 'progress--light')} role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
      <div className="progress__fill" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

export function Stars({ value, size = 14 }) {
  return (
    <span className="row" style={{ gap: 2, color: '#F5A524' }} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} style={{ color: n <= Math.round(value) ? '#F5A524' : '#CBD5E1', display: 'inline-flex' }}>
          <Icon name="star" size={size} />
        </span>
      ))}
    </span>
  );
}

export function Note({ tone = 'amber', icon = 'info', title, children }) {
  return (
    <div className={`note note--${tone}`}>
      <Icon name={icon} size={20} />
      <div>
        {title && <b>{title}</b>}
        {children}
      </div>
    </div>
  );
}

export function Loading({ label = 'Loading…' }) {
  return <p className="loading">{label}</p>;
}

export function ErrorMessage({ error, onRetry }) {
  return (
    <div className="empty">
      <p>Something went wrong{error?.message ? `: ${error.message}` : '.'}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function Toast({ message }) {
  if (!message) return null;
  return (
    <div className="toast" role="status">
      {message}
    </div>
  );
}

export function useToast() {
  const [message, setMessage] = useState('');
  const show = (text) => {
    setMessage(text);
    setTimeout(() => setMessage(''), 2800);
  };
  return [message, show];
}
