export function AvailabilityBadge({ tersedia }) {
  return (
    <span className={tersedia ? 'tag tag-avail' : 'tag tag-out'}>
      {tersedia ? 'Tersedia' : 'Habis'}
    </span>
  );
}

export function SpicyBadge({ pedas }) {
  return (
    <span className={pedas ? 'tag tag-spicy' : 'tag tag-mild'}>
      {pedas ? 'Pedas' : 'Tidak Pedas'}
    </span>
  );
}

export function CategoryBadge({ kategori, kategoriId }) {
  const label = kategoriId?.nama || kategori || 'Tanpa Kategori';
  return <span className="tag tag-cat">{label}</span>;
}
