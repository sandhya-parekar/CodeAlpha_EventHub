import { useEffect, useState } from 'react';
import api, { message } from './api';
export default function useFetch(url) {
  const [state, set] = useState({ loading: true });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    set(s => (s.url === url ? s : { loading: true, url }));
    api.get(url).then(r => live && set({ url, data: r.data }))
      .catch(e => live && set({ url, error: message(e) }));
    return () => { live = false; };
  }, [url, tick]);
  return { ...state, loading: state.url !== url || state.loading, reload: () => setTick(t => t + 1) };
}
export const date = d => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const isOver = e => new Date(`${e.date.slice(0, 10)}T${e.time}`) <= new Date();
