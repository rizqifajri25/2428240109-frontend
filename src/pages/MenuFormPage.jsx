import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { useApi } from '@/hooks/useApi';
import {
  createMenuItem,
  formatRupiah,
  updateMenuItem,
} from '@/services/api';
import { hasErrors, validateMenuForm } from '@/utils/validators';
import ErrorBox from '@/components/ErrorBox';
import { AvailabilityBadge, CategoryBadge, SpicyBadge } from '@/components/MenuBadge';

const INITIAL_MENU_FORM = {
  nama: '',
  kategoriId: '',
  harga: '',
  tersedia: true,
  pedas: false,
  detail: {
    porsi: '1 porsi',
    waktuSaji: '15',
    catatan: '',
  },
  variasi: [],
};

export default function MenuFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);

  const categoriesApi = useApi('/menu-items/categories');
  const existingApi = useApi(isEdit ? `/menu-items/${id}` : null);

  const categories = useMemo(
    () => (Array.isArray(categoriesApi.data) ? categoriesApi.data : []),
    [categoriesApi.data]
  );

  const [form, setForm] = useState(INITIAL_MENU_FORM);
  const [touched, setTouched] = useState({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [savedMenu, setSavedMenu] = useState(null);

  // Prefill form saat mode Edit (/menu/:id/edit)
  useEffect(() => {
    if (!isEdit || !existingApi.data) return;
    const item = existingApi.data;
    setForm({
      nama: item.nama || '',
      kategoriId: item.kategoriId?._id || '',
      harga: String(item.harga ?? ''),
      tersedia: Boolean(item.tersedia),
      pedas: Boolean(item.pedas),
      detail: {
        porsi: '1 porsi',
        waktuSaji: '15',
        catatan: '',
      },
      variasi: Array.isArray(item.variasi)
        ? item.variasi.map((v) => ({
            nama: v.nama || '',
            hargaTambahan: String(v.hargaTambahan ?? 0),
          }))
        : [],
    });
    setTouched({});
    setSubmittedOnce(false);
  }, [isEdit, existingApi.data]);

  const errors = useMemo(() => validateMenuForm(form), [form]);

  const selectedCategory = useMemo(
    () => categories.find((c) => c._id === form.kategoriId) || null,
    [categories, form.kategoriId]
  );

  function shouldShowError(path) {
    return submittedOnce || Boolean(touched[path]);
  }

  function markTouched(path) {
    setTouched((prev) => ({ ...prev, [path]: true }));
  }

  function updateField(name, value) {
    setSubmitError(null);
    setSavedMenu(null);
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function updateDetail(key, value) {
    setSubmitError(null);
    setSavedMenu(null);
    setForm((prev) => ({
      ...prev,
      detail: {
        ...prev.detail,
        [key]: value,
      },
    }));
  }

  function addVariationRow() {
    setSubmitError(null);
    setForm((prev) => ({
      ...prev,
      variasi: [...prev.variasi, { nama: '', hargaTambahan: '0' }],
    }));
  }

  function updateVariationRow(index, key, value) {
    setSubmitError(null);
    setForm((prev) => ({
      ...prev,
      variasi: prev.variasi.map((row, idx) =>
        idx === index ? { ...row, [key]: value } : row
      ),
    }));
  }

  function removeVariationRow(index) {
    setSubmitError(null);
    setForm((prev) => ({
      ...prev,
      variasi: prev.variasi.filter((_, idx) => idx !== index),
    }));
  }

  function handleFillSample() {
    const firstCat = categories.find((c) => c.kode === 'MAKANAN') || categories[0];
    setForm({
      nama: 'Ayam Bakar Madu',
      kategoriId: firstCat?._id || '',
      harga: '28000',
      tersedia: true,
      pedas: true,
      detail: {
        porsi: '1 porsi komplit',
        waktuSaji: '20',
        catatan: 'Disajikan dengan lalapan segar dan sambal terasi.',
      },
      variasi: [
        { nama: 'Sambal matah', hargaTambahan: '3000' },
        { nama: 'Nasi uduk', hargaTambahan: '5000' },
      ],
    });
    setTouched({});
    setSubmittedOnce(false);
    setSubmitError(null);
    setSavedMenu(null);
  }

  function handleReset() {
    setForm(INITIAL_MENU_FORM);
    setTouched({});
    setSubmittedOnce(false);
    setSubmitError(null);
    setSavedMenu(null);
  }

  const apiPayload = useMemo(
    () => ({
      nama: form.nama.trim(),
      kategoriId: form.kategoriId || undefined,
      kategori: selectedCategory?.nama || undefined,
      harga: form.harga === '' ? 0 : Number(form.harga),
      tersedia: Boolean(form.tersedia),
      pedas: Boolean(form.pedas),
      variasi: form.variasi.map((v) => ({
        nama: v.nama.trim(),
        hargaTambahan: v.hargaTambahan === '' ? 0 : Number(v.hargaTambahan),
      })),
    }),
    [form, selectedCategory]
  );

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmittedOnce(true);
    setSubmitError(null);
    setSavedMenu(null);

    const validationErrors = validateMenuForm(form);
    if (hasErrors(validationErrors)) {
      return;
    }

    setSubmitting(true);
    try {
      const response = isEdit
        ? await updateMenuItem(id, apiPayload)
        : await createMenuItem(apiPayload);
      setSavedMenu(response?.data || null);
      if (!isEdit) {
        setForm(INITIAL_MENU_FORM);
        setTouched({});
        setSubmittedOnce(false);
      }
    } catch (err) {
      setSubmitError(err);
    } finally {
      setSubmitting(false);
    }
  }

  const errorCount =
    Object.keys(errors).filter((k) => k !== 'detail' && k !== 'variasi').length +
    (errors.detail ? Object.keys(errors.detail).length : 0) +
    (errors.variasi ? Object.keys(errors.variasi).length : 0);

  return (
    <div className="subpage-wrap">
      <header className="subpage-header">
        <div>
          <Link to="/kelola" className="inline-link">
            ← Kembali ke Kelola Menu
          </Link>
          <h1 className="subpage-title">
            {isEdit ? 'Ubah Data Menu' : 'Tambah Menu Baru'}
          </h1>
          <p className="subpage-lead">
            Lengkapi rincian hidangan di bawah ini untuk menyimpannya ke daftar menu Warung Nusantara.
          </p>
        </div>
        <div className="subpage-head-right">
          {!isEdit && (
            <button type="button" className="btn btn-surface btn-sm" onClick={handleFillSample}>
              Isi Contoh Menu
            </button>
          )}
          <Link to="/kelola" className="btn btn-ink btn-sm">
            Daftar Kelola
          </Link>
        </div>
      </header>

      <ErrorBox
        error={categoriesApi.error || existingApi.error}
        onRetry={() => {
          categoriesApi.refetch();
          if (isEdit) existingApi.refetch();
        }}
      />

      {isEdit && existingApi.loading && (
        <div className="state-box">Memuat informasi menu…</div>
      )}

      {savedMenu && (
        <div className="form-banner form-banner-success" role="status">
          <strong>
            {isEdit
              ? 'Perubahan menu berhasil disimpan'
              : 'Menu baru berhasil ditambahkan'}
          </strong>
          <p>
            {savedMenu.nama} ({formatRupiah(savedMenu.harga)}) sudah tersimpan di daftar menu.
          </p>
          <div className="banner-actions">
            <Link to={`/menu/${savedMenu.id}`} className="btn btn-ink btn-sm">
              Lihat Detail Menu →
            </Link>
            <Link to="/kelola" className="btn btn-surface btn-sm">
              Kembali ke Kelola Menu
            </Link>
          </div>
        </div>
      )}

      {submitError && (
        <div className="form-banner form-banner-error" role="alert">
          <strong>Gagal menyimpan data menu</strong>
          <p>{submitError.message}</p>
        </div>
      )}

      {submittedOnce && errorCount > 0 && (
        <div className="form-banner form-banner-error" role="alert">
          <strong>Terdapat {errorCount} bagian form yang belum valid</strong>
          <p>Lengkapi dan perbaiki kolom yang ditandai sebelum menyimpan data menu.</p>
        </div>
      )}

      <div className="form-workspace">
        <form className="form-card" onSubmit={handleSubmit} noValidate>
          <div className="form-section">
            <h2 className="form-section-title">Informasi Utama Hidangan</h2>

            <div className="form-grid-2">
              <label className="field field-span-2">
                <span>Nama Hidangan *</span>
                <input
                  type="text"
                  name="nama"
                  placeholder="Contoh: Ayam Bakar Madu"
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
                <span>Kategori Menu *</span>
                <select
                  name="kategoriId"
                  value={form.kategoriId}
                  aria-invalid={shouldShowError('kategoriId') && Boolean(errors.kategoriId)}
                  onChange={(e) => updateField('kategoriId', e.target.value)}
                  onBlur={() => markTouched('kategoriId')}
                >
                  <option value="">
                    {categoriesApi.loading ? 'Memuat kategori…' : 'Pilih Kategori'}
                  </option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.nama}
                    </option>
                  ))}
                </select>
                {shouldShowError('kategoriId') && errors.kategoriId && (
                  <small className="field-error">{errors.kategoriId}</small>
                )}
              </label>

              <label className="field">
                <span>Harga Dasar (Rp) *</span>
                <input
                  type="number"
                  min="1000"
                  step="500"
                  name="harga"
                  placeholder="25000"
                  value={form.harga}
                  aria-invalid={shouldShowError('harga') && Boolean(errors.harga)}
                  onChange={(e) => updateField('harga', e.target.value)}
                  onBlur={() => markTouched('harga')}
                />
                {shouldShowError('harga') && errors.harga && (
                  <small className="field-error">{errors.harga}</small>
                )}
              </label>
            </div>

            <div className="toggle-row">
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={form.tersedia}
                  onChange={(e) => updateField('tersedia', e.target.checked)}
                />
                <span>Tersedia di dapur hari ini</span>
              </label>

              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={form.pedas}
                  onChange={(e) => updateField('pedas', e.target.checked)}
                />
                <span>Hidangan bercita rasa pedas</span>
              </label>
            </div>
          </div>

          <div className="form-section">
            <h2 className="form-section-title">Detail Penyajian</h2>
            <p className="form-section-hint">
              Informasi takaran porsi, perkiraan waktu masak, dan catatan dapur.
            </p>

            <div className="form-grid-2">
              <label className="field">
                <span>Takaran Porsi *</span>
                <input
                  type="text"
                  name="detail.porsi"
                  placeholder="Contoh: 1 porsi komplit"
                  value={form.detail.porsi}
                  aria-invalid={
                    shouldShowError('detail.porsi') && Boolean(errors.detail?.porsi)
                  }
                  onChange={(e) => updateDetail('porsi', e.target.value)}
                  onBlur={() => markTouched('detail.porsi')}
                />
                {shouldShowError('detail.porsi') && errors.detail?.porsi && (
                  <small className="field-error">{errors.detail.porsi}</small>
                )}
              </label>

              <label className="field">
                <span>Perkiraan Waktu Saji (Menit)</span>
                <input
                  type="number"
                  min="1"
                  max="120"
                  name="detail.waktuSaji"
                  placeholder="15"
                  value={form.detail.waktuSaji}
                  aria-invalid={
                    shouldShowError('detail.waktuSaji') && Boolean(errors.detail?.waktuSaji)
                  }
                  onChange={(e) => updateDetail('waktuSaji', e.target.value)}
                  onBlur={() => markTouched('detail.waktuSaji')}
                />
                {shouldShowError('detail.waktuSaji') && errors.detail?.waktuSaji && (
                  <small className="field-error">{errors.detail.waktuSaji}</small>
                )}
              </label>

              <label className="field field-span-2">
                <span>Catatan Dapur</span>
                <textarea
                  rows={2}
                  name="detail.catatan"
                  placeholder="Opsional: keterangan sambal, tingkat kematangan, atau bahan alergen"
                  value={form.detail.catatan}
                  aria-invalid={
                    shouldShowError('detail.catatan') && Boolean(errors.detail?.catatan)
                  }
                  onChange={(e) => updateDetail('catatan', e.target.value)}
                  onBlur={() => markTouched('detail.catatan')}
                />
                {shouldShowError('detail.catatan') && errors.detail?.catatan && (
                  <small className="field-error">{errors.detail.catatan}</small>
                )}
              </label>
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-head">
              <div>
                <h2 className="form-section-title">Pilihan Tambahan</h2>
                <p className="form-section-hint">
                  Tambahkan pelengkap atau racikan ekstra untuk hidangan ini (opsional).
                </p>
              </div>
              <button
                type="button"
                className="btn btn-ink btn-sm"
                onClick={addVariationRow}
              >
                + Tambah Pilihan
              </button>
            </div>

            {form.variasi.length === 0 ? (
              <p className="variation-text">
                Belum ada pilihan tambahan. Klik <strong>+ Tambah Pilihan</strong> jika hidangan memiliki pelengkap ekstra.
              </p>
            ) : (
              <div className="variation-editor-list">
                {form.variasi.map((row, idx) => {
                  const rowErr = errors.variasi?.[idx] || {};
                  const showNamaErr =
                    shouldShowError(`variasi.${idx}.nama`) && Boolean(rowErr.nama);
                  const showHargaErr =
                    shouldShowError(`variasi.${idx}.hargaTambahan`) &&
                    Boolean(rowErr.hargaTambahan);

                  return (
                    <div key={idx} className="variation-editor-row">
                      <label className="field">
                        <span>Nama Pilihan *</span>
                        <input
                          type="text"
                          placeholder="Contoh: Telur ceplok"
                          value={row.nama}
                          aria-invalid={showNamaErr}
                          onChange={(e) => updateVariationRow(idx, 'nama', e.target.value)}
                          onBlur={() => markTouched(`variasi.${idx}.nama`)}
                        />
                        {showNamaErr && <small className="field-error">{rowErr.nama}</small>}
                      </label>

                      <label className="field">
                        <span>Harga Tambahan (Rp)</span>
                        <input
                          type="number"
                          min="0"
                          step="500"
                          placeholder="0"
                          value={row.hargaTambahan}
                          aria-invalid={showHargaErr}
                          onChange={(e) =>
                            updateVariationRow(idx, 'hargaTambahan', e.target.value)
                          }
                          onBlur={() => markTouched(`variasi.${idx}.hargaTambahan`)}
                        />
                        {showHargaErr && (
                          <small className="field-error">{rowErr.hargaTambahan}</small>
                        )}
                      </label>

                      <button
                        type="button"
                        className="tray-del-btn variation-remove-btn"
                        onClick={() => removeVariationRow(idx)}
                      >
                        Hapus
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="form-submit-row">
            <button type="submit" className="btn btn-accent" disabled={submitting}>
              {submitting
                ? 'Menyimpan…'
                : isEdit
                ? 'Simpan Perubahan'
                : 'Simpan Menu Baru'}
            </button>
            {!isEdit && (
              <button type="button" className="btn btn-surface" onClick={handleReset}>
                Kosongkan Form
              </button>
            )}
          </div>
        </form>

        <aside className="form-sidebar">
          <section className="panel-surface">
            <h2>Pratinjau Kartu Hidangan</h2>
            <div className="preview-card-box">
              <div className="tag-row">
                <CategoryBadge kategori={selectedCategory?.nama || 'Belum dipilih'} />
                <AvailabilityBadge tersedia={form.tersedia} />
                <SpicyBadge pedas={form.pedas} />
              </div>
              <div className="dish-card-head">
                <strong className="dish-card-title">
                  {form.nama.trim() || 'Nama Hidangan Baru'}
                </strong>
                <strong className="dish-card-price tabular">
                  {formatRupiah(Number(form.harga) || 0)}
                </strong>
              </div>
              <p className="variation-text">
                {form.detail.porsi || '1 porsi'}
                {form.detail.waktuSaji ? ` · ±${form.detail.waktuSaji} menit` : ''}
              </p>
              {form.detail.catatan.trim() && (
                <p className="variation-text">{form.detail.catatan.trim()}</p>
              )}
              {form.variasi.length > 0 && (
                <div className="dish-card-vars">
                  {form.variasi.map((v, idx) => (
                    <span key={idx} className="mini-var">
                      {v.nama.trim() || `Variasi ${idx + 1}`}{' '}
                      {Number(v.hargaTambahan) > 0
                        ? `+${formatRupiah(Number(v.hargaTambahan))}`
                        : '(Gratis)'}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="panel-dark">
            <h2>Ringkasan Pengisian</h2>
            <p className="panel-note-dark">
              Pastikan nama, kategori, dan harga hidangan sudah sesuai sebelum disimpan.
            </p>
            <dl className="summary-dl">
              <div>
                <dt>Kategori Dipilih</dt>
                <dd>{selectedCategory?.nama || 'Belum dipilih'}</dd>
              </div>
              <div>
                <dt>Harga Dasar</dt>
                <dd className="tabular">{formatRupiah(Number(form.harga) || 0)}</dd>
              </div>
              <div>
                <dt>Pilihan Tambahan</dt>
                <dd>{form.variasi.length > 0 ? `${form.variasi.length} pilihan` : 'Tanpa tambahan'}</dd>
              </div>
              <div>
                <dt>Takaran &amp; Waktu Saji</dt>
                <dd>
                  {form.detail.porsi || '-'}
                  {form.detail.waktuSaji ? ` · ±${form.detail.waktuSaji} menit` : ''}
                </dd>
              </div>
              <div>
                <dt>Status Ketersediaan</dt>
                <dd>{form.tersedia ? 'Tersedia di dapur' : 'Sedang habis'}</dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}
