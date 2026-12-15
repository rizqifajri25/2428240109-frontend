import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '@/context/AuthContext';
import {
  getPasswordStrength,
  hasErrors,
  validateRegisterForm,
} from '@/utils/validators';

const INITIAL_FORM = {
  username: '',
  nama: '',
  email: '',
  telepon: '',
  password: '',
  konfirmasiPassword: '',
  alamat: {
    jalan: '',
    kota: '',
    provinsi: '',
    kodePos: '',
  },
  setujuSyarat: false,
};

const PROVINSI_LIST = [
  'Sumatera Selatan',
  'DKI Jakarta',
  'Jawa Barat',
  'Jawa Tengah',
  'DI Yogyakarta',
  'Jawa Timur',
  'Banten',
  'Bali',
  'Sumatera Utara',
  'Lampung',
  'Sulawesi Selatan',
];

export default function RegisterPage() {
  const { register } = useAuth();
  const [form, setForm] = useState(INITIAL_FORM);
  const [touched, setTouched] = useState({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState(null);
  const [registeredUser, setRegisteredUser] = useState(null);

  const errors = useMemo(() => validateRegisterForm(form), [form]);
  const strength = useMemo(() => getPasswordStrength(form.password), [form.password]);

  function shouldShowError(fieldPath) {
    return submittedOnce || Boolean(touched[fieldPath]);
  }

  function markTouched(fieldPath) {
    setTouched((prev) => ({ ...prev, [fieldPath]: true }));
  }

  function updateField(name, value) {
    setNotice(null);
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  // Pembaruan state bersarang alamat.{jalan, kota, provinsi, kodePos} secara immutable
  function updateAlamat(key, value) {
    setNotice(null);
    setForm((prev) => ({
      ...prev,
      alamat: {
        ...prev.alamat,
        [key]: value,
      },
    }));
  }

  function handleFillSample() {
    const suffix = String(Math.floor(100 + Math.random() * 900));
    setForm({
      username: `pelanggan${suffix}`,
      nama: 'Rizqi Fajri',
      email: `rizqi.${suffix}@warungnusantara.id`,
      telepon: '081234567890',
      password: 'Warung2026',
      konfirmasiPassword: 'Warung2026',
      alamat: {
        jalan: 'Jl. Jenderal Sudirman No. 45',
        kota: 'Palembang',
        provinsi: 'Sumatera Selatan',
        kodePos: '30126',
      },
      setujuSyarat: true,
    });
    setTouched({});
    setSubmittedOnce(false);
    setNotice(null);
  }

  function handleReset() {
    setForm(INITIAL_FORM);
    setTouched({});
    setSubmittedOnce(false);
    setNotice(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmittedOnce(true);
    setNotice(null);

    const validationErrors = validateRegisterForm(form);
    if (hasErrors(validationErrors)) {
      return;
    }

    setSubmitting(true);
    try {
      const created = await register({
        username: form.username.trim().toLowerCase(),
        password: form.password,
        nama: form.nama.trim(),
        email: form.email.trim().toLowerCase(),
        telepon: form.telepon.trim(),
        alamat: {
          jalan: form.alamat.jalan.trim(),
          kota: form.alamat.kota.trim(),
          provinsi: form.alamat.provinsi.trim(),
          kodePos: form.alamat.kodePos.trim(),
        },
      });
      setRegisteredUser(created);
      setNotice({
        type: 'success',
        text: `Akun "${created.username}" berhasil didaftarkan. Silakan masuk menggunakan nama pengguna dan kata sandi Anda.`,
      });
      setForm(INITIAL_FORM);
      setTouched({});
      setSubmittedOnce(false);
    } catch (err) {
      setNotice({
        type: 'error',
        text: err.message || 'Gagal mendaftarkan akun. Silakan coba lagi.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  const alamatRingkas = [
    form.alamat.jalan.trim(),
    form.alamat.kota.trim(),
    form.alamat.provinsi.trim(),
    form.alamat.kodePos.trim(),
  ]
    .filter(Boolean)
    .join(', ');

  const errorCount =
    Object.keys(errors).filter((k) => k !== 'alamat').length +
    (errors.alamat ? Object.keys(errors.alamat).length : 0);

  return (
    <div className="subpage-wrap">
      <header className="subpage-header">
        <div>
          <Link to="/" className="inline-link">
            ← Kembali ke Beranda
          </Link>
          <h1 className="subpage-title">Daftar Akun Baru</h1>
          <p className="subpage-lead">
            Buat akun baru untuk mulai mengelola daftar menu dan kategori Warung Nusantara.
          </p>
        </div>
        <div className="subpage-head-right">
          <button type="button" className="btn btn-surface btn-sm" onClick={handleFillSample}>
            Isi Contoh Data
          </button>
          <Link to="/login" className="btn btn-ink btn-sm">
            Sudah Punya Akun? Masuk
          </Link>
        </div>
      </header>

      {notice && (
        <div
          className={
            notice.type === 'error'
              ? 'form-banner form-banner-error'
              : 'form-banner form-banner-success'
          }
          role="status"
        >
          <strong>
            {notice.type === 'error' ? 'Pendaftaran gagal' : 'Pendaftaran berhasil'}
          </strong>
          <p>{notice.text}</p>
          {notice.type === 'success' && (
            <div className="banner-actions">
              <Link to="/login" className="btn btn-ink btn-sm">
                Lanjut ke Halaman Masuk →
              </Link>
            </div>
          )}
        </div>
      )}

      {submittedOnce && errorCount > 0 && (
        <div className="form-banner form-banner-error" role="alert">
          <strong>Periksa kembali {errorCount} kolom yang belum valid</strong>
          <p>Perbaiki setiap kolom bertanda merah di bawah sebelum mengirim pendaftaran.</p>
        </div>
      )}

      <div className="form-workspace">
        <form className="form-card" onSubmit={handleSubmit} noValidate>
          <div className="form-section">
            <h2 className="form-section-title">Identitas Akun</h2>

            <div className="form-grid-2">
              <label className="field">
                <span>Nama Pengguna (untuk Masuk) *</span>
                <input
                  type="text"
                  name="username"
                  autoComplete="username"
                  placeholder="Contoh: rizqifajri"
                  value={form.username}
                  aria-invalid={shouldShowError('username') && Boolean(errors.username)}
                  onChange={(e) => updateField('username', e.target.value)}
                  onBlur={() => markTouched('username')}
                />
                {shouldShowError('username') && errors.username && (
                  <small className="field-error">{errors.username}</small>
                )}
              </label>

              <label className="field">
                <span>Nama Lengkap *</span>
                <input
                  type="text"
                  name="nama"
                  placeholder="Contoh: Rizqi Fajri"
                  value={form.nama}
                  aria-invalid={shouldShowError('nama') && Boolean(errors.nama)}
                  onChange={(e) => updateField('nama', e.target.value)}
                  onBlur={() => markTouched('nama')}
                />
                {shouldShowError('nama') && errors.nama && (
                  <small className="field-error">{errors.nama}</small>
                )}
              </label>

              <label className="field">
                <span>Alamat Email *</span>
                <input
                  type="email"
                  name="email"
                  placeholder="nama@domain.com"
                  value={form.email}
                  aria-invalid={shouldShowError('email') && Boolean(errors.email)}
                  onChange={(e) => updateField('email', e.target.value)}
                  onBlur={() => markTouched('email')}
                />
                {shouldShowError('email') && errors.email && (
                  <small className="field-error">{errors.email}</small>
                )}
              </label>

              <label className="field">
                <span>Nomor Telepon *</span>
                <input
                  type="tel"
                  name="telepon"
                  placeholder="081234567890"
                  value={form.telepon}
                  aria-invalid={shouldShowError('telepon') && Boolean(errors.telepon)}
                  onChange={(e) => updateField('telepon', e.target.value)}
                  onBlur={() => markTouched('telepon')}
                />
                {shouldShowError('telepon') && errors.telepon && (
                  <small className="field-error">{errors.telepon}</small>
                )}
              </label>
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-head">
              <h2 className="form-section-title">Keamanan Kata Sandi</h2>
              <button
                type="button"
                className="btn btn-surface btn-sm"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? 'Sembunyikan Sandi' : 'Tampilkan Sandi'}
              </button>
            </div>

            <div className="form-grid-2">
              <label className="field">
                <span>Kata Sandi *</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="new-password"
                  placeholder="Minimal 8 karakter, huruf & angka"
                  value={form.password}
                  aria-invalid={shouldShowError('password') && Boolean(errors.password)}
                  onChange={(e) => updateField('password', e.target.value)}
                  onBlur={() => markTouched('password')}
                />
                {shouldShowError('password') && errors.password && (
                  <small className="field-error">{errors.password}</small>
                )}
                <div className="strength-wrap" aria-live="polite">
                  <div className="strength-bars">
                    {[1, 2, 3, 4].map((bar) => (
                      <span
                        key={bar}
                        className={
                          strength.score >= bar
                            ? `strength-bar strength-bar-${strength.level}`
                            : 'strength-bar'
                        }
                      />
                    ))}
                  </div>
                  <small className="strength-label">Kekuatan: {strength.label}</small>
                </div>
              </label>

              <label className="field">
                <span>Konfirmasi Kata Sandi *</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="konfirmasiPassword"
                  autoComplete="new-password"
                  placeholder="Ulangi kata sandi"
                  value={form.konfirmasiPassword}
                  aria-invalid={
                    shouldShowError('konfirmasiPassword') && Boolean(errors.konfirmasiPassword)
                  }
                  onChange={(e) => updateField('konfirmasiPassword', e.target.value)}
                  onBlur={() => markTouched('konfirmasiPassword')}
                />
                {shouldShowError('konfirmasiPassword') && errors.konfirmasiPassword && (
                  <small className="field-error">{errors.konfirmasiPassword}</small>
                )}
              </label>
            </div>
          </div>

          <div className="form-section">
            <h2 className="form-section-title">Alamat Lengkap</h2>
            <p className="form-section-hint">
              Lengkapi alamat tempat tinggal atau lokasi pengiriman Anda.
            </p>

            <div className="form-grid-2">
              <label className="field field-span-2">
                <span>Jalan &amp; Nomor Rumah *</span>
                <input
                  type="text"
                  name="alamat.jalan"
                  placeholder="Contoh: Jl. Jenderal Sudirman No. 45"
                  value={form.alamat.jalan}
                  aria-invalid={
                    shouldShowError('alamat.jalan') && Boolean(errors.alamat?.jalan)
                  }
                  onChange={(e) => updateAlamat('jalan', e.target.value)}
                  onBlur={() => markTouched('alamat.jalan')}
                />
                {shouldShowError('alamat.jalan') && errors.alamat?.jalan && (
                  <small className="field-error">{errors.alamat.jalan}</small>
                )}
              </label>

              <label className="field">
                <span>Kota / Kabupaten *</span>
                <input
                  type="text"
                  name="alamat.kota"
                  placeholder="Contoh: Palembang"
                  value={form.alamat.kota}
                  aria-invalid={shouldShowError('alamat.kota') && Boolean(errors.alamat?.kota)}
                  onChange={(e) => updateAlamat('kota', e.target.value)}
                  onBlur={() => markTouched('alamat.kota')}
                />
                {shouldShowError('alamat.kota') && errors.alamat?.kota && (
                  <small className="field-error">{errors.alamat.kota}</small>
                )}
              </label>

              <label className="field">
                <span>Provinsi *</span>
                <select
                  name="alamat.provinsi"
                  value={form.alamat.provinsi}
                  aria-invalid={
                    shouldShowError('alamat.provinsi') && Boolean(errors.alamat?.provinsi)
                  }
                  onChange={(e) => updateAlamat('provinsi', e.target.value)}
                  onBlur={() => markTouched('alamat.provinsi')}
                >
                  <option value="">Pilih Provinsi</option>
                  {PROVINSI_LIST.map((prov) => (
                    <option key={prov} value={prov}>
                      {prov}
                    </option>
                  ))}
                </select>
                {shouldShowError('alamat.provinsi') && errors.alamat?.provinsi && (
                  <small className="field-error">{errors.alamat.provinsi}</small>
                )}
              </label>

              <label className="field">
                <span>Kode Pos *</span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={5}
                  name="alamat.kodePos"
                  placeholder="5 digit (misal: 30126)"
                  value={form.alamat.kodePos}
                  aria-invalid={
                    shouldShowError('alamat.kodePos') && Boolean(errors.alamat?.kodePos)
                  }
                  onChange={(e) =>
                    updateAlamat('kodePos', e.target.value.replace(/\D/g, '').slice(0, 5))
                  }
                  onBlur={() => markTouched('alamat.kodePos')}
                />
                {shouldShowError('alamat.kodePos') && errors.alamat?.kodePos && (
                  <small className="field-error">{errors.alamat.kodePos}</small>
                )}
              </label>
            </div>
          </div>

          <div className="form-check-block">
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={form.setujuSyarat}
                onChange={(e) => updateField('setujuSyarat', e.target.checked)}
                onBlur={() => markTouched('setujuSyarat')}
              />
              <span>
                Saya memastikan data pendaftaran dan alamat di atas benar untuk akun Warung Nusantara.
              </span>
            </label>
            {shouldShowError('setujuSyarat') && errors.setujuSyarat && (
              <small className="field-error">{errors.setujuSyarat}</small>
            )}
          </div>

          <div className="form-submit-row">
            <button type="submit" className="btn btn-accent" disabled={submitting}>
              {submitting ? 'Mendaftarkan akun…' : 'Daftar Akun Sekarang'}
            </button>
            <button type="button" className="btn btn-surface" onClick={handleReset}>
              Kosongkan Form
            </button>
          </div>
        </form>

        <aside className="form-sidebar">
          <section className="panel-dark">
            <h2>Ringkasan Data Pendaftaran</h2>
            <p className="panel-note-dark">
              Periksa kembali identitas dan alamat Anda sebelum menekan tombol daftar.
            </p>
            <dl className="summary-dl">
              <div>
                <dt>Nama Pengguna</dt>
                <dd>{form.username.trim().toLowerCase() || 'Belum diisi'}</dd>
              </div>
              <div>
                <dt>Nama Lengkap</dt>
                <dd>{form.nama.trim() || 'Belum diisi'}</dd>
              </div>
              <div>
                <dt>Email &amp; Telepon</dt>
                <dd>
                  {form.email.trim() || '-'}
                  {form.telepon.trim() ? ` · ${form.telepon.trim()}` : ''}
                </dd>
              </div>
              <div>
                <dt>Alamat Lengkap</dt>
                <dd>{alamatRingkas || 'Belum diisi'}</dd>
              </div>
            </dl>
          </section>

          {registeredUser && (
            <section className="panel-surface">
              <h2>Akun Berhasil Dibuat</h2>
              <div className="registered-item">
                <div>
                  <strong>
                    {registeredUser.username} ({registeredUser.role === 'admin' ? 'Admin' : 'Anggota'})
                  </strong>
                  <p className="variation-text">
                    {registeredUser.nama} · {registeredUser.email}
                  </p>
                  {registeredUser.alamat?.kota && (
                    <p className="variation-text">
                      {registeredUser.alamat.jalan}, {registeredUser.alamat.kota},{' '}
                      {registeredUser.alamat.provinsi} {registeredUser.alamat.kodePos}
                    </p>
                  )}
                </div>
              </div>
              <Link to="/login" className="btn btn-ink btn-sm">
                Masuk dengan {registeredUser.username} →
              </Link>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
