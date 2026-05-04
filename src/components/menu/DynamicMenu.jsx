import { memo, useMemo } from 'react';
import { useAuth } from '../../hooks/AuthProvider';
import { useUI } from '../../hooks/UIProvider';
import { useMenuTree } from '../../api/hooks/menu/useMenuTree';
import MenuItem from './MenuItem';

/**
 * DynamicMenu
 *
 * Standalone sidebar/panel menu component.
 * Pulls userId from AuthProvider and language from UIProvider automatically —
 * no props required from the parent.
 *
 * Use this for authenticated sidebar layouts (dashboards, admin panels).
 * For the top Navbar, Navigation.jsx feeds the same tree into Navbar.jsx.
 *
 * Features:
 *  - Language switch auto-refetches (lang dep in useMenuTree)
 *  - Role-based: CanView=0 items are filtered out inside buildMenuTree
 *  - Tree is memoized; root list re-renders only when tree reference changes
 *  - Each MenuItem is React.memo'd to skip subtree re-renders
 */
const DynamicMenu = memo(function DynamicMenu() {
  const { userInfo } = useAuth();
  const { language }  = useUI();

  const userId = userInfo?.UserId ?? userInfo?.userId ?? null;

  const { tree, loading, error } = useMenuTree(userId, language);

  // Stable key for the root list — avoids full remount on refetch
  const listKey = useMemo(
    () => `menu-${userId ?? 'public'}-${language}`,
    [userId, language],
  );

  // ── Loading ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <nav className="dynamic-menu dynamic-menu--loading" aria-busy="true" aria-label="Loading menu">
        <ul className="menu-list menu-list--skeleton">
          {[1, 2, 3, 4].map((n) => (
            <li key={n} className="menu-item menu-item--skeleton">
              <span className="skeleton-line" style={{ width: `${55 + n * 8}%` }} />
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  // ── Error ──────────────────────────────────────────────────────────────────
  if (error) {
    return (
      <nav className="dynamic-menu dynamic-menu--error" aria-label="Menu error">
        <p className="menu-error">{error}</p>
      </nav>
    );
  }

  // ── Empty ──────────────────────────────────────────────────────────────────
  if (tree.length === 0) {
    return (
      <nav className="dynamic-menu" aria-label="Navigation">
        <p className="menu-empty">No menu items available.</p>
      </nav>
    );
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <nav className="dynamic-menu" aria-label="Navigation">
      <ul key={listKey} className="menu-list" role="menu">
        {tree.map((item) => (
          <MenuItem key={item.menuItemId} item={item} depth={0} />
        ))}
      </ul>
    </nav>
  );
});

DynamicMenu.displayName = 'DynamicMenu';

export default DynamicMenu;
