import { useEffect, useState } from 'react';
import { normalizeDashboardData } from './normalizeData.js';

const DATA_URL = `${import.meta.env.BASE_URL}ati-data.json`;

/**
 * Loads public/ati-data.json once.
 * Returns { data, error }: data is null until the file has loaded.
 */
export function useAtiData() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    fetch(DATA_URL)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((raw) => {
        if (!cancelled) setData(normalizeDashboardData(raw));
      })
      .catch((loadError) => {
        if (!cancelled) setError(loadError);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { data, error };
}
