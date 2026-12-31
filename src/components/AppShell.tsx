import { NavLink, Outlet } from 'react-router-dom';
import {
  Home,
  BookOpen,
  Compass,
  CircleDot,
  Bookmark,
  Settings,
  Info,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { BrandMark } from './BrandMark';
import { OfflineBanner } from './StateViews';

export function AppShell() {
  const { t } = useI18n();

  const primaryNav = [
    { to: '/', label: t.nav.home, icon: Home, end: true },
    { to: '/quran', label: t.nav.quran, icon: BookOpen, end: false },
    { to: '/explore', label: t.nav.explore, icon: Compass, end: false },
    { to: '/tasbih', label: t.nav.tasbih, icon: CircleDot, end: false },
    { to: '/library', label: t.nav.library, icon: Bookmark, end: false },
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Main navigation" style={{ overflow: 'hidden' }}>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <BrandMark size={38} />
          <nav className="sidebar-nav">
            {primaryNav.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <nav className="stack-sm" aria-label="Secondary navigation" style={{ position: 'relative', zIndex: 1 }}>
          <NavLink
            to="/settings"
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
          >
            <Settings size={18} aria-hidden="true" />
            <span>{t.nav.settings}</span>
          </NavLink>
          <NavLink
            to="/sources"
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
          >
            <Info size={18} aria-hidden="true" />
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

      <main className="app-main">
        <div className="page-container">
          <OfflineBanner />
          <Outlet />
        </div>
      </main>

      <nav className="bottom-nav" aria-label="Primary navigation">
        {primaryNav.map(({ to, label, icon: Icon, end }) => (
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
      </nav>
    </div>
  );
}
