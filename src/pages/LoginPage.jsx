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
          <h1 className="subpage-title">Masuk ke Akun</h1>
          <p className="subpage-lead">
            Masuk menggunakan akun Anda untuk mengelola daftar menu dan kategori Warung Nusantara.
          </p>
        </div>
        <div className="subpage-head-right">
          <Link to="/register" className="btn btn-surface btn-sm">
            Belum Punya Akun? Daftar
          </Link>
        </div>
      </header>

      {isAuthenticated && (
        <div className="form-banner form-banner-success" role="status">
          <strong>Anda sudah masuk sebagai {user.username} ({user.role === 'admin' ? 'Admin' : 'Anggota'})</strong>
          <p>Akun Anda sedang aktif. Anda dapat langsung mengelola menu dan kategori.</p>
          <div className="banner-actions">
            <Link to="/kelola" className="btn btn-ink btn-sm">
              Buka Kelola Menu →
            </Link>
          </div>
        </div>
      )}

      {(redirectReason || sessionMessage) && !loginError && (
        <div className="form-banner form-banner-info" role="status">
          <strong>Silakan masuk terlebih dahulu</strong>
          <p>{redirectReason || sessionMessage}</p>
        </div>
      )}

      {loginError && (
        <div className="form-banner form-banner-error" role="alert">
          <strong>Gagal masuk</strong>
          <p>{loginError}</p>
        </div>
      )}

      <div className="form-workspace">
        <form className="form-card" onSubmit={handleSubmit} noValidate>
          <div className="form-section">
            <div className="form-section-head">
              <h2 className="form-section-title">Informasi Masuk</h2>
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
                <span>Nama Pengguna *</span>
                <input
                  type="text"
                  name="username"
                  autoComplete="username"
                  placeholder="Masukkan nama pengguna Anda"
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
              {submitting ? 'Memeriksa akun…' : 'Masuk Sekarang'}
            </button>
            <Link to="/register" className="btn btn-surface">
              Daftar Akun Baru
            </Link>
          </div>
        </form>

        <aside className="form-sidebar">
          <section className="panel-dark">
            <h2>Tingkat Hak Akses</h2>
            <p className="panel-note-dark">
              Setiap akun memiliki hak akses sesuai perannya dalam mengelola Warung Nusantara.
            </p>
            <div className="role-guide-list">
              <div className="role-guide-item">
                <span className="role-badge role-badge-user">ANGGOTA</span>
                <p>
                  Akun hasil pendaftaran baru. Dapat membuka halaman kelola, menambah hidangan dan kategori baru, serta memperbarui data yang sudah ada.
                </p>
              </div>
              <div className="role-guide-item">
                <span className="role-badge role-badge-admin">ADMIN</span>
                <p>
                  Memiliki seluruh akses anggota ditambah hak penuh untuk <strong>menghapus menu maupun kategori</strong> secara permanen.
                </p>
              </div>
            </div>
          </section>

          <section className="panel-surface">
            <h2>Panduan Masuk</h2>
            <p className="panel-note">
              1. Belum memiliki akun? Silakan buat akun baru di halaman Daftar Akun.
            </p>
            <p className="panel-note">
              2. Setelah masuk, Anda dapat langsung menambah atau mengubah menu dan kategori.
            </p>
            <p className="panel-note">
              3. Demi keamanan, sesi akan berakhir otomatis setelah beberapa waktu; silakan masuk kembali bila diminta.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
