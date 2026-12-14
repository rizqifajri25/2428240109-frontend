import { Link } from 'react-router';
import { useApi } from '@/hooks/useApi';
import { formatRupiah } from '@/services/api';
import ErrorBox from '@/components/ErrorBox';

const CATEGORY_PHOTOS = {
  MAKANAN: '/images/intro-rendang.jpg',
  MINUMAN: '/images/rail-kopi.jpg',
};

export default function CategoryPage() {
  const categoriesApi = useApi('/menu-items/categories');
  const menusApi = useApi('/menu-items?limit=50&sort=id');

  const categories = Array.isArray(categoriesApi.data) ? categoriesApi.data : [];
  const items = menusApi.data?.data ?? [];

  function getCategoryItems(categoryId, categoryName) {
    return items.filter(
      (item) =>
        item.kategoriId?._id === categoryId ||
        item.kategori?.toLowerCase() === categoryName.toLowerCase()
    );
  }

  return (
    <div className="subpage-wrap">
      <header className="subpage-header">
        <div>
          <h1 className="subpage-title">Kategori Menu</h1>
          <p className="subpage-lead">
            Koleksi referensi <code>GET /menu-items/categories</code>
          </p>
        </div>
        <div className="subpage-count">
          <span>{categoriesApi.loading ? 'Memuat…' : `${categories.length} kategori`}</span>
        </div>
      </header>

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
        <div className="state-box">Belum ada kategori di basis data.</div>
      ) : (
        <div className="category-split-grid">
          {categories.map((category) => {
            const catItems = getCategoryItems(category._id, category.nama);
            const availCount = catItems.filter((i) => i.tersedia).length;
            const varCount = catItems.filter((i) => i.variasi?.length > 0).length;
            const prices = catItems.map((i) => i.harga);
            const minP = prices.length ? Math.min(...prices) : 0;
            const maxP = prices.length ? Math.max(...prices) : 0;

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
                  <p className="category-oid">
                    ObjectId: <code>{category._id}</code>
                  </p>

                  {!menusApi.loading && catItems.length > 0 && (
                    <>
                      <div className="cat-stat-row">
                        <div className="cat-stat">
                          <span>Siap Saji</span>
                          <strong className="tabular">{availCount} / {catItems.length}</strong>
                        </div>
                        <div className="cat-stat">
                          <span>Bervariasi</span>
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
                  )}

                  <Link
                    to={`/menu?kategori=${encodeURIComponent(category.nama)}`}
                    className="btn btn-accent"
                  >
                    Buka Semua Menu {category.nama} →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
