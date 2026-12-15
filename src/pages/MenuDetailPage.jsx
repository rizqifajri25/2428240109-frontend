import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useApi } from '@/hooks/useApi';
import { useTray } from '@/context/TrayContext';
import { useAuth } from '@/context/AuthContext';
import { deleteMenuItem, formatRupiah } from '@/services/api';
import ErrorBox from '@/components/ErrorBox';
import { AvailabilityBadge, CategoryBadge, SpicyBadge } from '@/components/MenuBadge';

export default function MenuDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: item, loading, error, refetch } = useApi(`/menu-items/${id}`);
  const allMenusApi = useApi('/menu-items?limit=50&sort=id');
  const { addToTray, setDrawerOpen } = useTray();
  const { isAuthenticated, isAdmin } = useAuth();

  const [chosenVars, setChosenVars] = useState([]);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  function toggleVar(nama) {
    setAdded(false);
    setChosenVars((prev) =>
      prev.includes(nama) ? prev.filter((itemNama) => itemNama !== nama) : [...prev, nama]
    );
  }

  const relatedItems = useMemo(() => {
    const all = allMenusApi.data?.data ?? [];
    if (!item) return [];
    const cat = item.kategoriId?.nama || item.kategori;
    return all
      .filter((x) => x.id !== item.id && (x.kategoriId?.nama || x.kategori) === cat)
      .slice(0, 4);
  }, [allMenusApi.data, item]);

  const tanggalDibuat = item?.createdAt
    ? new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'long',
        timeStyle: 'short',
      }).format(new Date(item.createdAt))
    : '-';

  const tambahanHarga = (item?.variasi || [])
    .filter((v) => chosenVars.includes(v.nama))
    .reduce((sum, v) => sum + (v.hargaTambahan || 0), 0);

  const unitPrice = (item?.harga || 0) + tambahanHarga;
  const totalPrice = unitPrice * qty;

  function handleAddToTray() {
    if (!item || !item.tersedia) return;
    addToTray(item, chosenVars, qty);
    setAdded(true);
  }

  async function handleDelete() {
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteMenuItem(id);
      navigate('/kelola', { replace: true });
    } catch (err) {
      setDeleteError(err.message || 'Gagal menghapus hidangan.');
      setDeleting(false);
    }
  }

  return (
    <div className="subpage-wrap">
      <div className="subpage-header">
        <div>
          <Link to="/menu" className="inline-link">
            ← Kembali ke Daftar Menu
          </Link>
          <h1 className="subpage-title">
            {item ? item.nama : `Detail Hidangan ${id}`}
          </h1>
        </div>
        <div className="subpage-head-right">
          {isAuthenticated && item && (
            <Link to={`/menu/${item.id}/edit`} className="btn btn-ink btn-sm">
              Edit Menu
            </Link>
          )}
          {isAdmin && item && (
            confirmDelete ? (
              <>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  disabled={deleting}
                  onClick={handleDelete}
                >
                  {deleting ? 'Menghapus…' : 'Ya, Hapus Permanen'}
                </button>
                <button
                  type="button"
                  className="btn btn-surface btn-sm"
                  onClick={() => setConfirmDelete(false)}
                >
                  Batal
                </button>
              </>
            ) : (
              <button
                type="button"
                className="btn btn-danger-soft btn-sm"
                onClick={() => setConfirmDelete(true)}
              >
                Hapus (Admin)
              </button>
            )
          )}
          <p className="subpage-lead">
            <code>GET /menu-items/{id}</code>
          </p>
        </div>
      </div>

      {deleteError && (
        <div className="form-banner form-banner-error" role="alert">
          <strong>Gagal menghapus</strong>
          <p>{deleteError}</p>
        </div>
      )}

      <ErrorBox error={error} onRetry={refetch} />

      {loading ? (
        <div className="state-box">Memuat rincian hidangan…</div>
      ) : !item ? null : (
        <>
          <section className="detail-banner">
            <div className="detail-banner-main">
              <div className="tag-row">
                <CategoryBadge kategori={item.kategori} kategoriId={item.kategoriId} />
                <AvailabilityBadge tersedia={item.tersedia} />
                <SpicyBadge pedas={item.pedas} />
              </div>

              <div>
                <p className="detail-big-price tabular">{formatRupiah(totalPrice)}</p>
                <p className="detail-sub">
                  Harga dasar {formatRupiah(item.harga)}
                  {tambahanHarga > 0 ? ` + variasi ${formatRupiah(tambahanHarga)}` : ''}
                  {qty > 1 ? ` × ${qty} porsi` : ''} · Dibuat {tanggalDibuat}
                </p>
              </div>

              <div className="detail-order-bar">
                <div className="qty-stepper-light" aria-label="Jumlah porsi">
                  <button
                    type="button"
                    className="qty-btn"
                    aria-label="Kurangi porsi"
                    onClick={() => {
                      setAdded(false);
                      setQty((q) => Math.max(1, q - 1));
                    }}
                  >
                    -
                  </button>
                  <span className="qty-val tabular">{qty} porsi</span>
                  <button
                    type="button"
                    className="qty-btn"
                    aria-label="Tambah porsi"
                    onClick={() => {
                      setAdded(false);
                      setQty((q) => q + 1);
                    }}
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  className="btn btn-accent"
                  disabled={!item.tersedia}
                  onClick={handleAddToTray}
                >
                  {!item.tersedia
                    ? 'Stok Sedang Habis'
                    : added
                    ? 'Ditambahkan ke Meja'
                    : 'Tambah ke Simulasi Meja'}
                </button>

                {added && (
                  <button
                    type="button"
                    className="btn btn-ink"
                    onClick={() => setDrawerOpen(true)}
                  >
                    Buka Panel Meja →
                  </button>
                )}
              </div>
            </div>

            <div className="detail-banner-photo">
              <img
                src={
                  item.id === 6
                    ? '/images/intro-rendang.jpg'
                    : item.kategori === 'Minuman'
                    ? '/images/rail-kopi.jpg'
                    : '/images/plate-nasgor.jpg'
                }
                alt={`Ilustrasi kategori ${item.kategori} untuk ${item.nama}`}
                width="600"
                height="600"
                className="media-cover"
              />
            </div>
          </section>

          <div className="detail-two-col">
            <section className="panel-surface">
              <h2>Referensi Kategori</h2>
              <p className="panel-note">
                Relasi <code>kategoriId</code> ke koleksi <code>menuCategories</code> menggunakan <code>populate()</code>.
              </p>
              <dl className="detail-dl">
                <div>
                  <dt>Nama Kategori</dt>
                  <dd>{item.kategoriId?.nama || item.kategori}</dd>
                </div>
                <div>
                  <dt>Kode Kategori</dt>
                  <dd>{item.kategoriId?.kode || '-'}</dd>
                </div>
                <div>
                  <dt>ObjectId</dt>
                  <dd><code>{item.kategoriId?._id || '-'}</code></dd>
                </div>
              </dl>
              <Link
                to={`/menu?kategori=${encodeURIComponent(item.kategoriId?.nama || item.kategori)}`}
                className="btn btn-ink"
              >
                Lihat semua {item.kategoriId?.nama || item.kategori}
              </Link>
            </section>

            <section className="panel-dark">
              <h2>Variasi Embedded</h2>
              <p className="panel-note-dark">
                Sub-dokumen <code>variasi</code> tersimpan langsung di dokumen menu. Klik variasi untuk menghitung total harga.
              </p>

              {item.variasi?.length > 0 ? (
                <div className="racik-options">
                  {item.variasi.map((variasi) => {
                    const active = chosenVars.includes(variasi.nama);
                    return (
                      <button
                        key={variasi.nama}
                        type="button"
                        aria-pressed={active}
                        className={active ? 'racik-btn racik-btn-on' : 'racik-btn'}
                        onClick={() => toggleVar(variasi.nama)}
                      >
                        <span>{variasi.nama}</span>
                        <span className="tabular">
                          {variasi.hargaTambahan > 0
                            ? `+${formatRupiah(variasi.hargaTambahan)}`
                            : 'Gratis'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="panel-note-dark">
                  Hidangan ini disajikan dengan resep standar tanpa variasi tambahan.
                </p>
              )}
            </section>
          </div>

          {relatedItems.length > 0 && (
            <section className="related-section" aria-labelledby="related-heading">
              <div className="related-head">
                <h2 id="related-heading">Hidangan lain di {item.kategoriId?.nama || item.kategori}</h2>
                <Link
                  to={`/menu?kategori=${encodeURIComponent(item.kategoriId?.nama || item.kategori)}`}
                  className="inline-link"
                >
                  Lihat seluruhnya →
                </Link>
              </div>
              <div className="related-grid">
                {relatedItems.map((rel) => (
                  <Link
                    key={rel.id}
                    to={`/menu/${rel.id}`}
                    className="related-card"
                    onClick={() => {
                      setChosenVars([]);
                      setQty(1);
                      setAdded(false);
                    }}
                  >
                    <span className="related-name">{rel.nama}</span>
                    <span className="related-meta">
                      {rel.tersedia ? (rel.pedas ? 'Tersedia, Pedas' : 'Tersedia') : 'Habis'}
                    </span>
                    <strong className="related-price tabular">{formatRupiah(rel.harga)}</strong>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
