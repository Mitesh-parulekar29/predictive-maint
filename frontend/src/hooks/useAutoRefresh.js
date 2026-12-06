import { useEffect, useRef } from 'react';

export default function useAutoRefresh(callback, seconds) {
  const saved = useRef(callback);

  useEffect(() => {
    saved.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!seconds) return undefined;
    const id = setInterval(() => saved.current(), seconds * 1000);
    return () => clearInterval(id);
  }, [seconds]);
}
