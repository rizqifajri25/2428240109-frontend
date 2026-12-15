import { Link, Navigate, useLocation } from 'react-router';
import { useAuth } from '@/context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, authLoading, user } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="subpage-wrap">
        <div className="state-box">Memverifikasi sesi token JWT…</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location,
          reason: 'Halaman ini wajib login. Silakan masuk dengan akun Anda terlebih dahulu.',
        }}
      />
    );
  }

  if (Array.isArray(allowedRoles) && allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    return (
      <div className="subpage-wrap">
        <div className="form-banner form-banner-error" role="alert">
          <strong>Akses Ditolak (HTTP 403)</strong>
          <p>
            Akun Anda ({user?.username}, peran {user?.role}) tidak memiliki izin untuk membuka halaman ini.
          </p>
          <div className="banner-actions">
            <Link to="/kelola" className="btn btn-accent btn-sm">
              Kembali ke Kelola Menu
            </Link>
            <Link to="/" className="btn btn-surface btn-sm">
              Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
