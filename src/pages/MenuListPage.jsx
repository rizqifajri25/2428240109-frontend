import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useApi } from '@/hooks/useApi';
import { useReveal } from '@/hooks/useReveal';
import { useAuth } from '@/context/AuthContext';
import { useTray } from '@/context/TrayContext';
import { buildQuery, formatRupiah } from '@/services/api';
import ErrorBox from '@/components/ErrorBox';
import Pagination from '@/components/Pagination';
import { AvailabilityBadge, CategoryBadge, SpicyBadge } from '@/components/MenuBadge';

const DISH_PHOTOS = {
  1: '/images/plate-nasgor.jpg',
  6: '/images/intro-rendang.jpg',
  15: '/images/rail-kopi.jpg',
  13: '/images/rail-kopi.jpg',
};

function getDishPhoto(item) {
  if (DISH_PHOTOS[item.id]) return DISH_PHOTOS[item.id];
  const cat = item.kategoriId?.nama || item.kategori;
  if (cat === 'Minuman') return '/images/rail-kopi.jpg';
  return item.id % 2 === 0 ? '/images/intro-rendang.jpg' : '/images/hero-table.jpg';
}

export default function MenuListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();
  const { addToTray, setDrawerOpen } = useTray();

  const [searchInput, setSearchInput] = useState(searchParams.get('q') || '');
  const [debouncedQ, setDebouncedQ] = useState(searchParams.get('q') || '');
  const [kategori, setKategori] = useState(searchParams.get('kategori') || '');
  const [tersedia, setTersedia] = useState(searchParams.get('tersedia') || '');
  const [pedas, setPedas] = useState(searchParams.get('pedas') || '');
  const [minHarga, setMinHarga] = useState(searchParams.get('minHarga') || '');
  const [maxHarga, setMaxHarga] = useState(searchParams.get('maxHarga') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'id');
  const [limit, setLimit] = useState(Number(searchParams.get('limit')) || 10);
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const [viewMode, setViewMode] = useState('cards');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [cardVars, setCardVars] = useState({});
  const [addedId, setAddedId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQ(searchInput.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const next = {};
    if (debouncedQ) next.q = debouncedQ;
    if (kategori) next.kategori = kategori;
    if (tersedia) next.tersedia = tersedia;
    if (pedas) next.pedas = pedas;
    if (minHarga) next.minHarga = minHarga;
    if (maxHarga) next.maxHarga = maxHarga;
    if (sort && sort !== 'id') next.sort = sort;
    if (limit !== 10) next.limit = String(limit);
    if (page > 1) next.page = String(page);
    setSearchParams(next, { replace: true });
  }, [debouncedQ, kategori, tersedia, pedas, minHarga, maxHarga, sort, limit, page, setSearchParams]);

  const queryString = buildQuery({
    q: debouncedQ,
    kategori,
    tersedia,
    pedas,
    minHarga,
    maxHarga,
    sort,
    page,
    limit,
  });

  const menusApi = useApi(`/menu-items${queryString}`);
  const categoriesApi = useApi('/menu-items/categories');

  const items = menusApi.data?.data ?? [];
  const total = menusApi.data?.total ?? 0;
  const totalPages = menusApi.data?.totalPages ?? 0;
  const categories = Array.isArray(categoriesApi.data) ? categoriesApi.data : [];

  useReveal(`${queryString}-${items.length}-${viewMode}`);

  function handleReset() {
    setSearchInput('');
    setDebouncedQ('');
    setKategori('');
    setTersedia('');
    setPedas('');
    setMinHarga('');
    setMaxHarga('');
    setSort('id');
    setLimit(10);
    setPage(1);
  }

  function toggleCardVar(dishId, varName) {
    setCardVars((prev) => {
      const current = prev[dishId] || [];
      const exists = current.includes(varName);
      return {
        ...prev,
        [dishId]: exists
          ? current.filter((n) => n !== varName)
          : [...current, varName],
      };
    });
  }

  function handleQuickAdd(item) {
    const picked = cardVars[item.id] || [];
    addToTray(item, picked, 1);
    setAddedId(item.id);
    window.setTimeout(() => {
      setAddedId((cur) => (cur === item.id ? null : cur));
    }, 1600);
  }

  const hasActiveFilter = Boolean(
    debouncedQ || kategori || tersedia || pedas || minHarga || maxHarga || sort !== 'id'
  );

  return (
    <div className="subpage-wrap">
      <header className="subpage-header">
        <div>
          <h1 className="subpage-title">Daftar Menu</h1>
          <p className="subpage-lead">
            Temukan hidangan favorit berdasarkan kategori, tingkat pedas, ketersediaan, atau kisaran harga.
          </p>
        </div>
        <div className="subpage-head-right">
          {isAuthenticated && (
            <Link to="/kelola" className="btn btn-ink btn-sm">
              Kelola Menu
            </Link>
          )}
          <Link to="/menu/tambah" className="btn btn-accent btn-sm">
            + Tambah Menu
          </Link>
          <div className="view-switch" role="group" aria-label="Pilih mode tampilan">
            <button
              type="button"
              className={viewMode === 'cards' ? 'view-btn view-btn-active' : 'view-btn'}
              onClick={() => setViewMode('cards')}
            >
              Kartu
            </button>
            <button
              type="button"
              className={viewMode === 'table' ? 'view-btn view-btn-active' : 'view-btn'}
              onClick={() => setViewMode('table')}
            >
              Tabel
            </button>
          </div>
          <div className="subpage-count">
            <span>{menusApi.loading ? 'Memuat…' : `${total} hidangan`}</span>
          </div>
        </div>
      </header>

      {/* Quick Interactive Filter Strip */}
      <section className="quick-bar" aria-label="Filter cepat dan pencarian">
        <div className="quick-chips">
          <button
            type="button"
            className={!kategori ? 'chip-btn chip-btn-active' : 'chip-btn'}
            onClick={() => {
              setKategori('');
              setPage(1);
            }}
          >
            Semua
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              className={kategori === cat.nama ? 'chip-btn chip-btn-active' : 'chip-btn'}
              onClick={() => {
                setKategori(cat.nama);
                setPage(1);
              }}
            >
              {cat.nama}
            </button>
          ))}
          <button
            type="button"
            className={pedas === 'true' ? 'chip-btn chip-btn-accent' : 'chip-btn'}
            onClick={() => {
              setPedas((prev) => (prev === 'true' ? '' : 'true'));
              setPage(1);
            }}
          >
            Hanya Pedas
          </button>
          <button
            type="button"
            className={tersedia === 'true' ? 'chip-btn chip-btn-accent' : 'chip-btn'}
            onClick={() => {
              setTersedia((prev) => (prev === 'true' ? '' : 'true'));
              setPage(1);
            }}
          >
            Siap Saji
          </button>
        </div>

        <div className="quick-right">
          <button
            type="button"
            className="btn btn-surface btn-sm"
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen((o) => !o)}
          >
            {filtersOpen ? 'Tutup Filter Lanjutan' : 'Filter Lanjutan & Harga'}
          </button>
          {hasActiveFilter && (
            <button type="button" className="btn btn-ink btn-sm" onClick={handleReset}>
              Reset
            </button>
          )}
        </div>
      </section>

      {/* Full API Filter Panel */}
      <section
        className={filtersOpen ? 'filter-panel' : 'filter-panel filter-panel-compact'}
        aria-label="Filter dan pengurutan menu"
      >
        <div className="filter-grid">
          <label className="field">
            <span>Cari Nama Menu</span>
            <input
              type="search"
              placeholder="Contoh: ayam, kopi, teh…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </label>

          <label className="field">
            <span>Kategori</span>
            <select
              value={kategori}
              onChange={(e) => {
                setKategori(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Semua Kategori</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat.nama}>
                  {cat.nama}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Urutkan</span>
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
            >
              <option value="id">Urutan Awal</option>
              <option value="-id">Terbaru</option>
              <option value="nama">Nama (A-Z)</option>
              <option value="-nama">Nama (Z-A)</option>
              <option value="harga">Harga (Termurah)</option>
              <option value="-harga">Harga (Termahal)</option>
              <option value="kategori">Kategori (A-Z)</option>
            </select>
          </label>

          <label className="field">
            <span>Jumlah per Halaman</span>
            <select
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
            >
              <option value={6}>6 item</option>
              <option value={10}>10 item</option>
              <option value={20}>20 item</option>
            </select>
          </label>

          {filtersOpen && (
            <>
              <label className="field">
                <span>Ketersediaan</span>
                <select
                  value={tersedia}
                  onChange={(e) => {
                    setTersedia(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">Semua Status</option>
                  <option value="true">Tersedia</option>
                  <option value="false">Habis</option>
                </select>
              </label>

              <label className="field">
                <span>Tingkat Pedas</span>
                <select
                  value={pedas}
                  onChange={(e) => {
                    setPedas(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">Semua</option>
                  <option value="true">Pedas</option>
                  <option value="false">Tidak Pedas</option>
                </select>
              </label>

              <label className="field">
                <span>Harga Minimum (Rp)</span>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  placeholder="0"
                  value={minHarga}
                  onChange={(e) => {
                    setMinHarga(e.target.value);
                    setPage(1);
                  }}
                />
              </label>

              <label className="field">
                <span>Harga Maksimum (Rp)</span>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  placeholder="50000"
                  value={maxHarga}
                  onChange={(e) => {
                    setMaxHarga(e.target.value);
                    setPage(1);
                  }}
                />
              </label>
            </>
          )}
        </div>
      </section>

      <ErrorBox error={menusApi.error} onRetry={menusApi.refetch} />

      <section className="catalog-surface">
        {menusApi.loading ? (
          <div className="state-box">Memuat daftar hidangan…</div>
        ) : items.length === 0 ? (
          <div className="state-box">
            <p>Tidak ada hidangan yang cocok dengan filter saat ini.</p>
            {hasActiveFilter && (
              <button type="button" className="btn btn-accent btn-sm" onClick={handleReset}>
                Tampilkan Semua Menu
              </button>
            )}
          </div>
        ) : viewMode === 'cards' ? (
          <div className="menu-card-grid">
            {items.map((item) => {
              const picked = cardVars[item.id] || [];
              const extra = (item.variasi || [])
                .filter((v) => picked.includes(v.nama))
                .reduce((sum, v) => sum + (v.hargaTambahan || 0), 0);
              const displayPrice = item.harga + extra;
              const isAdded = addedId === item.id;

              return (
                <article
                  key={item.id}
                  className={item.tersedia ? 'dish-card' : 'dish-card dish-card-out'}
                >
                  <Link to={`/menu/${item.id}`} className="dish-card-media">
                    <img
                      src={getDishPhoto(item)}
                      alt={item.nama}
                      width="640"
                      height="420"
                      loading="lazy"
                      className="media-cover"
                    />
                    <span className="dish-card-id tabular">#{item.id}</span>
                  </Link>

                  <div className="dish-card-body">
                    <div className="tag-row">
                      <CategoryBadge kategori={item.kategori} kategoriId={item.kategoriId} />
                      <AvailabilityBadge tersedia={item.tersedia} />
                      <SpicyBadge pedas={item.pedas} />
                    </div>

                    <div className="dish-card-head">
                      <Link to={`/menu/${item.id}`} className="dish-card-title">
                        {item.nama}
                      </Link>
                      <strong className="dish-card-price tabular">
                        {formatRupiah(displayPrice)}
                      </strong>
                    </div>

                    {item.variasi?.length > 0 ? (
                      <div className="dish-card-vars" role="group" aria-label={`Variasi ${item.nama}`}>
                        {item.variasi.map((v) => {
                          const on = picked.includes(v.nama);
                          return (
                            <button
                              key={v.nama}
                              type="button"
                              aria-pressed={on}
                              className={on ? 'mini-var mini-var-on' : 'mini-var'}
                              onClick={() => toggleCardVar(item.id, v.nama)}
                            >
                              {v.nama}
                              {v.hargaTambahan > 0 ? ` +${formatRupiah(v.hargaTambahan)}` : ''}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="variation-text">Resep standar tanpa variasi tambahan</p>
                    )}

                    <div className="dish-card-actions">
                      <button
                        type="button"
                        className={isAdded ? 'btn btn-accent btn-sm' : 'btn btn-ink btn-sm'}
                        disabled={!item.tersedia}
                        onClick={() => handleQuickAdd(item)}
                      >
                        {!item.tersedia ? 'Habis' : isAdded ? 'Masuk Meja' : '+ Simulasi Meja'}
                      </button>
                      {isAdded ? (
                        <button
                          type="button"
                          className="btn btn-surface btn-sm"
                          onClick={() => setDrawerOpen(true)}
                        >
                          Lihat Meja
                        </button>
                      ) : isAuthenticated ? (
                        <Link to={`/menu/${item.id}/edit`} className="btn btn-surface btn-sm">
                          Ubah
                        </Link>
                      ) : (
                        <Link to={`/menu/${item.id}`} className="btn btn-surface btn-sm">
                          Detail
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="table-surface">
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>No.</th>
                    <th>Nama Hidangan &amp; Tambahan</th>
                    <th>Kategori</th>
                    <th>Harga</th>
                    <th>Status</th>
                    <th className="col-action">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td className="tabular">{item.id}</td>
                      <td>
                        <div className="menu-title-cell">
                          <Link to={`/menu/${item.id}`} className="menu-name-link">
                            {item.nama}
                          </Link>
                          {item.variasi?.length > 0 ? (
                            <span className="variation-text">
                              Variasi:{' '}
                              {item.variasi
                                .map((v) =>
                                  v.hargaTambahan > 0
                                    ? `${v.nama} (+${formatRupiah(v.hargaTambahan)})`
                                    : `${v.nama} (Gratis)`
                                )
                                .join(', ')}
                            </span>
                          ) : (
                            <span className="variation-text">Tanpa variasi tambahan</span>
                          )}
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
                          <button
                            type="button"
                            className="btn btn-accent btn-sm"
                            disabled={!item.tersedia}
                            onClick={() => handleQuickAdd(item)}
                          >
                            {addedId === item.id ? 'Ditambah' : '+ Meja'}
                          </button>
                          <Link to={`/menu/${item.id}`} className="btn btn-surface btn-sm">
                            Detail
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!menusApi.loading && !menusApi.error && (
          <Pagination
            page={page}
            totalPages={totalPages}
            total={total}
            limit={limit}
            onPageChange={(nextPage) => setPage(nextPage)}
          />
        )}
      </section>
    </div>
  );
}
