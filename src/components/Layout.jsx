import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { APP_INFO, formatRupiah } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { useTray } from '@/context/TrayContext';
import { useReveal } from '@/hooks/useReveal';

const PUBLIC_NAV_TILES = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/menu', label: 'Daftar Menu' },
  { to: '/kategori', label: 'Kategori' },
];

export default function Layout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isHome = pathname === '/';
  useReveal(pathname);

  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const {
    trayItems,
    totalCount,
    totalPrice,
    drawerOpen,
    setDrawerOpen,
    updateQty,
    removeFromTray,
    clearTray,
  } = useTray();

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleLogout() {
    logout('Anda telah keluar dari sesi.');
    navigate('/login');
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        {isHome ? (
          <div className="monument-band" aria-label="Warung Nusantara">
            <span className="monument-wordmark" data-rise="" style={{ '--i': 0 }}>
              WARUNG NUSANTARA
            </span>
          </div>
        ) : (
          <div className="subpage-band">
            <Link to="/" className="subpage-wordmark">
              WARUNG NUSANTARA
            </Link>
            <div className="subpage-band-right">
              {isAuthenticated && (
                <span className={isAdmin ? 'role-badge role-badge-admin' : 'role-badge role-badge-user'}>
                  {user.username} · {isAdmin ? 'Admin' : 'Anggota'}
                </span>
              )}
              <span className="subpage-npm">
                NPM {APP_INFO.npm}, {APP_INFO.nama}
              </span>
            </div>
          </div>
        )}

        <nav className="nav-rail" aria-label="Navigasi utama">
          {PUBLIC_NAV_TILES.map((item, index) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              data-rise=""
              style={{ '--i': index + 1 }}
              className={({ isActive }) =>
                isActive ? 'nav-tile nav-tile-active' : 'nav-tile'
              }
            >
              {item.label}
            </NavLink>
          ))}

          {isAuthenticated ? (
            <NavLink
              to="/kelola"
              data-rise=""
              style={{ '--i': 4 }}
              className={({ isActive }) =>
                isActive ? 'nav-tile nav-tile-active' : 'nav-tile'
              }
            >
              <span>Kelola Menu</span>
            </NavLink>
          ) : (
            <NavLink
              to="/login"
              data-rise=""
              style={{ '--i': 4 }}
              className={({ isActive }) =>
                isActive ? 'nav-tile nav-tile-active' : 'nav-tile'
              }
            >
              Masuk / Daftar
            </NavLink>
          )}

          {isAuthenticated ? (
            <div className="nav-tile-split" data-rise="" style={{ '--i': 5 }}>
              <button
                type="button"
                className={totalCount > 0 ? 'nav-tile nav-tile-tray nav-tile-tray-filled' : 'nav-tile nav-tile-id'}
                onClick={() => setDrawerOpen(true)}
                aria-expanded={drawerOpen}
                aria-controls="simulasi-meja-drawer"
              >
                <span>Meja</span>
                <strong className="tabular">{totalCount > 0 ? `${totalCount}` : APP_INFO.npm}</strong>
              </button>
              <button
                type="button"
                className="nav-tile nav-tile-logout"
                onClick={handleLogout}
              >
                Keluar
              </button>
            </div>
          ) : (
            <button
              type="button"
              data-rise=""
              style={{ '--i': 5 }}
              className={totalCount > 0 ? 'nav-tile nav-tile-tray nav-tile-tray-filled' : 'nav-tile nav-tile-id'}
              onClick={() => setDrawerOpen(true)}
              aria-expanded={drawerOpen}
              aria-controls="simulasi-meja-drawer"
            >
              <span>Simulasi Meja</span>
              <strong className="tabular">
                {totalCount > 0 ? `${totalCount} · ${formatRupiah(totalPrice)}` : `NPM ${APP_INFO.npm}`}
              </strong>
            </button>
          )}
        </nav>
      </header>

      <main className="main-content">
        <Outlet />
      </main>

      {/* Panel Slide-Over Simulasi Meja (Floating Dialog) */}
      {drawerOpen && (
        <>
          <div
            className="tray-backdrop is-open"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside
            id="simulasi-meja-drawer"
            className="tray-drawer is-open"
            role="dialog"
            aria-modal="true"
            aria-label="Simulasi Pesanan Meja"
          >
            <div className="tray-drawer-head">
              <div>
                <h2>Simulasi Meja</h2>
                <p className="tray-drawer-sub">
                  Perkiraan total pesanan berdasarkan harga menu dan tambahan yang dipilih.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-surface btn-sm"
                onClick={() => setDrawerOpen(false)}
              >
                Tutup
              </button>
            </div>

            <div className="tray-drawer-body">
              {trayItems.length === 0 ? (
                <div className="tray-empty">
                  <p>Belum ada hidangan di simulasi meja.</p>
                  <Link
                    to="/menu"
                    className="btn btn-accent"
                    onClick={() => setDrawerOpen(false)}
                  >
                    Jelajahi Daftar Menu
                  </Link>
                </div>
              ) : (
                <div className="tray-list">
                  {trayItems.map((entry) => (
                    <div key={entry.key} className="tray-entry">
                      <div className="tray-entry-main">
                        <Link
                          to={`/menu/${entry.id}`}
                          className="tray-entry-name"
                          onClick={() => setDrawerOpen(false)}
                        >
                          {entry.nama}
                        </Link>
                        <p className="tray-entry-meta">
                          {entry.variasi.length > 0
                            ? `Variasi: ${entry.variasi.join(', ')}`
                            : 'Resep standar'}
                        </p>
                        <p className="tray-entry-price tabular">
                          {formatRupiah(entry.unitPrice * entry.qty)}
                        </p>
                      </div>
                      <div className="tray-entry-controls">
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label={`Kurangi ${entry.nama}`}
                          onClick={() => updateQty(entry.key, -1)}
                        >
                          -
                        </button>
                        <span className="qty-val tabular">{entry.qty}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label={`Tambah ${entry.nama}`}
                          onClick={() => updateQty(entry.key, 1)}
                        >
                          +
                        </button>
                        <button
                          type="button"
                          className="tray-del-btn"
                          onClick={() => removeFromTray(entry.key)}
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="tray-drawer-foot">
              <div className="tray-summary-row">
                <span>Total ({totalCount} porsi)</span>
                <strong className="tabular">{formatRupiah(totalPrice)}</strong>
              </div>
              <div className="tray-foot-actions">
                <Link
                  to="/menu"
                  className="btn btn-accent"
                  onClick={() => setDrawerOpen(false)}
                >
                  Tambah Menu Lain
                </Link>
                {trayItems.length > 0 && (
                  <button type="button" className="btn btn-surface" onClick={clearTray}>
                    Kosongkan
                  </button>
                )}
              </div>
            </div>
          </aside>
        </>
      )}

      <footer className="site-footer">
        <div className="footer-monument" aria-hidden="true">
          <span className="footer-wordmark" data-reveal="" style={{ '--i': 0 }}>
            WARUNG NUSANTARA
          </span>
        </div>

        <div className="footer-grid">
          <div className="footer-places" data-reveal="" style={{ '--i': 1 }}>
            <Link to="/menu" className="footer-place-link">
              Daftar Menu Lengkap
            </Link>
            <Link to="/kategori" className="footer-place-link">
              Makanan dan Minuman
            </Link>
            <Link to="/menu/1" className="footer-place-link">
              Nasi Goreng Kampung
            </Link>
          </div>

          <div className="footer-columns" data-reveal="" style={{ '--i': 2 }}>
            <div className="footer-col">
              <p className="footer-col-title">Pengelola</p>
              <p className="footer-col-item">NPM {APP_INFO.npm}</p>
              <p className="footer-col-item">{APP_INFO.nama}</p>
              <p className="footer-col-item">Warung Nusantara</p>
            </div>

            <div className="footer-col">
              <p className="footer-col-title">Jam &amp; Layanan</p>
              <p className="footer-col-item">Buka setiap hari, 09.00 – 21.00</p>
              <p className="footer-col-item">Makan di tempat &amp; bawa pulang</p>
              <p className="footer-col-item">Hidangan &amp; minuman Nusantara</p>
            </div>

            <div className="footer-col">
              <p className="footer-col-title">Halaman</p>
              <Link to="/" className="footer-small-link">Beranda</Link>
              <Link to="/menu" className="footer-small-link">Daftar Menu</Link>
              <Link to="/kategori" className="footer-small-link">Kategori Menu</Link>
              <Link to="/kelola" className="footer-small-link">Kelola Menu</Link>
              <Link to="/login" className="footer-small-link">Masuk</Link>
              <Link to="/register" className="footer-small-link">Daftar Akun</Link>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-legal">
            Warung Nusantara, NPM {APP_INFO.npm} ({APP_INFO.nama}). Fotografi editorial khusus proyek.
          </p>
          <button type="button" className="footer-top-btn" onClick={scrollToTop}>
            Kembali ke atas
          </button>
        </div>
      </footer>
    </div>
  );
}
