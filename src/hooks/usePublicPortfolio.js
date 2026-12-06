import { useEffect, useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { loadPublicPortfolio } from '../api/publicPortfolioApi';

export function usePublicPortfolio(slug, enabled = true) {
  const { apiUserId } = usePortfolio();
  const [result, setResult] = useState({ data: null, loading: enabled, error: '' });

  useEffect(() => {
    if (!enabled || !slug) {
      setResult({ data: null, loading: false, error: '' });
      return undefined;
    }

    let active = true;
    setResult({ data: null, loading: true, error: '' });
    loadPublicPortfolio(slug, apiUserId).then((data) => {
      if (active) setResult({ data, loading: false, error: '' });
    }).catch((error) => {
      if (active) setResult({ data: null, loading: false, error: error.message || 'Could not load this portfolio.' });
    });

    return () => { active = false; };
  }, [slug, apiUserId, enabled]);

  return result;
}
