import { useEffect, useState } from 'react';
import { DB_EVENT } from '../services/mockDb';

// Re-renders a page whenever the simulated database changes
// (in this tab or another one), e.g. new notifications or seat changes.
export default function useDbVersion() {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const bump = () => setVersion((v) => v + 1);
    window.addEventListener(DB_EVENT, bump);
    return () => window.removeEventListener(DB_EVENT, bump);
  }, []);
  return version;
}
