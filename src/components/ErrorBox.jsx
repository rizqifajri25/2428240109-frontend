export default function ErrorBox({ error, onRetry }) {
  if (!error) return null;

  return (
    <div className="error-band" role="alert">
      <div className="error-band-body">
        <strong>Gagal memuat data{error.status ? ` (HTTP ${error.status})` : ''}</strong>
        <p>{error.message || 'Terjadi kesalahan saat menghubungi server API.'}</p>
      </div>
      {onRetry && (
        <button type="button" className="btn btn-ink" onClick={onRetry}>
          Coba Lagi
        </button>
      )}
    </div>
  );
}
