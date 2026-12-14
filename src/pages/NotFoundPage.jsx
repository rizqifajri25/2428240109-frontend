import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <section className="not-found-band">
      <p className="not-found-num">404</p>
      <h1>Halaman tidak ditemukan</h1>
      <p className="not-found-desc">
        Alamat yang dibuka tidak terdaftar dalam rute aplikasi Warung Nusantara. Pilih salah satu tujuan utama di bawah ini.
      </p>
      <div className="not-found-actions">
        <Link to="/" className="btn btn-accent">
          Kembali ke Beranda
        </Link>
        <Link to="/menu" className="btn btn-ink">
          Lihat Daftar Menu
        </Link>
        <Link to="/kategori" className="btn btn-surface">
          Lihat Kategori
        </Link>
      </div>
    </section>
  );
}
