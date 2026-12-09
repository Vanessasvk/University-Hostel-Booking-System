// Screen 07 · Ratings & reviews (CR-02)
import { useState } from 'react';
import Icon from '../components/Icon';
import { Button, Card, Chips, ErrorMessage, Field, Loading, PageHeader, Stars, Toast, Toggle, useToast } from '../components/ui';
import { getReviews, submitReview } from '../services/hostelService';
import useAsync from '../utils/useAsync';

const TAGS = ['Security', 'Cleanliness', 'Water', 'Wi-Fi', 'Staff', 'Noise'];

export default function Reviews() {
  const { data, loading, error, reload } = useAsync(getReviews, []);
  const [stars, setStars] = useState(0);
  const [tags, setTags] = useState([]);
  const [text, setText] = useState('');
  const [anonymous, setAnonymous] = useState(true);
  const [busy, setBusy] = useState(false);
  const [mine, setMine] = useState(null);
  const [toast, showToast] = useToast();

  if (loading) return <Loading />;
  if (error) return <ErrorMessage error={error} onRetry={reload} />;

  const { summary, recent } = data;

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    await submitReview({ stars, tags, text, anonymous });
    setMine({ id: 'mine', author: anonymous ? 'Anonymous · Liberation' : 'Kwame A. · Liberation', stars, text, date: 'Just now' });
    setStars(0);
    setTags([]);
    setText('');
    setBusy(false);
    showToast('Thanks! Your review has been posted.');
  }

  return (
    <>
      <PageHeader title="Rate Bani" />
      <p className="text-sm text-muted">Honest feedback from residents. You can post anonymously.</p>

      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <div className="col" style={{ gap: 4 }}>
          <span style={{ fontSize: 40, fontWeight: 800, lineHeight: 1 }}>{summary.average.toFixed(1)}</span>
          <Stars value={summary.average} />
          <span className="text-xs text-muted">{summary.count} reviews</span>
        </div>
        <div className="col grow" style={{ gap: 8 }}>
          {summary.categories.map((c) => (
            <div key={c.name} className="row" style={{ gap: 8 }}>
              <span className="text-xs text-muted" style={{ width: 86, flex: 'none' }}>
                {c.name}
              </span>
              <div className="grow" style={{ height: 6, background: 'var(--line)', borderRadius: 9 }}>
                <div
                  style={{
                    width: `${(c.score / 5) * 100}%`,
                    height: '100%',
                    borderRadius: 9,
                    background: c.score < 3.5 ? 'var(--amber)' : 'var(--navy)',
                  }}
                />
              </div>
              <b className="text-xs">{c.score.toFixed(1)}</b>
            </div>
          ))}
        </div>
      </Card>

      <form className="card" onSubmit={submit}>
        <h2 className="h-section">Rate your stay</h2>
        <div className="star-input" role="radiogroup" aria-label="Your rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              type="button"
              key={n}
              role="radio"
              aria-checked={stars === n}
              aria-label={`${n} star${n > 1 ? 's' : ''}`}
              onClick={() => setStars(n)}
              style={{ color: n <= stars ? 'var(--amber)' : 'var(--placeholder)' }}
            >
              <Icon name="star" size={32} filled={n <= stars} />
            </button>
          ))}
        </div>
        <span className="field__label">What stood out?</span>
        <Chips options={TAGS} value={tags} onChange={setTags} multiple />
        <Field
          label="Your review"
          as="textarea"
          rows={4}
          placeholder="Tell other students what it’s like…"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="row row--between">
          <span className="text-sm" style={{ fontWeight: 500 }}>
            Post anonymously
          </span>
          <Toggle on={anonymous} onChange={setAnonymous} label="Post anonymously" />
        </div>
        <Button type="submit" block disabled={!stars || busy}>
          {busy ? 'Posting…' : 'Submit review'}
        </Button>
      </form>

      <h2 className="h-section">Recent reviews</h2>
      {[mine, ...recent].filter(Boolean).map((r) => (
        <Card key={r.id} style={{ gap: 8 }}>
          <div className="row row--between">
            <b className="text-sm">{r.author}</b>
            <span className="text-xs text-muted">{r.date}</span>
          </div>
          <Stars value={r.stars} />
          {r.text && <p className="text-sm">{r.text}</p>}
        </Card>
      ))}
      <Toast message={toast} />
    </>
  );
}
