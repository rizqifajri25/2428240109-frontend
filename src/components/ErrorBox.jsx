export default function ErrorBox({ error, onRetry }) {
  if (!error) return null;

  return (
    <div className="error-band" role="alert">
      <div className="error-band-body">
        <strong>Gagal memuat data</strong>
        <p>{error.message || 'Terjadi kendala saat memuat data. Silakan coba beberapa saat lagi.'}</p>
      </div>
      {onRetry && (
        <button type="button" className="btn btn-ink" onClick={onRetry}>
          Coba Lagi
        </button>
      )}
    </div>
  );
}
