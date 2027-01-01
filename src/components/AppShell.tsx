import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  BookMarked,
  BookOpen,
  Calendar,
  CalendarCheck,
  ChevronDown,
  CircleDot,
  Clock,
  Compass,
  Grid2x2,
  HeartHandshake,
  Home,
  Info,
  Languages,
  Library,
  PenLine,
  Settings,
  Sun,
  X,
  Bookmark,
  type LucideIcon,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { BrandMark } from './BrandMark';
import { MorphingQuranPlayer } from './MorphingQuranPlayer';
import { OfflineBanner } from './StateViews';

interface NavEntry {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

interface NavGroup {
  id: string;
  title: string;
  items: NavEntry[];
}

const SIDEBAR_STORAGE_KEY = 'wird_sidebar_collapsed_v1';
const DEFAULT_COLLAPSED: Record<string, boolean> = {
  worship: true,
  learn: true,
  personal: true,
};

function loadCollapsedState(): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
    if (!raw) return DEFAULT_COLLAPSED;
    const parsed = JSON.parse(raw) as Record<string, boolean>;
    return { ...DEFAULT_COLLAPSED, ...parsed };
  } catch {
    return DEFAULT_COLLAPSED;
  }
}

export function AppShell() {
  const { t, language } = useI18n();
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>(loadCollapsedState);

  const groups: NavGroup[] = [
    {
      id: 'worship',
      title: language === 'bn' ? 'ইবাদত ও আমল' : language === 'ar' ? 'العبادة اليومية' : 'Worship',
      items: [
        { to: '/prayer-times', label: t.prayerPage.title, icon: Clock },
        { to: '/tracker', label: language === 'bn' ? 'সালাত ট্র্যাকার' : 'Salat Tracker', icon: CalendarCheck },
        { to: '/qibla', label: t.explore.qiblaTitle, icon: Compass },
        { to: '/tasbih', label: t.nav.tasbih, icon: CircleDot },
      ],
    },
    {
      id: 'learn',
      title: language === 'bn' ? 'পাঠ ও শিক্ষা' : language === 'ar' ? 'القراءة والتعلم' : 'Read & Learn',
      items: [
        { to: '/quran', label: t.nav.quran, icon: BookOpen },
        { to: '/quran-words', label: language === 'bn' ? 'কুরআনের শব্দ' : 'Quran Words', icon: Languages },
        { to: '/duas', label: t.explore.duaTitle, icon: HeartHandshake },
        { to: '/adhkar', label: language === 'bn' ? 'যিকির' : 'Adhkar', icon: Sun },
        { to: '/hadith', label: t.explore.hadithTitle, icon: Library },
        { to: '/stories', label: language === 'bn' ? 'গল্প ও ইতিহাস' : 'Stories', icon: BookMarked },
      ],
    },
    {
      id: 'personal',
      title: language === 'bn' ? 'ব্যক্তিগত' : language === 'ar' ? 'شخصي' : 'Personal',
      items: [
        { to: '/library', label: t.nav.library, icon: Bookmark },
        { to: '/journal', label: language === 'bn' ? 'জার্নাল' : 'Journal', icon: PenLine },
        { to: '/calendar', label: language === 'bn' ? 'ক্যালেন্ডার' : 'Calendar', icon: Calendar },
      ],
    },
  ];

  const primaryBottomNav: NavEntry[] = [
    { to: '/', label: t.nav.home, icon: Home, end: true },
    { to: '/quran', label: t.nav.quran, icon: BookOpen },
    { to: '/explore', label: t.nav.explore, icon: Compass },
    { to: '/tasbih', label: t.nav.tasbih, icon: CircleDot },
  ];

  const toggleGroup = (id: string) => {
    setCollapsed((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const isDrawerRouteActive = groups.some((g) =>
    g.items.some((item) => item.to !== '/quran' && item.to !== '/tasbih' && location.pathname.startsWith(item.to))
  );

  return (
    <div className="app-shell">
      {/* Scalable Grouped Desktop Sidebar */}
      <aside className="sidebar" aria-label="Main navigation" style={{ overflow: 'hidden' }}>
        <div className="sidebar-scroll">
          <div style={{ marginBottom: '1.15rem' }}>
            <BrandMark size={38} />
          </div>

          <NavLink
            to="/"
            end
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
          >
            <Home size={18} aria-hidden="true" />
            <span>{t.nav.home}</span>
          </NavLink>

          <nav className="sidebar-groups" aria-label="App sections">
            {groups.map((group) => {
              const isCollapsed = Boolean(collapsed[group.id]);
              return (
                <div key={group.id} className="sidebar-group">
                  <button
                    type="button"
                    className="sidebar-group-toggle"
                    onClick={() => toggleGroup(group.id)}
                    aria-expanded={!isCollapsed}
                  >
                    <span>{group.title}</span>
                    <ChevronDown
                      size={14}
                      aria-hidden="true"
                      style={{
                        transform: isCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)',
                        transition: 'transform 160ms ease',
                      }}
                    />
                  </button>
                  {!isCollapsed && (
                    <div className="sidebar-group-items">
                      {group.items.map(({ to, label, icon: Icon }) => (
                        <NavLink
                          key={to}
                          to={to}
                          className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
                        >
                          <Icon size={17} aria-hidden="true" />
                          <span>{label}</span>
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        <nav className="sidebar-footer" aria-label="Secondary navigation">
          <NavLink
            to="/settings"
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
          >
            <Settings size={17} aria-hidden="true" />
            <span>{t.nav.settings}</span>
          </NavLink>
          <NavLink
            to="/sources"
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
          >
            <Info size={17} aria-hidden="true" />
            <span>{t.nav.sources}</span>
          </NavLink>
        </nav>

        <svg
          className="sidebar-silhouette"
          viewBox="0 0 240 150"
          fill="currentColor"
          aria-hidden="true"
          preserveAspectRatio="xMidYMax slice"
          style={{ color: 'var(--accent-primary)' }}
        >
          <path d="M0 150V132C18 124 32 126 42 130V92H46V74L50 62L54 74V92H58V122C68 118 76 112 80 104C80 78 100 58 120 46C140 58 160 78 160 104C164 112 172 118 182 122V92H186V74L190 62L194 74V92H198V130C210 126 224 124 240 132V150H0Z" />
          <path d="M119 32L120 20L121 32V46H119V32Z" />
          <circle cx="120" cy="18" r="3" />
        </svg>
      </aside>

      <main className="app-main" style={{ paddingBottom: 'calc(var(--nav-height) + 6.5rem + env(safe-area-inset-bottom))' }}>
        <div className="page-container">
          <OfflineBanner />
          <Outlet />
        </div>
      </main>

      {/* Morphing Dock Quran Audio Player */}
      <MorphingQuranPlayer />

      {/* Mobile Floating Bottom Pill Nav + More Drawer trigger */}
      <nav className="bottom-nav" aria-label="Primary navigation">
        {primaryBottomNav.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `bottom-nav-item${isActive ? ' active' : ''}`}
          >
            <span className="nav-icon-wrap">
              <Icon size={20} aria-hidden="true" />
            </span>
            <span>{label}</span>
          </NavLink>
        ))}
        <button
          type="button"
          className={`bottom-nav-item${moreOpen || isDrawerRouteActive ? ' active' : ''}`}
          onClick={() => setMoreOpen(true)}
          aria-expanded={moreOpen}
          aria-label="Open all sections menu"
          style={{ border: 'none', background: 'transparent' }}
        >
          <span className="nav-icon-wrap">
            <Grid2x2 size={20} aria-hidden="true" />
          </span>
          <span>{language === 'bn' ? 'আরও' : language === 'ar' ? 'المزيد' : 'More'}</span>
        </button>
      </nav>

      {/* Mobile Slide-Up All-Sections Sheet */}
      {moreOpen && (
        <div
          className="nav-sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="All sections"
          onClick={() => setMoreOpen(false)}
        >
          <div className="nav-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="row-between" style={{ marginBottom: '0.85rem' }}>
              <BrandMark size={30} />
              <button
                type="button"
                className="btn btn-ghost"
                style={{ minHeight: '2.25rem', padding: '0 0.6rem' }}
                onClick={() => setMoreOpen(false)}
                aria-label="Close menu"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <div className="stack-md" style={{ maxHeight: '68dvh', overflowY: 'auto', paddingBottom: '0.5rem' }}>
              {groups.map((group) => (
                <div key={group.id} className="stack-sm" style={{ gap: '0.45rem' }}>
                  <span className="nav-sheet-heading">{group.title}</span>
                  <div className="nav-sheet-grid">
                    {group.items.map(({ to, label, icon: Icon }) => (
                      <NavLink
                        key={to}
                        to={to}
                        onClick={() => setMoreOpen(false)}
                        className={({ isActive }) => `nav-sheet-tile${isActive ? ' active' : ''}`}
                      >
                        <Icon size={18} aria-hidden="true" />
                        <span>{label}</span>
                      </NavLink>
                    ))}
                  </div>
                </div>
              ))}

              <div className="nav-sheet-grid" style={{ paddingTop: '0.35rem', borderTop: '1px solid var(--border-subtle)' }}>
                <NavLink
                  to="/settings"
                  onClick={() => setMoreOpen(false)}
                  className={({ isActive }) => `nav-sheet-tile${isActive ? ' active' : ''}`}
                >
                  <Settings size={18} aria-hidden="true" />
                  <span>{t.nav.settings}</span>
                </NavLink>
                <NavLink
                  to="/sources"
                  onClick={() => setMoreOpen(false)}
                  className={({ isActive }) => `nav-sheet-tile${isActive ? ' active' : ''}`}
                >
                  <Info size={18} aria-hidden="true" />
                  <span>{t.nav.sources}</span>
                </NavLink>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
