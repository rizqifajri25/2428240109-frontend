import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useApi } from '@/hooks/useApi';
import { useAuth } from '@/context/AuthContext';
import {
  createCategory,
  deleteCategory,
  formatRupiah,
  updateCategory,
} from '@/services/api';
import { hasErrors, validateCategoryForm } from '@/utils/validators';
import ErrorBox from '@/components/ErrorBox';

const CATEGORY_PHOTOS = {
  MAKANAN: '/images/intro-rendang.jpg',
  MINUMAN: '/images/rail-kopi.jpg',
};

const EMPTY_CATEGORY_FORM = { nama: '', kode: '' };

function previewKode(nama, kode) {
  const raw = (kode || '').trim() || (nama || '').trim();
  if (!raw) return '-';
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || '-';
}

export default function CategoryPage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const categoriesApi = useApi('/menu-items/categories');
  const menusApi = useApi('/menu-items?limit=50&sort=id');

  const categories = Array.isArray(categoriesApi.data) ? categoriesApi.data : [];
  const items = menusApi.data?.data ?? [];

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [form, setForm] = useState(EMPTY_CATEGORY_FORM);
  const [touched, setTouched] = useState({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const errors = useMemo(() => validateCategoryForm(form), [form]);

  function getCategoryItems(categoryId, categoryName) {
    return items.filter(
      (item) =>
        item.kategoriId?._id === categoryId ||
        item.kategori?.toLowerCase() === categoryName.toLowerCase()
    );
  }

  function openCreateForm() {
    setEditingCategory(null);
    setForm(EMPTY_CATEGORY_FORM);
    setTouched({});
    setSubmittedOnce(false);
    setNotice(null);
    setEditorOpen(true);
  }

  function openEditForm(category) {
    setEditingCategory(category);
    setForm({ nama: category.nama || '', kode: category.kode || '' });
    setTouched({});
    setSubmittedOnce(false);
    setNotice(null);
    setEditorOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function closeEditor() {
    setEditorOpen(false);
    setEditingCategory(null);
    setForm(EMPTY_CATEGORY_FORM);
    setTouched({});
    setSubmittedOnce(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmittedOnce(true);
    setNotice(null);

    const validationErrors = validateCategoryForm(form);
    if (hasErrors(validationErrors)) return;

    setSaving(true);
    try {
      const payload = { nama: form.nama.trim() };
      if (form.kode.trim()) {
        payload.kode = form.kode.trim();
      }

      if (editingCategory) {
        const res = await updateCategory(editingCategory._id, payload);
        const updatedName = res?.data?.nama || payload.nama;
        setNotice({
          type: 'success',
          text: `Kategori "${updatedName}" berhasil diperbarui.`,
        });
      } else {
        const res = await createCategory(payload);
        const createdName = res?.data?.nama || payload.nama;
        setNotice({
          type: 'success',
          text: `Kategori baru "${createdName}" berhasil ditambahkan.`,
        });
      }

      closeEditor();
      categoriesApi.refetch();
      menusApi.refetch();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err.message || 'Gagal menyimpan kategori. Silakan coba lagi.',
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete(category) {
    setDeletingId(category._id);
    setNotice(null);
    try {
      await deleteCategory(category._id);
      setConfirmDeleteId(null);
      if (editingCategory?._id === category._id) {
        closeEditor();
      }
      setNotice({
        type: 'success',
        text: `Kategori "${category.nama}" berhasil dihapus.`,
      });
      categoriesApi.refetch();
      menusApi.refetch();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err.message || 'Gagal menghapus kategori.',
      });
    } finally {
      setDeletingId(null);
    }
  }

  const showNamaError = (submittedOnce || touched.nama) && Boolean(errors.nama);
  const showKodeError = (submittedOnce || touched.kode) && Boolean(errors.kode);

  return (
    <div className="subpage-wrap">
      <header className="subpage-header">
        <div>
          <h1 className="subpage-title">Kategori Menu</h1>
          <p className="subpage-lead">
            Jelajahi kelompok hidangan atau kelola daftar kategori Warung Nusantara.
          </p>
        </div>
        <div className="subpage-head-right">
          {isAuthenticated ? (
            <button
              type="button"
              className={editorOpen && !editingCategory ? 'btn btn-surface btn-sm' : 'btn btn-accent btn-sm'}
              onClick={() => (editorOpen && !editingCategory ? closeEditor() : openCreateForm())}
            >
              {editorOpen && !editingCategory ? 'Tutup Form' : '+ Tambah Kategori'}
            </button>
          ) : (
            <Link to="/login" className="btn btn-surface btn-sm">
              Masuk untuk Kelola Kategori
            </Link>
          )}
          <div className="subpage-count">
            <span>{categoriesApi.loading ? 'Memuat…' : `${categories.length} kategori`}</span>
          </div>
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
          <strong>{notice.type === 'error' ? 'Tidak dapat diproses' : 'Berhasil'}</strong>
          <p>{notice.text}</p>
        </div>
      )}

      {isAuthenticated && editorOpen && (
        <section className="category-editor-panel" aria-label="Form kelola kategori">
          <div className="form-section-head">
            <div>
              <h2 className="form-section-title">
                {editingCategory ? `Ubah Kategori "${editingCategory.nama}"` : 'Tambah Kategori Baru'}
              </h2>
              <p className="form-section-hint">
                {editingCategory
                  ? 'Perubahan nama kategori akan otomatis diperbarui pada seluruh hidangan di dalamnya.'
                  : 'Tambahkan kelompok menu baru seperti Cemilan, Hidangan Penutup, atau Paket Keluarga.'}
              </p>
            </div>
            <button type="button" className="btn btn-surface btn-sm" onClick={closeEditor}>
              Batal
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="category-editor-form">
            <div className="form-grid-2">
              <label className="field">
                <span>Nama Kategori *</span>
                <input
                  type="text"
                  name="nama"
                  placeholder="Contoh: Cemilan, Hidangan Penutup"
                  value={form.nama}
                  aria-invalid={showNamaError}
                  onChange={(e) => setForm((prev) => ({ ...prev, nama: e.target.value }))}
                  onBlur={() => setTouched((prev) => ({ ...prev, nama: true }))}
                />
                {showNamaError && <small className="field-error">{errors.nama}</small>}
              </label>

              <label className="field">
                <span>Kode Singkat (Opsional)</span>
                <input
                  type="text"
                  name="kode"
                  placeholder={`Otomatis: ${previewKode(form.nama, '')}`}
                  value={form.kode}
                  aria-invalid={showKodeError}
                  onChange={(e) => setForm((prev) => ({ ...prev, kode: e.target.value }))}
                  onBlur={() => setTouched((prev) => ({ ...prev, kode: true }))}
                />
                {showKodeError ? (
                  <small className="field-error">{errors.kode}</small>
                ) : (
                  <small className="variation-text">
                    Label singkat kategori: <strong>{previewKode(form.nama, form.kode)}</strong>
                  </small>
                )}
              </label>
            </div>

            <div className="form-submit-row">
              <button type="submit" className="btn btn-accent" disabled={saving}>
                {saving
                  ? 'Menyimpan…'
                  : editingCategory
                  ? 'Simpan Perubahan'
                  : 'Simpan Kategori'}
              </button>
              <button type="button" className="btn btn-surface" onClick={closeEditor}>
                Batal
              </button>
            </div>
          </form>
        </section>
      )}

      <ErrorBox
        error={categoriesApi.error || menusApi.error}
        onRetry={() => {
          categoriesApi.refetch();
          menusApi.refetch();
        }}
      />

      {categoriesApi.loading ? (
        <div className="state-box">Memuat daftar kategori…</div>
      ) : categories.length === 0 ? (
        <div className="state-box">Belum ada kategori menu saat ini.</div>
      ) : (
        <div className="category-split-grid">
          {categories.map((category) => {
            const catItems = getCategoryItems(category._id, category.nama);
            const availCount = catItems.filter((i) => i.tersedia).length;
            const varCount = catItems.filter((i) => i.variasi?.length > 0).length;
            const prices = catItems.map((i) => i.harga);
            const minP = prices.length ? Math.min(...prices) : 0;
            const maxP = prices.length ? Math.max(...prices) : 0;
            const isConfirming = confirmDeleteId === category._id;
            const isDeleting = deletingId === category._id;

            return (
              <article key={category._id} className="category-block">
                <div className="category-photo">
                  <img
                    src={CATEGORY_PHOTOS[category.kode] || '/images/hero-table.jpg'}
                    alt={`Kategori ${category.nama}`}
                    width="900"
                    height="600"
                    className="media-cover"
                  />
                </div>
                <div className="category-body">
                  <div className="category-meta-row">
                    <strong>{category.kode}</strong>
                    <span className="tabular">
                      {menusApi.loading ? '…' : `${catItems.length} hidangan`}
                    </span>
                  </div>
                  <h2>{category.nama}</h2>

                  {!menusApi.loading && catItems.length > 0 ? (
                    <>
                      <div className="cat-stat-row">
                        <div className="cat-stat">
                          <span>Siap Saji</span>
                          <strong className="tabular">{availCount} / {catItems.length}</strong>
                        </div>
                        <div className="cat-stat">
                          <span>Ada Tambahan</span>
                          <strong className="tabular">{varCount} menu</strong>
                        </div>
                        <div className="cat-stat">
                          <span>Rentang Harga</span>
                          <strong className="tabular">
                            {formatRupiah(minP)} - {formatRupiah(maxP)}
                          </strong>
                        </div>
                      </div>

                      <div className="cat-preview-list">
                        {catItems.slice(0, 4).map((dish) => (
                          <Link
                            key={dish.id}
                            to={`/menu/${dish.id}`}
                            className="cat-preview-row"
                          >
                            <span>{dish.nama}</span>
                            <strong className="tabular">{formatRupiah(dish.harga)}</strong>
                          </Link>
                        ))}
                      </div>
                    </>
                  ) : (
                    !menusApi.loading && (
                      <p className="variation-text">
                        Belum ada hidangan pada kategori ini. Tambahkan menu baru untuk mengisi kategori ini.
                      </p>
                    )
                  )}

                  <div className="category-card-actions">
                    <Link
                      to={`/menu?kategori=${encodeURIComponent(category.nama)}`}
                      className="btn btn-accent btn-sm"
                    >
                      Buka Menu {category.nama} →
                    </Link>

                    {isAuthenticated && (
                      <div className="category-manage-btns">
                        <button
                          type="button"
                          className="btn btn-ink btn-sm"
                          onClick={() => openEditForm(category)}
                        >
                          Ubah
                        </button>
                        {isAdmin && (
                          isConfirming ? (
                            <>
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                disabled={isDeleting}
                                onClick={() => handleConfirmDelete(category)}
                              >
                                {isDeleting ? 'Menghapus…' : 'Ya, Hapus'}
                              </button>
                              <button
                                type="button"
                                className="btn btn-surface btn-sm"
                                onClick={() => setConfirmDeleteId(null)}
                              >
                                Batal
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-danger-soft btn-sm"
                              onClick={() => setConfirmDeleteId(category._id)}
                            >
                              Hapus
                            </button>
                          )
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
