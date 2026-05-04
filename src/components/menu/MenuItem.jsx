import { useState, useCallback, memo } from 'react';
import { NavLink } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import PropTypes from 'prop-types';

/**
 * MenuItem
 *
 * Recursive component that renders a single node from the normalized menu tree.
 * Accepts items produced by normalizeMenuItem / buildMenuTree (menuUtils.js):
 *   { menuItemId, label, path, icon, canCreate, canEdit, canDelete, children }
 *
 * Leaf nodes render as NavLink (router-aware active state).
 * Parent nodes toggle an expand/collapse panel for their children.
 *
 * Memoized with React.memo — re-renders only when item reference changes.
 */
const MenuItem = memo(function MenuItem({ item, depth = 0 }) {
  const [expanded, setExpanded] = useState(false);
  const hasChildren = item.children?.length > 0;

  const handleToggle = useCallback(() => {
    if (hasChildren) setExpanded((prev) => !prev);
  }, [hasChildren]);

  const indent = depth * 16; // px — visual nesting cue

  // ── Parent node (has children) ─────────────────────────────────────────────
  if (hasChildren) {
    return (
      <li className="menu-item" style={{ '--indent': `${indent}px` }}>
        <button
          type="button"
          className="menu-item-trigger"
          aria-expanded={expanded}
          onClick={handleToggle}
        >
          {item.icon && <span className="menu-icon" aria-hidden="true">{item.icon}</span>}
          <span className="menu-title">{item.label}</span>
          <ChevronDown
            size={13}
            className={`menu-chevron ${expanded ? 'menu-chevron--open' : ''}`}
            aria-hidden="true"
          />
        </button>

        {expanded && (
          <ul className="submenu" role="menu">
            {item.children.map((child) => (
              <MenuItem key={child.menuItemId} item={child} depth={depth + 1} />
            ))}
          </ul>
        )}
      </li>
    );
  }

  // ── Leaf node (navigable link) ─────────────────────────────────────────────
  return (
    <li className="menu-item" role="none" style={{ '--indent': `${indent}px` }}>
      <NavLink
        to={item.path ?? '#'}
        role="menuitem"
        className={({ isActive }) =>
          `menu-item-link${isActive ? ' menu-item-link--active' : ''}`
        }
      >
        {item.icon && <span className="menu-icon" aria-hidden="true">{item.icon}</span>}
        <span className="menu-title">{item.label}</span>

        {/* Permission badges — shown as small visual indicators */}
        {(item.canCreate || item.canEdit || item.canDelete) && (
          <span className="menu-badges" aria-hidden="true">
            {item.canCreate && <span className="badge badge--create">C</span>}
            {item.canEdit   && <span className="badge badge--edit">E</span>}
            {item.canDelete && <span className="badge badge--delete">D</span>}
          </span>
        )}
      </NavLink>
    </li>
  );
});

MenuItem.displayName = 'MenuItem';

MenuItem.propTypes = {
  item: PropTypes.shape({
    menuItemId: PropTypes.number.isRequired,
    label:      PropTypes.string.isRequired,
    path:       PropTypes.string,
    icon:       PropTypes.element,
    canCreate:  PropTypes.bool,
    canEdit:    PropTypes.bool,
    canDelete:  PropTypes.bool,
    children:   PropTypes.array,
  }).isRequired,
  depth: PropTypes.number,
};

export default MenuItem;
