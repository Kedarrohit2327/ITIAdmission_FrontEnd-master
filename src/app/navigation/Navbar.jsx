import { useState, useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { ChevronDown, ChevronRight, Info } from "lucide-react";

// ---------------------------------------------------------------------------
// MenuItem — recursive, hover + click toggle, any nesting depth
// align: 'left' (default) | 'right'  — controls which edge depth-0 dropdown anchors to
// ---------------------------------------------------------------------------

const MenuItem = ({ item, depth = 0, closeMobile, align = "left" }) => {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const closeTimer = useRef(null);

  const hasChildren = Array.isArray(item.children) && item.children.length > 0;
  const label = item.label;

  // Active state — recurse into children for ancestor highlighting
  const isActive = (() => {
    if (!hasChildren) return item.path ? location.pathname === item.path : false;
    const checkActive = (nodes) =>
      nodes.some(
        (c) =>
          (c.path && location.pathname.startsWith(c.path)) ||
          (Array.isArray(c.children) && checkActive(c.children))
      );
    return checkActive(item.children);
  })();

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const handleMouseEnter = () => {
    clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const handleMouseLeave = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 150);
  };

  const handleClick = (e) => {
    if (hasChildren) {
      e.preventDefault();
      e.stopPropagation();
      setOpen((prev) => !prev);
    } else {
      closeMobile?.();
    }
  };

  // Dropdown position: depth-0 opens below, deeper levels open to the side
  const dropdownPositionClass =
    depth === 0
      ? align === "right"
        ? "md:absolute md:top-full md:right-0"
        : "md:absolute md:top-full md:left-0"
      : "md:absolute md:top-0 md:left-full";

  const sharedLinkClass = [
    "flex items-center justify-between gap-2 px-4 py-2 md:py-3",
    "text-xs md:text-sm whitespace-nowrap cursor-pointer transition-colors duration-150",
    depth === 0
      ? [
          "bg-(--bg-color-navbar)",
          "text-(--font-color-navbar)",
          "hover:bg-(--bg-color-nav-link-hover)",
          "hover:text-(--font-color-navbar)",
          isActive ? "!bg-(--bg-color-nav-link-active) font-semibold" : "",
        ].join(" ")
      : [
          "text-(--font-color-child-nav-link)",
          "hover:bg-(--bg-color-child-nav-link-hover)",
          "hover:text-(--font-color-child-nav-link-hover)",
          isActive ? "font-semibold text-(--font-color-child-nav-link-hover)" : "",
        ].join(" "),
  ]
    .filter(Boolean)
    .join(" ");

  const linkContent = (
    <>
      <span className="flex items-center gap-2">
        {item.icon && <span className="shrink-0">{item.icon}</span>}
        {label}
        {item.showInfo && (
          <Info size={13} className="shrink-0 text-blue-300" title="Info" />
        )}
      </span>
      {hasChildren &&
        (depth === 0 ? (
          <ChevronDown
            size={14}
            className={`ml-1 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          />
        ) : (
          <ChevronRight
            size={14}
            className={`ml-1 shrink-0 transition-transform duration-200 ${open ? "rotate-90" : ""}`}
          />
        ))}
    </>
  );

  return (
    <li
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* External link — opens in same tab via window.location (different web app) */}
      {item.externalUrl ? (
        <a
          href={item.externalUrl}
          className={sharedLinkClass}
          onClick={(e) => {
            if (hasChildren) {
              e.preventDefault();
              e.stopPropagation();
              setOpen((prev) => !prev);
            } else {
              closeMobile?.();
              // href handles navigation
            }
          }}
        >
          {linkContent}
        </a>
      ) : (
        <NavLink
          to={item.path || "#"}
          className={sharedLinkClass}
          onClick={handleClick}
        >
          {linkContent}
        </NavLink>
      )}

      {hasChildren && open && (
        <ul
          className={[
            dropdownPositionClass,
            "md:min-w-48",
            "bg-white bg-(--bg-color-child-nav)",
            "border border-(--border-color-child-navbar)",
            "shadow-lg",
            "z-[9999]",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {item.children.map((child) => (
            <MenuItem
              key={child.menuItemId ?? `${depth}-${child.label}`}
              item={child}
              depth={depth + 1}
              closeMobile={closeMobile}
              align={align}
            />
          ))}
        </ul>
      )}
    </li>
  );
};

// ---------------------------------------------------------------------------
// Navbar
// ---------------------------------------------------------------------------

export default function Navbar({
  menuData = [],
  userId = 0,
  userRole = "public",
  language = "en",
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 0);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const closeMobile = () => setMobileOpen(false);

  // Bilingual label helper
  const getLabel = (en, mr) => (language === "mr" ? mr : en);

  // Right-side menu — shown when userId === 0 (public) or when logged in
  const admissionBaseUrl = import.meta.env.VITE_ADMISSION_BASE_URL ?? "";

  const rightMenuItems =
    userId === 0
      ? [
          {
            label:
              userRole === "public"
                ? getLabel("Candidate Login", "उमेदवार लॉगिन")
                : getLabel("My Account", "माझे खाते"),
            children:
              userRole === "public"
                ? [
                    {
                      label: getLabel(
                        "New Candidate Registration",
                        "नवीन उमेदवार नोंदणी"
                      ),
                      externalUrl: `${admissionBaseUrl}/candidate-registration?userTypeId=91`,
                    },
                    {
                      label: getLabel(
                        "Registered Candidate Login",
                        "नोंदणीकृत उमेदवार लॉगिन"
                      ),
                       externalUrl: `${admissionBaseUrl}/login`,
                    },
                  ]
                : [
                    {
                      label: getLabel("My Profile", "माझे प्रोफाइल"),
                      path: `/${userRole}/profile`,
                    },
                    {
                      label: getLabel("Logout", "लॉगआउट"),
                      path: "/logout",
                    },
                  ],
          },
          {
            label: getLabel("DVET Login", "डीव्हीईटी लॉगिन"),
            externalUrl: `${admissionBaseUrl}/login`,
            showInfo: true,
          },
        ]
      : [];

  if (!Array.isArray(menuData) || menuData.length === 0) return null;

  return (
    <>
      {/* ── Desktop / sticky navbar ── */}
      <nav
        className={`bg-(--bg-color-navbar) sticky top-0 z-40 transition-shadow duration-200 ${
          scrolled ? "shadow-md" : ""
        }`}
      >
        <div className="max-w-full mx-auto px-2">
          <div className="flex items-center justify-between min-h-10 md:min-h-12">
            {/* Mobile hamburger */}
            <button
              className="md:hidden text-(--font-color-navbar) text-xl leading-none"
              aria-label="Toggle menu"
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              ☰
            </button>

            {/* Desktop — left menu */}
            <ul className="hidden md:flex flex-wrap items-center">
              {menuData.map((item) => (
                <MenuItem
                  key={item.menuItemId ?? item.label}
                  item={item}
                  depth={0}
                  closeMobile={closeMobile}
                  align="left"
                />
              ))}
            </ul>

            {/* Desktop — right menu */}
            {rightMenuItems.length > 0 && (
              <ul className="hidden md:flex flex-wrap items-center ml-auto">
                {rightMenuItems.map((item) => (
                  <MenuItem
                    key={item.label}
                    item={item}
                    depth={0}
                    closeMobile={closeMobile}
                    align="right"
                  />
                ))}
              </ul>
            )}
          </div>
        </div>
      </nav>

      {/* ── Mobile slide-down menu ── */}
      {mobileOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/30 z-40 md:hidden"
            onClick={closeMobile}
          />

          {/* Menu panel */}
          <ul
            className="
              fixed top-(--navbar-height,3rem) left-0 w-full
              bg-(--bg-color-navbar-mobile)
              border-t
              z-50
              md:hidden
              max-h-[calc(100vh-3rem)] overflow-y-auto
            "
          >
            {menuData.map((item) => (
              <MenuItem
                key={item.menuItemId ?? item.label}
                item={item}
                depth={0}
                closeMobile={closeMobile}
              />
            ))}

            {/* Right menu items at bottom of mobile panel */}
            {rightMenuItems.length > 0 && (
              <>
                <li className="border-t border-(--border-color-child-navbar) my-1" />
                {rightMenuItems.map((item) => (
                  <MenuItem
                    key={item.label}
                    item={item}
                    depth={0}
                    closeMobile={closeMobile}
                  />
                ))}
              </>
            )}
          </ul>
        </>
      )}
    </>
  );
}
