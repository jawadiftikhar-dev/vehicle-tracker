import { useEffect, useState } from 'react';

/** A UTC clock that only re-renders on minute boundaries. */
export function useUtcClock(intervalMs = 30_000) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);

  return now;
}
