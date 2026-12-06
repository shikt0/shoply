import { useEffect, useState } from 'react';

// Each request is associated with its inputs. Never render a previous resource
// under new inputs while waiting for the next effect to start.
export function useLoad(loader, deps = []) {
  const [version, setVersion] = useState(0);
  const key = JSON.stringify([deps, version]);
  const [state, setState] = useState({ key: null, data: null, loading: true, error: '' });
  useEffect(() => {
    let active = true;
    setState({ key, data: null, loading: true, error: '' });
    loader()
      .then((data) => active && setState({ key, data, loading: false, error: '' }))
      .catch(
        (e) =>
          active &&
          setState({ key, data: null, loading: false, error: e.message, errorStatus: e.status }),
      );
    return () => {
      active = false;
    };
    // Callers explicitly provide every reactive request input in deps.
  }, [key]);
  const current = state.key === key ? state : { data: null, loading: true, error: '' };
  return { ...current, reload: () => setVersion((v) => v + 1) };
}
