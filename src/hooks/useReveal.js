import { useEffect } from 'react';

// Mengaktifkan animasi masuk satu kali saat elemen [data-reveal] terlihat di viewport.
// Jika elemen sudah berada dalam jangkauan atau observer gagal, fallback tetap menampilkannya.
export function useReveal(depKey) {
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll('[data-reveal]'));
    if (elements.length === 0) return;

    if (typeof IntersectionObserver === 'undefined') {
      elements.forEach((el) => el.classList.add('is-in'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.05 }
    );

    elements.forEach((el) => {
      if (!el.classList.contains('is-in')) {
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, [depKey]);
}
