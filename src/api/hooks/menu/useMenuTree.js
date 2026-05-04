import { useState, useEffect, useMemo } from 'react';
import menuApi from '../../services/menu/menuApi';
import { buildMenuTree } from '../../../utils/menuUtils';

/**
 * useMenuTree
 *
 * Fetches menu data from the API and returns a ready-to-render tree.
 *
 * Behaviour:
 *  - userId present  → GET /api/menu/user/{userId}?lang={lang}
 *  - userId null     → GET /api/menu/public?lang={lang}
 *  - Re-fetches automatically when userId or lang changes (language switch)
 *  - Cancels in-flight requests on cleanup / param change (no stale data)
 *  - Tree is memoized; only rebuilds when rawItems reference changes
 *
 * @param {number|null} userId
 * @param {string}      lang    'en' | 'mr'
 * @returns {{ tree: Array, loading: boolean, error: string|null }}
 */
export function useMenuTree(userId, lang = 'en') {
  const [rawItems, setRawItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(null);

    const request = userId != null
      ? menuApi.getUserMenus(userId, lang)
      : menuApi.getPublicMenu(lang);

    request
      .then((res) => {
        if (cancelled) return;
        // C# API returns PascalCase { Success, Message, Data }
        const ok = res?.Success ?? res?.success ?? false;
        const data = res?.Data ?? res?.data ?? [];
        if (ok) {
          setRawItems(Array.isArray(data) ? data : []);
        } else {
          setError(res?.Message ?? res?.message ?? 'Failed to load menu.');
          setRawItems([]);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err?.message ?? 'Network error loading menu.');
        setRawItems([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [userId, lang]);  // Re-fetch on userId change (login/logout) OR language switch

  // Memoize tree construction — O(n) but skipped when rawItems hasn't changed
  const tree = useMemo(() => buildMenuTree(rawItems), [rawItems]);
  return { tree, loading, error };
}
