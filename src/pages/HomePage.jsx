import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useApi } from '@/hooks/useApi';
import { useReveal } from '@/hooks/useReveal';
import { useTray } from '@/context/TrayContext';
import { API_BASE_URL, APP_INFO, formatRupiah } from '@/services/api';
import ErrorBox from '@/components/ErrorBox';

const PLATE_IMAGES = {
  1: '/images/plate-nasgor.jpg',
  15: '/images/rail-kopi.jpg',
  8: '/images/intro-rendang.jpg',
  13: '/images/about-bumbu.jpg',
};

const SPOTLIGHT_META = [
  {
    id: 6,
    fallbackName: 'Rendang Sapi',
    fallbackPrice: 32000,
    fallbackCat: 'Makanan',
    photo: '/images/intro-rendang.jpg',
    alt: 'Rendang Sapi dalam mangkuk keramik gelap bersama nasi putih dan sambal hijau',
    note: 'Potongan daging sapi berbumbu rempah pekat dan santan kental, disajikan hangat bersama sambal hijau segar.',
  },
  {
    id: 1,
    fallbackName: 'Nasi Goreng Kampung',
    fallbackPrice: 22000,
    fallbackCat: 'Makanan',
    photo: '/images/plate-nasgor.jpg',
    alt: 'Nasi Goreng Kampung dengan telur ceplok, teri renyah, emping, dan sambal merah',
    note: 'Nasi goreng teri pedas gurih dengan irisan cabai dan bawang goreng, tersedia tambahan variasi telur ceplok.',
  },
  {
    id: 3,
    fallbackName: 'Sate Ayam',
    fallbackPrice: 25000,
    fallbackCat: 'Makanan',
    photo: '/images/hero-table.jpg',
    alt: 'Sate Ayam bakar dengan bumbu kacang, jeruk limau, dan nasi goreng di meja kayu jati',
    note: 'Tusukan daging ayam panggang arang berlumur bumbu kacang sangrai halus dan perasan jeruk limau.',
  },
  {
    id: 15,
    fallbackName: 'Kopi Susu',
    fallbackPrice: 15000,
    fallbackCat: 'Minuman',
    photo: '/images/rail-kopi.jpg',
    alt: 'Kopi susu dingin dituang ke gelas kaca di meja batu',
    note: 'Seduhan kopi kental berpadu susu dingin, mendukung variasi Es dan Extra shot langsung dari dokumen MongoDB.',
  },
];

const LINEUP_FILTERS = [
  { id: 'all', label: 'Semua' },
  { id: 'Makanan', label: 'Makanan' },
  { id: 'Minuman', label: 'Minuman' },
  { id: 'pedas', label: 'Pedas' },
  { id: 'tersedia', label: 'Tersedia' },
];

