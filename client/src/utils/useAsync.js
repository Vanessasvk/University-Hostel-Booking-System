import { useCallback, useEffect, useState } from 'react';

// Small helper for loading data from a service function.
// const { data, loading, error, reload } = useAsync(() => getRooms(filters), [filters]);
export default function useAsync(fn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(fn, deps);

  const load = useCallback(() => {
    let active = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    run()
      .then((data) => active && setState({ data, loading: false, error: null }))
      .catch((error) => active && setState({ data: null, loading: false, error }));
    return () => {
      active = false;
    };
  }, [run]);

  useEffect(() => load(), [load]);

  return { ...state, reload: load };
}
