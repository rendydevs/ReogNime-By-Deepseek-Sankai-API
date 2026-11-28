import { ArrowUp, BookMarked, Heart, House, Menu, Moon, Play, Search, Sun, WifiOff, X } from 'lucide-react';
import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useLibrary } from '../context/LibraryContext';
import { useTheme } from '../context/ThemeContext';
import { OPENAPI_URL } from '../lib/api';
import { useOnlineStatus } from '../lib/hooks';
import { BootSplash } from './BootSplash';
import { ChatWidget } from './ChatWidget';
import { CommandSearch } from './CommandSearch';
import { Logo } from './Logo';
import { FooterCredits } from './PartnerCredits';

const DonationDialog = lazy(() => import('./DonationDialog').then(({ DonationDialog: Dialog }) => ({ default: Dialog })));

const NAV_ITEMS = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/ongoing', label: 'Tayang' },
  { to: '/completed', label: 'Tamat' },
  { to: '/top', label: 'Peringkat' },
  { to: '/schedule', label: 'Jadwal' },
  { to: '/genres', label: 'Genre' },
  { to: '/all', label: 'A–Z' },
];

const ROUTE_PREFETCH: Record<string, () => Promise<unknown>> = {
  '/ongoing': () => import('../pages/CatalogPage'),
  '/completed': () => import('../pages/CatalogPage'),
  '/top': () => import('../pages/TopPage'),
  '/schedule': () => import('../pages/WatchSchedulePage'),
  '/genres': () => import('../pages/GenresPage'),
  '/all': () => import('../pages/AllAnimePage'),
};

