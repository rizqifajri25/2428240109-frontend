import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useApi } from '@/hooks/useApi';
import { useAuth } from '@/context/AuthContext';
import { deleteMenuItem, formatRupiah } from '@/services/api';
import ErrorBox from '@/components/ErrorBox';
import { AvailabilityBadge, CategoryBadge, SpicyBadge } from '@/components/MenuBadge';

export default function ManageMenuPage() {
  const navigate = useNavigate();
  const { user, token, isAdmin, logout } = useAuth();
  const menusApi = useApi('/menu-items?limit=50&sort=id');

  const [search, setSearch] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [actionNotice, setActionNotice] = useState(null);

  const items = useMemo(() => menusApi.data?.data ?? [], [menusApi.data]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.nama.toLowerCase().includes(q) ||
        (item.kategoriId?.nama || item.kategori || '').toLowerCase().includes(q)
    );
  }, [items, search]);

  const maskedToken = token
    ? `${token.slice(0, 18)}…${token.slice(-10)}`
    : '-';

  const expText = user?.berlakuSampai
    ? new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(user.berlakuSampai))
    : '-';

  async function handleConfirmDelete(item) {
    setDeletingId(item.id);
    setActionNotice(null);
    try {
      await deleteMenuItem(item.id);
      setConfirmDeleteId(null);
      setActionNotice({
        type: 'success',
        text: `Menu #${item.id} (${item.nama}) berhasil dihapus dari MongoDB.`,
      });
      menusApi.refetch();
    } catch (err) {
      setActionNotice({
        type: 'error',
        text: err.message || 'Gagal menghapus menu.',
      });
    } finally {
      setDeletingId(null);
    }
  }

  function handleLogout() {
    logout('Anda telah keluar dari sesi.');
    navigate('/login');
  }

  return (
    <div className="subpage-wrap">
      <header className="subpage-header">
        <div>
          <Link to="/menu" className="inline-link">
            ← Lihat Katalog Publik
          </Link>
          <h1 className="subpage-title">Kelola Menu (Wajib Login)</h1>
          <p className="subpage-lead">
            Tugas 4 · Halaman terproteksi JWT dengan CRUD lengkap (<code>POST</code>, <code>PUT</code>, dan <code>DELETE</code> khusus admin)
          </p>
        </div>
        <div className="subpage-head-right">
          <Link to="/menu/tambah" className="btn btn-accent btn-sm">
            + Tambah Menu
          </Link>
          <button type="button" className="btn btn-ink btn-sm" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      {/* Kartu Status Sesi JWT */}
      <section className="session-panel" aria-label="Status sesi JWT aktif">
        <div className="session-cell">
          <span>Akun Aktif</span>
          <strong>{user?.username || '-'}</strong>
        </div>
        <div className="session-cell">
          <span>Peran (Role)</span>
          <div>
            <span className={isAdmin ? 'role-badge role-badge-admin' : 'role-badge role-badge-user'}>
              {isAdmin ? 'ADMIN · CRUD Penuh' : 'USER · Tambah & Edit'}
            </span>
          </div>
        </div>
        <div className="session-cell">
          <span>Token Berlaku Sampai</span>
          <strong className="tabular">{expText}</strong>
        </div>
        <div className="session-cell">
          <span>Bearer Token Aktif</span>
          <code>{maskedToken}</code>
        </div>
      </section>

      {actionNotice && (
        <div
          className={
            actionNotice.type === 'error'
              ? 'form-banner form-banner-error'
              : 'form-banner form-banner-success'
          }
          role="status"
        >
          <strong>{actionNotice.type === 'error' ? 'Aksi ditolak' : 'Perubahan tersimpan'}</strong>
          <p>{actionNotice.text}</p>
        </div>
      )}

      <ErrorBox error={menusApi.error} onRetry={menusApi.refetch} />

      <section className="table-surface">
        <div className="manage-toolbar">
          <input
            type="search"
            className="lineup-search"
            placeholder="Cari nama menu atau kategori…"
            aria-label="Cari menu untuk dikelola"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <span className="lineup-count tabular">
            {menusApi.loading ? 'Memuat…' : `${filtered.length} dari ${items.length} hidangan`}
          </span>
        </div>

        {menusApi.loading ? (
          <div className="state-box">Memuat data menu dari MongoDB…</div>
        ) : filtered.length === 0 ? (
          <div className="state-box">Tidak ada hidangan yang cocok.</div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nama Hidangan &amp; Variasi</th>
                  <th>Kategori</th>
                  <th>Harga</th>
                  <th>Status</th>
                  <th className="col-action">Aksi CRUD</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => {
                  const isConfirming = confirmDeleteId === item.id;
                  const isDeleting = deletingId === item.id;
                  return (
                    <tr key={item.id}>
                      <td className="tabular">{item.id}</td>
                      <td>
                        <div className="menu-title-cell">
                          <Link to={`/menu/${item.id}`} className="menu-name-link">
                            {item.nama}
                          </Link>
                          <span className="variation-text">
                            {item.variasi?.length > 0
                              ? item.variasi.map((v) => v.nama).join(', ')
                              : 'Tanpa variasi tambahan'}
                          </span>
                        </div>
                      </td>
                      <td>
                        <CategoryBadge kategori={item.kategori} kategoriId={item.kategoriId} />
                      </td>
                      <td className="tabular price-strong">{formatRupiah(item.harga)}</td>
                      <td>
                        <div className="tag-row">
                          <AvailabilityBadge tersedia={item.tersedia} />
                          <SpicyBadge pedas={item.pedas} />
                        </div>
                      </td>
                      <td className="col-action">
                        <div className="table-action-row">
                          <Link to={`/menu/${item.id}/edit`} className="btn btn-surface btn-sm">
                            Edit
                          </Link>
                          {isAdmin ? (
                            isConfirming ? (
                              <>
                                <button
                                  type="button"
                                  className="btn btn-danger btn-sm"
                                  disabled={isDeleting}
                                  onClick={() => handleConfirmDelete(item)}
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
                                onClick={() => setConfirmDeleteId(item.id)}
                              >
                                Hapus
                              </button>
                            )
                          ) : (
                            <span className="admin-only-note">Khusus Admin</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
