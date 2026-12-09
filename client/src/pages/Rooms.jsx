// Screen 05 · Book a room (FR-BASE-02)
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import { Badge, Button, Card, Chips, ErrorMessage, IconTile, Loading, PageTitle, SectionHeader, Toast, useToast } from '../components/ui';
import { bookRoom, getRooms } from '../services/hostelService';
import { blocks } from '../services/mockData';
import { formatGHS } from '../utils/format';
import useAsync from '../utils/useAsync';

const SIZES = { '1 in a room': 1, '2 in a room': 2, '4 in a room': 4 };

export default function Rooms() {
  const [block, setBlock] = useState('Liberation');
  const [size, setSize] = useState(null);
  const [ac, setAc] = useState(false);
  const [search, setSearch] = useState('');
  const [sortAsc, setSortAsc] = useState(true);
  const [toast, showToast] = useToast();

  const filters = useMemo(() => ({ block, size: SIZES[size], ac }), [block, size, ac]);
  const { data: rooms, loading, error, reload } = useAsync(() => getRooms(filters), [filters]);

  const visible = (rooms || [])
    .filter((r) => r.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (sortAsc ? a.price - b.price : b.price - a.price));

  async function book(room) {
    await bookRoom(room.id);
    showToast(`Bed reserved in ${room.name}. Choose a payment plan to confirm it.`);
  }

  return (
    <>
      <PageTitle title="Find a room" subtitle="Live availability for 2026/27" />

      <label className="field__box">
        <Icon name="search" size={18} />
        <span className="sr-only">Search rooms</span>
        <input
          className="field__input"
          placeholder="Search block or room type"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </label>

      <div className="field">
        <span className="field__label">Block</span>
        <Chips options={['All', ...blocks]} value={block || 'All'} onChange={(v) => setBlock(!v || v === 'All' ? null : v)} />
      </div>
      <div className="field">
        <span className="field__label">Room size</span>
        <div className="chips">
          <Chips options={Object.keys(SIZES)} value={size} onChange={setSize} />
          <button type="button" className={`chip${ac ? ' chip--on' : ''}`} aria-pressed={ac} onClick={() => setAc(!ac)}>
            Air-con
          </button>
        </div>
      </div>

      <SectionHeader
        title={loading ? 'Searching…' : `${visible.length} room${visible.length === 1 ? '' : 's'} available`}
        action={`Price ${sortAsc ? '↑' : '↓'}`}
        onAction={() => setSortAsc(!sortAsc)}
      />

      {loading && <Loading />}
      {error && <ErrorMessage error={error} onRetry={reload} />}
      {!loading && !error && visible.length === 0 && (
        <Card style={{ alignItems: 'center', textAlign: 'center' }}>
          <IconTile name="bed" />
          <b>No rooms match these filters</b>
          <span className="text-sm text-muted">Try another block or room size.</span>
        </Card>
      )}

      {visible.map((r) => {
        const full = r.bedsLeft === 0;
        return (
          <Card key={r.id} style={{ gap: 10 }}>
            <div className="row" style={{ gap: 12 }}>
              <IconTile name="bed" size={44} />
              <div className="col">
                <b style={{ fontSize: 15 }}>{r.name}</b>
                <span className="text-xs text-muted">{r.features.join(' · ')}</span>
              </div>
            </div>
            <div className="chips" style={{ gap: 6 }}>
              <Badge tone="blue">
                {r.floor} · {r.gender}
              </Badge>
              {full ? (
                <Badge tone="red">Full</Badge>
              ) : (
                <Badge tone={r.bedsLeft === 1 ? 'red' : 'green'}>
                  {r.bedsLeft} bed{r.bedsLeft > 1 ? 's' : ''} left
                </Badge>
              )}
            </div>
            <div className="row row--between">
              <div className="col">
                <span style={{ fontSize: 18, fontWeight: 800 }}>{formatGHS(r.price)}</span>
                <span className="text-muted" style={{ fontSize: 11 }}>
                  per bed / year
                </span>
              </div>
              <Button size="sm" disabled={full} onClick={() => book(r)}>
                {full ? 'Full' : 'Book bed'}
              </Button>
            </div>
          </Card>
        );
      })}

      <Link to="/rooms/change" className="card" style={{ flexDirection: 'row', alignItems: 'center', color: 'inherit' }}>
        <IconTile name="swap" />
        <div className="col grow">
          <b style={{ fontSize: 14 }}>Already have a room?</b>
          <span className="text-xs text-muted">Request a room change or track your request</span>
        </div>
        <Icon name="chev" size={18} />
      </Link>
      <Toast message={toast} />
    </>
  );
}