function prefetchRoute(to: string) {
  void ROUTE_PREFETCH[to]?.();
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

export function Layout() {
  const { theme, toggleTheme } = useTheme();
  const { stats } = useLibrary();
  const online = useOnlineStatus();
  const [showTop, setShowTop] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [donationOpen, setDonationOpen] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);
  const footerRef = useRef<HTMLElement>(null);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  useEffect(() => {
    document.documentElement.classList.toggle('is-mobile-menu-open', menuOpen);
    return () => document.documentElement.classList.remove('is-mobile-menu-open');
  }, [menuOpen]);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 760);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const node = footerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => setFooterVisible(entries.some((entry) => entry.isIntersecting)),
      { rootMargin: '0px 0px -12% 0px', threshold: 0.04 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((value) => !value);
        return;
      }
      if (event.key === '/' && !isTypingTarget(event.target) && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="site-shell">
      <BootSplash />
      <a href="#main" className="skip-link">Lewati ke konten</a>
      <header className="site-header">
        <div className="header-inner">
          <Logo />
          <nav className="desktop-nav" aria-label="Navigasi utama">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
                onMouseEnter={() => prefetchRoute(item.to)}
                onFocus={() => prefetchRoute(item.to)}
                onTouchStart={() => prefetchRoute(item.to)}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="header-actions">
            <button className="search-trigger" onClick={() => { setMenuOpen(false); setSearchOpen(true); }} aria-label="Cari anime">
              <Search size={16} strokeWidth={1.8} />
              <span>Cari</span>
              <kbd>⌘K</kbd>
            </button>
            <Link
              to="/library"
              className={`icon-button library-shortcut ${location.pathname === '/library' ? 'is-active' : ''}`}
              aria-label={stats.total ? `Daftar saya, ${stats.total} judul` : 'Daftar saya'}
              title="Daftar saya"
            >
              <BookMarked size={18} strokeWidth={1.6} />
              {stats.total > 0 && <span className="library-shortcut-badge">{stats.total > 99 ? '99+' : stats.total}</span>}
            </Link>
            <button
              className="icon-button donation-trigger"
              onClick={() => setDonationOpen(true)}
              aria-label="Dukung ReogNime"
              aria-haspopup="dialog"
              title="Dukung ReogNime"
            >
              <Heart size={18} strokeWidth={1.6} />
            </button>
            <button
              className="icon-button theme-toggle"
              onClick={toggleTheme}
              aria-label={`Ganti ke tema ${theme === 'light' ? 'gelap' : 'terang'}`}
              title={`Ganti ke tema ${theme === 'light' ? 'gelap' : 'terang'}`}
            >
              {theme === 'light' ? <Moon size={18} strokeWidth={1.6} /> : <Sun size={18} strokeWidth={1.6} />}
            </button>
            <button
              className="icon-button mobile-menu-button"
              aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((value) => !value)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="mobile-nav" aria-label="Navigasi seluler">
            {NAV_ITEMS.map((item, index) => (
              <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `mobile-nav-link ${isActive ? 'is-active' : ''}`}
              onMouseEnter={() => prefetchRoute(item.to)}
              onFocus={() => prefetchRoute(item.to)}
              onTouchStart={() => prefetchRoute(item.to)}
            >
                <span className="mobile-nav-index">0{index + 1}</span>
                {item.label}
              </NavLink>
            ))}
            <button
              className="mobile-nav-link mobile-search-link"
              onClick={() => {
                setMenuOpen(false);
                setSearchOpen(true);
              }}
            >
              <span className="mobile-nav-index">08</span>
              Cari
            </button>
            <NavLink to="/library" className="mobile-nav-link">
              <span className="mobile-nav-index">09</span>
              Daftar Saya
            </NavLink>
            <NavLink to="/hari-ini" className="mobile-nav-link">
              <span className="mobile-nav-index">10</span>
              Pilihan hari ini
            </NavLink>
            <NavLink to="/suasana/tenang" className="mobile-nav-link">
              <span className="mobile-nav-index">11</span>
              Rekomendasi
            </NavLink>
            <button
              type="button"
              className="mobile-nav-link mobile-chat-link"
              onClick={() => {
                setMenuOpen(false);
                window.dispatchEvent(new CustomEvent('reognime:open-chat'));
              }}
            >
              <span className="mobile-nav-index">12</span>
              Chat admin
            </button>
            <button
              type="button"
              className="mobile-nav-link mobile-donation-link"
              onClick={() => {
                setMenuOpen(false);
                setDonationOpen(true);
              }}
            >
              <span className="mobile-nav-index">13</span>
              Dukung ReogNime
            </button>
          </nav>
        )}
      </header>

      {!online && (
        <div className="offline-banner" role="status" aria-live="polite">
          <WifiOff size={14} />
          <span>Kamu sedang tidak terhubung ke internet. Data yang tersimpan tetap bisa dibuka.</span>
        </div>
      )}

      <main id="main">
        <div className="route-progress" key={`progress-${location.pathname}${location.search}`} aria-hidden="true" />
        <div className="route-enter" key={`${location.pathname}${location.search}`}>
          <Suspense fallback={<div className="route-loading" role="status" aria-label="Memuat halaman" />}>
            <Outlet />
          </Suspense>
        </div>
      </main>

      {showTop && !menuOpen && !footerVisible && (
        <button
          type="button"
          className="back-to-top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Kembali ke atas"
          title="Kembali ke atas"
        >
          <ArrowUp size={17} />
        </button>
      )}

      <footer className="site-footer" ref={footerRef}>
        <div className="footer-inner">
          <div className="footer-brand">
            <Logo />
            <p className="footer-made">made by aldi with love</p>
            <p className="footer-source">Data tayangan dari <a href="https://otakudesu.or.at" target="_blank" rel="noreferrer">Otakudesu API</a>.</p>
            <FooterCredits />
            <button
              type="button"
              className="footer-donate"
              onClick={() => setDonationOpen(true)}
              aria-haspopup="dialog"
            >
              <Heart size={13} strokeWidth={1.7} /> Dukung ReogNime
            </button>
          </div>
          <div className="footer-links">
            <div>
              <p className="footer-heading">Tonton</p>
              <Link to="/ongoing">Sedang tayang</Link>
              <Link to="/completed">Tamat</Link>
              <Link to="/top">Peringkat anime</Link>
              <Link to="/schedule">Jadwal rilis</Link>
              <Link to="/search">Cari judul</Link>
            </div>
            <div>
              <p className="footer-heading">Jelajah</p>
              <Link to="/genres">Genre</Link>
              <Link to="/all">Semua anime A–Z</Link>
              <Link to="/hari-ini">Pilihan hari ini</Link>
              <Link to="/suasana/tenang">Rekomendasi suasana</Link>
              <Link to="/tentang">Tentang ReogNime</Link>
              <Link to="/developers">Referensi API</Link>
              <a href={OPENAPI_URL} target="_blank" rel="noreferrer">Spesifikasi OpenAPI</a>
            </div>
            <div>
              <p className="footer-heading">Arsip</p>
              <Link to="/archive">Arsip ReogNime</Link>
              <Link to="/discover">Cari anime</Link>
              <Link to="/library">Daftar saya</Link>
              <a href="https://anilist.co" target="_blank" rel="noreferrer">AniList</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 ReogNime. Data tayangan dari Otakudesu API. Arsip dari AniList.</span>
          <span className="footer-colophon">Dibuat dengan cinta di Ponorogo.</span>
        </div>
      </footer>

      {!menuOpen && location.pathname !== '/admin' && !location.pathname.startsWith('/watch/episode') && (
        <nav className="mobile-dock" aria-label="Navigasi cepat seluler">
          <NavLink to="/" end className="mobile-dock-link">
            <House size={18} strokeWidth={1.7} />
            <span>Beranda</span>
          </NavLink>
          <NavLink to="/ongoing" className="mobile-dock-link">
            <Play size={18} strokeWidth={1.7} />
            <span>Tayang</span>
          </NavLink>
          <button
            type="button"
            className="mobile-dock-link"
            onClick={() => {
              setMenuOpen(false);
              setSearchOpen(true);
            }}
          >
            <Search size={18} strokeWidth={1.7} />
            <span>Cari</span>
          </button>
          <NavLink to="/library" className="mobile-dock-link">
            <BookMarked size={18} strokeWidth={1.7} />
            <span>Daftar</span>
          </NavLink>
        </nav>
      )}

      <CommandSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
      {donationOpen ? (
        <Suspense fallback={null}>
          <DonationDialog open onClose={() => setDonationOpen(false)} />
        </Suspense>
      ) : null}
      {location.pathname !== '/admin' && <ChatWidget />}
    </div>
  );
}
