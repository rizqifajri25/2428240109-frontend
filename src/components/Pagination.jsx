export default function Pagination({ page, totalPages, total, limit, onPageChange }) {
  if (!totalPages || totalPages <= 1) {
    return total ? (
      <div className="pagination-bar">
        <span className="pagination-info">
          Menampilkan semua {total} hidangan
        </span>
      </div>
    ) : null;
  }

  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <div className="pagination-bar" aria-label="Navigasi halaman">
      <span className="pagination-info">
        Menampilkan {start}–{end} dari {total} hidangan (Halaman {page} dari {totalPages})
      </span>

      <div className="pagination-controls">
        <button
          type="button"
          className="btn btn-surface btn-sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Sebelumnya
        </button>

        {pages.map((num) => (
          <button
            key={num}
            type="button"
            className={num === page ? 'btn btn-accent btn-sm' : 'btn btn-surface btn-sm'}
            onClick={() => onPageChange(num)}
            aria-current={num === page ? 'page' : undefined}
          >
            {num}
          </button>
        ))}

        <button
          type="button"
          className="btn btn-surface btn-sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Berikutnya
        </button>
      </div>
    </div>
  );
}