export default function HomePage() {
  const menusApi = useApi('/menu-items?limit=50&sort=id');
  const categoriesApi = useApi('/menu-items/categories');
  const { addToTray, setDrawerOpen } = useTray();

  const items = useMemo(() => menusApi.data?.data ?? [], [menusApi.data]);
  const categories = useMemo(
    () => (Array.isArray(categoriesApi.data) ? categoriesApi.data : []),
    [categoriesApi.data]
  );

  // Sorotan sajian pilihan di seksi intro
  const [spotlightId, setSpotlightId] = useState(6);
  const [spotlightAdded, setSpotlightAdded] = useState(false);

  const activeSpotlightMeta =
    SPOTLIGHT_META.find((s) => s.id === spotlightId) || SPOTLIGHT_META[0];
  const activeSpotlightDish =
    items.find((item) => item.id === activeSpotlightMeta.id) || null;

  function handleSelectSpotlight(id) {
    setSpotlightId(id);
    setSpotlightAdded(false);
  }

  function handleAddSpotlight() {
    if (!activeSpotlightDish || !activeSpotlightDish.tersedia) return;
    addToTray(activeSpotlightDish, [], 1);
    setSpotlightAdded(true);
  }

  // Filter interaktif untuk seksi papan daftar hidangan
  const [lineupFilter, setLineupFilter] = useState('all');
  const [lineupQuery, setLineupQuery] = useState('');

  // Hidangan dengan sub-dokumen variasi embedded untuk fitur interaktif "Racik Hidangan"
  const customisableDishes = useMemo(() => {
    const withVars = items.filter((item) => item.variasi?.length > 0);
    const preferredOrder = [1, 15, 8, 13];
    const picked = preferredOrder
      .map((id) => withVars.find((item) => item.id === id))
      .filter(Boolean);
    return picked.length > 0 ? picked : withVars.slice(0, 4);
  }, [items]);

  const [selectedDishId, setSelectedDishId] = useState(null);
  const [selectedVariations, setSelectedVariations] = useState({});
  const [racikQty, setRacikQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const activeDish =
    customisableDishes.find((dish) => dish.id === selectedDishId) ||
    customisableDishes[0] ||
    null;

  const activeSelection = useMemo(
    () => (activeDish ? selectedVariations[activeDish.id] || [] : []),
    [activeDish, selectedVariations]
  );

  function toggleVariation(dishId, variationName) {
    setJustAdded(false);
    setSelectedVariations((prev) => {
      const current = prev[dishId] || [];
      const exists = current.includes(variationName);
      return {
        ...prev,
        [dishId]: exists
          ? current.filter((name) => name !== variationName)
          : [...current, variationName],
      };
    });
  }

  function handleSelectDish(dishId) {
    setSelectedDishId(dishId);
    setRacikQty(1);
    setJustAdded(false);
  }

  const activeUnitPrice = useMemo(() => {
    if (!activeDish) return 0;
    const extra = (activeDish.variasi || [])
      .filter((v) => activeSelection.includes(v.nama))
      .reduce((sum, v) => sum + (v.hargaTambahan || 0), 0);
    return activeDish.harga + extra;
  }, [activeDish, activeSelection]);

  const activeTotalPrice = activeUnitPrice * racikQty;

  function handleAddActiveDish() {
    if (!activeDish) return;
    addToTray(activeDish, activeSelection, racikQty);
    setJustAdded(true);
  }

  const totalMenu = menusApi.data?.total ?? items.length;
  const tersediaCount = items.filter((item) => item.tersedia).length;
  const variasiCount = items.filter((item) => item.variasi?.length > 0).length;
  const hargaMin = items.length ? Math.min(...items.map((item) => item.harga)) : 5000;
  const hargaMax = items.length ? Math.max(...items.map((item) => item.harga)) : 32000;

  const filteredLineupItems = useMemo(() => {
    const q = lineupQuery.trim().toLowerCase();
    return items.filter((item) => {
      const catName = item.kategoriId?.nama || item.kategori || '';
      if (lineupFilter === 'Makanan' && catName !== 'Makanan') return false;
      if (lineupFilter === 'Minuman' && catName !== 'Minuman') return false;
      if (lineupFilter === 'pedas' && !item.pedas) return false;
      if (lineupFilter === 'tersedia' && !item.tersedia) return false;
      if (q && !item.nama.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, lineupFilter, lineupQuery]);

  const groupedMenus = useMemo(() => {
    const groups = new Map();
    for (const item of filteredLineupItems) {
      const label = item.kategoriId?.nama || item.kategori || 'Lainnya';
      if (!groups.has(label)) groups.set(label, []);
      groups.get(label).push(item);
    }
    return Array.from(groups.entries());
  }, [filteredLineupItems]);

  const marqueeText =
    items.length > 0
      ? items
          .slice(0, 8)
          .map((item) => `${item.nama.toUpperCase()} ${formatRupiah(item.harga)}`)
          .join('  /  ')
      : 'NASI GORENG KAMPUNG  /  RENDANG SAPI  /  SATE AYAM  /  KOPI SUSU  /  ES CENDOL';

  const activeError = menusApi.error || categoriesApi.error;

  useReveal(`${items.length}-${lineupFilter}-${lineupQuery}`);

  return (
    <div className="home-flow">
      {/* HERO: Name band and rails */}
      <section className="hero-rails" aria-label="Sorotan Warung Nusantara">
        <div className="rail-left">
          <div className="tile-photo tile-rail-photo" data-rise="" style={{ '--i': 1 }}>
            <img
              src="/images/rail-kopi.jpg"
              alt="Kopi susu dingin dituang ke gelas kaca di meja batu warung"
              width="768"
              height="1024"
              className="media-cover"
            />
          </div>
          <div className="tile-facts" data-rise="" style={{ '--i': 2 }}>
            <p>{totalMenu || 20} hidangan aktif</p>
            <p>{categories.length || 2} kategori relasi</p>
            <p>{tersediaCount || 18} siap disajikan</p>
            <p>{variasiCount || 7} menu bervariasi</p>
            <p>Mulai {formatRupiah(hargaMin)}</p>
          </div>
        </div>

        <div className="rail-center" data-rise="" style={{ '--i': 2 }}>
          <div className="hero-media-wrap">
            <img
              src="/images/hero-table.jpg"
              alt="Meja kayu jati Warung Nusantara berisi Nasi Goreng Kampung, Sate Ayam, dan Es Teh Manis"
              width="1408"
              height="768"
              className="media-cover media-ambient"
            />
          </div>
          <div className="hero-statement-tile">
            <p className="hero-statement">
              Dua puluh hidangan rumahan dan minuman dingin Nusantara, disajikan langsung dari API MongoDB.
            </p>
          </div>
        </div>

        <div className="rail-right" data-rise="" style={{ '--i': 3 }}>
          <div className="color-tile color-tile-1">
            <span>NPM {APP_INFO.npm}</span>
          </div>
          <div className="color-tile color-tile-2">
            <span>{APP_INFO.nama}</span>
          </div>
          <div className="color-tile color-tile-3">
            <span>{activeError ? 'API terputus' : 'API Port 3000 aktif'}</span>
          </div>
          <div className="color-tile color-tile-4">
            <span>MongoDB tugas1</span>
          </div>
          <Link to="/menu" className="color-tile color-tile-action">
            <span>Lihat Daftar Menu →</span>
          </Link>
        </div>
      </section>

      {activeError && (
        <div className="page-pad">
          <ErrorBox
            error={activeError}
            onRetry={() => {
              menusApi.refetch();
              categoriesApi.refetch();
            }}
          />
        </div>
      )}

      {/* SECTION 1: intro */}
      <section className="sec-intro" aria-labelledby="intro-heading">
        <div className="intro-top">
          <h1 id="intro-heading" className="intro-heading" data-reveal="" style={{ '--i': 0 }}>
            Dua puluh hidangan
          </h1>
          <p className="intro-note" data-reveal="" style={{ '--i': 1 }}>
            Seluruh menu Makanan dan Minuman ditarik secara langsung dari server Express Tugas 3 lengkap dengan relasi kategori dan tambahan variasi.
          </p>
        </div>

        <div className="intro-facts" data-reveal="" style={{ '--i': 2 }}>
          <div className="fact-item">
            <span className="fact-value">{formatRupiah(hargaMin)}</span>
            <span className="fact-caption">Harga paling terjangkau</span>
          </div>
          <div className="fact-item">
            <span className="fact-value">{formatRupiah(hargaMax)}</span>
            <span className="fact-caption">Rendang Sapi spesial</span>
          </div>
          <div className="fact-item">
            <span className="fact-value">{tersediaCount || 18} dari {totalMenu || 20}</span>
            <span className="fact-caption">Tersedia di dapur hari ini</span>
          </div>
          <div className="fact-item">
            <span className="fact-value">{APP_INFO.npm}</span>
            <span className="fact-caption">NPM pemilik proyek PAW II</span>
          </div>
        </div>

        <div className="intro-media-row">
          <div className="intro-spotlight" data-reveal="" style={{ '--i': 2 }}>
            <div className="spotlight-tabs" role="tablist" aria-label="Pilih sorotan hidangan">
              {SPOTLIGHT_META.map((entry) => {
                const isSelected = entry.id === activeSpotlightMeta.id;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={isSelected ? 'spotlight-tab spotlight-tab-active' : 'spotlight-tab'}
                    onClick={() => handleSelectSpotlight(entry.id)}
                  >
                    {entry.fallbackName}
                  </button>
                );
              })}
            </div>

            <div className="spotlight-body">
              <div className="spotlight-head">
                <h2 className="spotlight-title">
                  {activeSpotlightDish?.nama || activeSpotlightMeta.fallbackName}
                </h2>
                <strong className="spotlight-price tabular">
                  {formatRupiah(activeSpotlightDish?.harga ?? activeSpotlightMeta.fallbackPrice)}
                </strong>
              </div>

              <p className="spotlight-desc">{activeSpotlightMeta.note}</p>

              <div className="spotlight-meta-row">
                <span className="tag tag-cat">
                  {activeSpotlightDish?.kategoriId?.nama || activeSpotlightMeta.fallbackCat}
                </span>
                <span className="tag tag-avail">
                  {activeSpotlightDish ? (activeSpotlightDish.tersedia ? 'Tersedia' : 'Habis') : 'Tersedia'}
                </span>
                {activeSpotlightDish?.pedas && <span className="tag tag-spicy">Pedas</span>}
                {activeSpotlightDish?.variasi?.length > 0 && (
                  <span className="tag tag-mild">
                    {activeSpotlightDish.variasi.length} variasi
                  </span>
                )}
              </div>
            </div>

            <div className="spotlight-footer">
              <div className="spotlight-actions">
                <button
                  type="button"
                  className="btn btn-accent"
                  disabled={activeSpotlightDish ? !activeSpotlightDish.tersedia : false}
                  onClick={handleAddSpotlight}
                >
                  {spotlightAdded ? 'Masuk Simulasi Meja' : '+ Simulasi Meja'}
                </button>
                {spotlightAdded ? (
                  <button
                    type="button"
                    className="btn btn-ink"
                    onClick={() => setDrawerOpen(true)}
                  >
                    Buka Panel Meja →
                  </button>
                ) : (
                  <Link
                    to={`/menu/${activeSpotlightMeta.id}`}
                    className="btn btn-ink"
                  >
                    Detail Hidangan →
                  </Link>
                )}
              </div>

              {categories.length > 0 && (
                <div className="spotlight-cats">
                  {categories.map((cat) => {
                    const count = items.filter(
                      (i) =>
                        i.kategoriId?._id === cat._id ||
                        i.kategori?.toLowerCase() === cat.nama.toLowerCase()
                    ).length;
                    return (
                      <Link
                        key={cat._id}
                        to={`/menu?kategori=${encodeURIComponent(cat.nama)}`}
                        className="spotlight-cat-link"
                      >
                        <span>{cat.nama}</span>
                        <strong className="tabular">{count} menu →</strong>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="intro-photo-frame" data-reveal="" style={{ '--i': 3 }}>
            <img
              key={activeSpotlightMeta.id}
              src={activeSpotlightMeta.photo}
              alt={activeSpotlightMeta.alt}
              width="1200"
              height="900"
              loading="lazy"
              className="media-cover"
            />
          </div>
        </div>
      </section>

      {/* SIGNATURE MOTION: Edge-to-edge marquee */}
      <div className="marquee-band" aria-hidden="true">
        <div className="marquee-track">
          <span className="marquee-chunk">{marqueeText}  /  </span>
          <span className="marquee-chunk">{marqueeText}  /  </span>
        </div>
      </div>

      {/* SECTION 2: list — Papan Daftar Menu Interaktif */}
      <section className="sec-lineup" aria-label="Papan daftar hidangan lengkap">
        <div className="lineup-toolbar" data-reveal="" style={{ '--i': 0 }}>
          <div className="lineup-chips" role="tablist" aria-label="Filter cepat daftar menu">
            {LINEUP_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={lineupFilter === f.id}
                className={lineupFilter === f.id ? 'chip-btn chip-btn-active' : 'chip-btn'}
                onClick={() => setLineupFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="lineup-search-wrap">
            <input
              type="search"
              className="lineup-search"
              placeholder="Cari cepat: ayam, kopi, teh..."
              aria-label="Cari cepat nama hidangan"
              value={lineupQuery}
              onChange={(e) => setLineupQuery(e.target.value)}
            />
            <span className="lineup-count tabular">
              {filteredLineupItems.length} hidangan
            </span>
          </div>
        </div>

        {menusApi.loading ? (
          <p className="lineup-loading">Memuat papan menu dari API Tugas 3…</p>
        ) : groupedMenus.length === 0 ? (
          <div className="lineup-empty">
            <p>Tidak ada hidangan yang cocok dengan pencarian saat ini.</p>
            <button
              type="button"
              className="btn btn-ink btn-sm"
              onClick={() => {
                setLineupFilter('all');
                setLineupQuery('');
              }}
            >
              Tampilkan Semua Menu
            </button>
          </div>
        ) : (
          groupedMenus.map(([groupName, groupItems]) => (
            <div key={groupName} className="lineup-group">
              <h2 className="lineup-group-head" data-reveal="" style={{ '--i': 0 }}>
                {groupName}
              </h2>

              <div className="lineup-rows">
                {groupItems.map((item, idx) => (
                  <Link
                    key={item.id}
                    to={`/menu/${item.id}`}
                    className={item.tersedia ? 'lineup-row' : 'lineup-row lineup-row-out'}
                    data-reveal=""
                    style={{ '--i': Math.min(idx % 6, 5) }}
                  >
                    <span className="lineup-col-name">{item.nama}</span>
                    <span className="lineup-col-var">
                      {item.variasi?.length > 0
                        ? item.variasi.map((v) => v.nama).join(', ')
                        : 'Resep standar'}
                    </span>
                    <span className="lineup-col-status">
                      {item.tersedia ? (item.pedas ? 'Tersedia, Pedas' : 'Tersedia') : 'Habis'}
                    </span>
                    <span className="lineup-col-price">{formatRupiah(item.harga)}</span>
                  </Link>
                ))}
              </div>
            </div>
          ))
        )}
      </section>

      {/* SECTION 3: showcase — Racik Hidangan + Simulasi Meja */}
      <section className="sec-showcase" aria-labelledby="showcase-heading">
        <div className="showcase-left" data-reveal="" style={{ '--i': 0 }}>
          <div className="showcase-plate-frame">
            <img
              key={activeDish?.id || 'default'}
              src={PLATE_IMAGES[activeDish?.id] || '/images/plate-nasgor.jpg'}
              alt={activeDish ? `Hidangan ${activeDish.nama}` : 'Sepiring Nasi Goreng Kampung'}
              width="1024"
              height="1024"
              loading="lazy"
              className="media-cover media-ambient"
            />
          </div>
        </div>

        <div className="showcase-right">
          <div className="showcase-tabs" role="tablist" aria-label="Pilih hidangan untuk diracik">
            {customisableDishes.map((dish) => {
              const isActive = activeDish?.id === dish.id;
              return (
                <button
                  key={dish.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={isActive ? 'showcase-tab showcase-tab-active' : 'showcase-tab'}
                  onClick={() => handleSelectDish(dish.id)}
                >
                  {dish.nama}
                </button>
              );
            })}
          </div>

          <div className="showcase-body" data-reveal="" style={{ '--i': 1 }}>
            <h2 id="showcase-heading" className="showcase-title">
              {activeDish ? activeDish.nama : 'Racik hidangan'}
            </h2>
            <p className="showcase-desc">
              Pilih tambahan variasi asli dari sub-dokumen MongoDB, atur jumlah porsi, dan tambahkan langsung ke Simulasi Meja.
            </p>

            {activeDish && (
              <div className="racik-controls">
                <div className="racik-options" role="group" aria-label="Pilihan variasi">
                  {activeDish.variasi.map((v) => {
                    const checked = activeSelection.includes(v.nama);
                    return (
                      <button
                        key={v.nama}
                        type="button"
                        aria-pressed={checked}
                        className={checked ? 'racik-btn racik-btn-on' : 'racik-btn'}
                        onClick={() => toggleVariation(activeDish.id, v.nama)}
                      >
                        <span>{v.nama}</span>
                        <span className="tabular">
                          {v.hargaTambahan > 0 ? `+${formatRupiah(v.hargaTambahan)}` : 'Gratis'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="racik-stepper-row">
                  <div className="qty-stepper" aria-label="Jumlah porsi">
                    <button
                      type="button"
                      className="qty-btn-dark"
                      aria-label="Kurangi porsi"
                      onClick={() => {
                        setJustAdded(false);
                        setRacikQty((q) => Math.max(1, q - 1));
                      }}
                    >
                      -
                    </button>
                    <span className="qty-val-dark tabular">{racikQty} porsi</span>
                    <button
                      type="button"
                      className="qty-btn-dark"
                      aria-label="Tambah porsi"
                      onClick={() => {
                        setJustAdded(false);
                        setRacikQty((q) => q + 1);
                      }}
                    >
                      +
                    </button>
                  </div>

                  <div className="racik-total-row">
                    <strong className="racik-total-price">{formatRupiah(activeTotalPrice)}</strong>
                    <span className="racik-total-label">
                      {formatRupiah(activeUnitPrice)} per porsi
                      {activeSelection.length > 0 ? ` · ${activeSelection.length} variasi` : ''}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="showcase-actions" data-reveal="" style={{ '--i': 2 }}>
            <button
              type="button"
              className="action-cell action-cell-accent"
              onClick={handleAddActiveDish}
            >
              {justAdded ? 'Ditambahkan ke Meja' : 'Tambah ke Simulasi Meja'}
            </button>
            {justAdded ? (
              <button
                type="button"
                className="action-cell action-cell-muted"
                onClick={() => setDrawerOpen(true)}
              >
                Buka Panel Meja →
              </button>
            ) : (
              <Link
                to={activeDish ? `/menu/${activeDish.id}` : '/menu/1'}
                className="action-cell action-cell-muted"
              >
                Detail Hidangan
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 4: about */}
      <section className="sec-about" aria-label="Tentang arsitektur API dan mahasiswa">
        <div className="about-facts" data-reveal="" style={{ '--i': 0 }}>
          <p>
            <strong>NPM</strong>
            <span>{APP_INFO.npm}</span>
          </p>
          <p>
            <strong>Endpoint</strong>
            <span><code>{API_BASE_URL}</code></span>
          </p>
          <p>
            <strong>Basis Data</strong>
            <span>MongoDB tugas1</span>
          </p>
        </div>

        <div className="about-copy" data-reveal="" style={{ '--i': 1 }}>
          <img
            src="/images/about-bumbu.jpg"
            alt="Cobek dan ulekan batu berisi cabai merah, bawang, jeruk nipis, dan kacang sangrai"
            width="1024"
            height="1024"
            loading="lazy"
            className="about-dropcap"
          />
          <p className="about-para-primary">
            <strong>Warung Nusantara</strong> karya {APP_INFO.nama} ({APP_INFO.npm}) menghubungkan Vite ke API Express dan koleksi{' '}
            <Link to="/kategori" className="inline-link">menuCategories</Link>.
          </p>
          <p className="about-para-secondary">
            Buka halaman <Link to="/menu" className="inline-link">Daftar Menu</Link> untuk mencoba pencarian kata kunci, penyaringan kategori, rentang harga, pengurutan, dan pembagian halaman secara penuh dari MongoDB.
          </p>
        </div>
      </section>
    </div>
  );
}
