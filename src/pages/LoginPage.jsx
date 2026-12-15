import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useAuth } from '@/context/AuthContext';
import { hasErrors, validateLoginForm } from '@/utils/validators';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    login,
    isAuthenticated,
    user,
    sessionMessage,
    clearSessionMessage,
  } = useAuth();

  const redirectTo = location.state?.from?.pathname || '/kelola';
  const redirectReason = location.state?.reason || '';

  const [form, setForm] = useState({ username: '', password: '' });
  const [touched, setTouched] = useState({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loginError, setLoginError] = useState('');

  const errors = useMemo(() => validateLoginForm(form), [form]);

  function shouldShowError(field) {
    return submittedOnce || Boolean(touched[field]);
  }

  function updateField(name, value) {
    setLoginError('');
    if (sessionMessage) clearSessionMessage();
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmittedOnce(true);
    setLoginError('');

    const validationErrors = validateLoginForm(form);
    if (hasErrors(validationErrors)) return;

    setSubmitting(true);
    try {
      await login({
        username: form.username.trim(),
        password: form.password,
      });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setLoginError(err.message || 'Gagal login. Periksa username dan kata sandi Anda.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="subpage-wrap">
      <header className="subpage-header">
        <div>
          <Link to="/" className="inline-link">
            ← Kembali ke Beranda
          </Link>
          <h1 className="subpage-title">Login Akun</h1>
          <p className="subpage-lead">
            Tugas 4 · Autentikasi JWT via Axios (<code>POST /auth/login</code>) &amp; penyimpanan token
          </p>
        </div>
        <div className="subpage-head-right">
          <Link to="/register" className="btn btn-surface btn-sm">
            Belum Punya Akun? Register
          </Link>
        </div>
      </header>

      {isAuthenticated && (
        <div className="form-banner form-banner-success" role="status">
          <strong>Anda sudah login sebagai {user.username} ({user.role})</strong>
          <p>Sesi JWT Anda masih aktif. Anda dapat langsung membuka halaman Kelola Menu.</p>
          <div className="banner-actions">
            <Link to="/kelola" className="btn btn-ink btn-sm">
              Buka Kelola Menu →
            </Link>
          </div>
        </div>
      )}

      {(redirectReason || sessionMessage) && !loginError && (
        <div className="form-banner form-banner-info" role="status">
          <strong>Autentikasi diperlukan</strong>
          <p>{redirectReason || sessionMessage}</p>
        </div>
      )}

      {loginError && (
        <div className="form-banner form-banner-error" role="alert">
          <strong>Login gagal</strong>
          <p>{loginError}</p>
        </div>
      )}

      <div className="form-workspace">
        <form className="form-card" onSubmit={handleSubmit} noValidate>
          <div className="form-section">
            <div className="form-section-head">
              <h2 className="form-section-title">Masuk dengan JWT</h2>
              <button
                type="button"
                className="btn btn-surface btn-sm"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? 'Sembunyikan Sandi' : 'Tampilkan Sandi'}
              </button>
            </div>

            <div className="form-stack">
              <label className="field">
                <span>Username *</span>
                <input
                  type="text"
                  name="username"
                  autoComplete="username"
                  placeholder="Contoh: adminwarung atau username hasil register"
                  value={form.username}
                  aria-invalid={shouldShowError('username') && Boolean(errors.username)}
                  onChange={(e) => updateField('username', e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, username: true }))}
                />
                {shouldShowError('username') && errors.username && (
                  <small className="field-error">{errors.username}</small>
                )}
              </label>

              <label className="field">
                <span>Kata Sandi *</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="current-password"
                  placeholder="Minimal 8 karakter"
                  value={form.password}
                  aria-invalid={shouldShowError('password') && Boolean(errors.password)}
                  onChange={(e) => updateField('password', e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
                />
                {shouldShowError('password') && errors.password && (
                  <small className="field-error">{errors.password}</small>
                )}
              </label>
            </div>
          </div>

          <div className="form-submit-row">
            <button type="submit" className="btn btn-accent" disabled={submitting}>
              {submitting ? 'Memverifikasi JWT…' : 'Masuk Sekarang'}
            </button>
            <Link to="/register" className="btn btn-surface">
              Daftar Akun Baru
            </Link>
          </div>
        </form>

        <aside className="form-sidebar">
          <section className="panel-dark">
            <h2>Hak Akses Peran (RBAC)</h2>
            <p className="panel-note-dark">
              Setiap request CRUD otomatis mengirim header <code>Authorization: Bearer &lt;token&gt;</code> melalui Axios Interceptor.
            </p>
            <div className="role-guide-list">
              <div className="role-guide-item">
                <span className="role-badge role-badge-user">USER</span>
                <p>
                  Hasil pendaftaran di <code>/register</code>. Dapat melihat menu, membuka halaman wajib login, menambah menu (<code>POST</code>), dan mengubah menu (<code>PUT</code>).
                </p>
              </div>
              <div className="role-guide-item">
                <span className="role-badge role-badge-admin">ADMIN</span>
                <p>
                  Dibuat lewat <code>npm run buat-admin</code>. Memiliki seluruh akses user ditambah izin <strong>Hapus Menu</strong> (<code>DELETE /menu-items/:id</code>).
                </p>
              </div>
            </div>
          </section>

          <section className="panel-surface">
            <h2>Alur Token JWT</h2>
            <p className="panel-note">
              1. Login di <code>POST /auth/login</code> menghasilkan token JWT HS256.
            </p>
            <p className="panel-note">
              2. Token disimpan di <code>localStorage</code> dan diverifikasi otomatis lewat <code>GET /auth/me</code>.
            </p>
            <p className="panel-note">
              3. Jika token kedaluwarsa (HTTP 401), Axios Interceptor otomatis membersihkan sesi.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
