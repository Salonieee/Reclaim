import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';

// Loads `path` and reports loading and error state. `reload` fetches it again.
export function useApi(path) {
  const [state, setState] = useState({ data: null, error: '', loading: true });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let ignore = false; // drops responses that arrive after the path has changed
    setState((prev) => ({ ...prev, error: '', loading: true }));
    api(path)
      .then((data) => !ignore && setState({ data, error: '', loading: false }))
      .catch((err) => !ignore && setState({ data: null, error: err.message, loading: false }));
    return () => {
      ignore = true;
    };
  }, [path, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { ...state, reload };
}
