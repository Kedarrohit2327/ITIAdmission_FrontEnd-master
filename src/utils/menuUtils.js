/**
 * menuUtils.js
 *
 * Utilities for normalizing API menu data, building hierarchical trees,
 * and resolving icon strings (from DB) to lucide-react elements.
 *
 * API field names can be PascalCase (C# convention) or camelCase —
 * normalizeMenuItem handles both so a backend serialization change
 * never silently breaks the frontend.
 */

import React from 'react';
import {
  Home, LayoutDashboard, Users, Settings, FileText, BarChart2,
  Shield, Bell, BookOpen, Briefcase, Database, UserCheck,
  ClipboardList, Award, MapPin, Calendar, Search, Lock,
  Globe, CreditCard, Upload, Download, Eye, SquarePen, Trash2,
  Plus, List, LayoutGrid, HelpCircle, Mail, Phone, Link2,
  Package, Layers, Tag, SlidersHorizontal, Activity, GraduationCap,
  Building2, Landmark, ClipboardCheck, Wrench, UserCog, FileBadge2,
  TableProperties, LogOut, ChevronRight,
} from 'lucide-react';

const SZ = 14; // default icon size — matches Navbar.jsx usage

/**
 * Canonical icon map: DB icon string → lucide-react component (not element).
 * Keys are lowercase so comparison is case-insensitive.
 * resolveIcon() calls React.createElement to avoid JSX in a .js file.
 */
const ICON_MAP = {
  home: Home,
  dashboard: LayoutDashboard,
  users: Users,
  settings: Settings,
  'file-text': FileText,
  filetext: FileText,
  document: FileText,
  reports: BarChart2,
  chart: BarChart2,
  shield: Shield,
  bell: Bell,
  book: BookOpen,
  briefcase: Briefcase,
  database: Database,
  'user-check': UserCheck,
  usercheck: UserCheck,
  clipboard: ClipboardList,
  award: Award,
  map: MapPin,
  location: MapPin,
  calendar: Calendar,
  search: Search,
  lock: Lock,
  globe: Globe,
  payment: CreditCard,
  credit: CreditCard,
  upload: Upload,
  download: Download,
  eye: Eye,
  view: Eye,
  edit: SquarePen,
  trash: Trash2,
  delete: Trash2,
  plus: Plus,
  add: Plus,
  list: List,
  grid: LayoutGrid,
  help: HelpCircle,
  mail: Mail,
  phone: Phone,
  link: Link2,
  package: Package,
  layers: Layers,
  tag: Tag,
  sliders: SlidersHorizontal,
  activity: Activity,
  graduation: GraduationCap,
  education: GraduationCap,
  building: Building2,
  institute: Building2,
  landmark: Landmark,
  check: ClipboardCheck,
  verify: ClipboardCheck,
  wrench: Wrench,
  manage: UserCog,
  badge: FileBadge2,
  table: TableProperties,
  logout: LogOut,
  arrow: ChevronRight,
};

/**
 * resolveIcon
 * Maps a DB icon string to a lucide-react element via React.createElement
 * (no JSX so this file stays a plain .js module).
 * Returns null if the string is empty or unmapped.
 */
export function resolveIcon(iconString) {
  if (!iconString || typeof iconString !== 'string') return null;
  const Component = ICON_MAP[iconString.toLowerCase().trim()];
  if (!Component) return null;
  return React.createElement(Component, { size: SZ });
}

// ---------------------------------------------------------------------------
// Field normalization
// ---------------------------------------------------------------------------

/**
 * normalizeMenuItem
 * Converts a raw API item (PascalCase or camelCase) into a consistent
 * frontend shape that Navbar.jsx and MenuItem.jsx both consume.
 *
 * DB → frontend field mapping:
 *   MenuItemId       → menuItemId
 *   ParentMenuItemId → parentMenuItemId
 *   MenuTitle        → label          (already translated by SP)
 *   Route            → path
 *   Icon             → icon           (resolved to React element)
 *   DisplayOrder     → displayOrder
 *   IsActive         → isActive
 *   CanView          → canView
 *   CanCreate        → canCreate
 *   CanEdit          → canEdit
 *   CanDelete        → canDelete
 */
export function normalizeMenuItem(raw) {
  const id = raw.MenuItemId ?? raw.menuItemId ?? 0;
  const pid = raw.ParentMenuItemId ?? raw.parentMenuItemId ?? null;
  const title = raw.MenuTitle ?? raw.menuTitle ?? '';
  const route = raw.Route ?? raw.route ?? null;
  const iconStr = raw.Icon ?? raw.icon ?? '';

  // Support both nested API responses (Children array) and flat responses.
  // Children are normalized recursively, filtered and sorted here.
  const rawChildren = raw.Children ?? raw.children ?? [];
  const children = Array.isArray(rawChildren)
    ? rawChildren
        .map(normalizeMenuItem)
        .filter((c) => c.isActive && c.canView)
        .sort((a, b) => a.displayOrder - b.displayOrder)
    : [];

  return {
    menuItemId: id,
    parentMenuItemId: pid === 0 ? null : pid,   // treat 0 as root (some SPs use 0 instead of NULL)
    label: title,
    menuKey: raw.MenuKey ?? raw.menuKey ?? '',   // i18n translation key
    path: route || null,
    icon: resolveIcon(iconStr),
    displayOrder: raw.DisplayOrder ?? raw.displayOrder ?? 0,
    isActive: raw.IsActive ?? raw.isActive ?? true,
    canView: raw.CanView ?? raw.canView ?? true,
    canCreate: raw.CanCreate ?? raw.canCreate ?? false,
    canEdit: raw.CanEdit ?? raw.canEdit ?? false,
    canDelete: raw.CanDelete ?? raw.canDelete ?? false,
    children,
  };
}

// ---------------------------------------------------------------------------
// Tree builder
// ---------------------------------------------------------------------------

/**
 * buildMenuTree
 * Handles two API shapes:
 *   • Nested  — root items already carry a Children[] array  (C# nested DTO)
 *   • Flat    — all items in one array, linked by ParentMenuItemId
 *
 * Detection: if ANY top-level item has a non-empty Children array → nested.
 *
 * @param {Array}  rawItems
 * @returns {Array}  Sorted, hierarchical menu tree
 */
export function buildMenuTree(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) return [];

  // Detect nested API response (Children arrays already present)
  const isNested = rawItems.some((item) => {
    const c = item.Children ?? item.children;
    return Array.isArray(c) && c.length > 0;
  });

  if (isNested) {
    // normalizeMenuItem already recurses into Children — just normalize roots
    return rawItems
      .map(normalizeMenuItem)
      .filter((item) => item.isActive && item.canView)
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }

  // ── Flat list path ────────────────────────────────────────────────────────
  // Step 1 — normalize and filter out invisible / inactive items
  const items = rawItems
    .map(normalizeMenuItem)
    .filter((item) => item.isActive && item.canView);

  if (items.length === 0) return [];

  // Step 2 — build id → item map
  const map = new Map();
  for (const item of items) {
    map.set(item.menuItemId, item);
  }

  // Step 3 — wire parent ↔ child; collect root nodes
  const roots = [];
  for (const item of items) {
    const pid = item.parentMenuItemId;
    if (pid != null && map.has(pid)) {
      map.get(pid).children.push(item);
    } else {
      roots.push(item);
    }
  }

  // Step 4 — sort every level by displayOrder
  const sortLevel = (nodes) => {
    nodes.sort((a, b) => a.displayOrder - b.displayOrder);
    for (const node of nodes) sortLevel(node.children);
    return nodes;
  };

  return sortLevel(roots);
}
