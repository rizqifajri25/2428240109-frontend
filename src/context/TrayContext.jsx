import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'warung-nusantara-tray-v1';

const TrayContext = createContext(null);

function loadInitialItems() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function TrayProvider({ children }) {
  const [trayItems, setTrayItems] = useState(loadInitialItems);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trayItems));
    } catch {
      // Abaikan jika storage tidak tersedia
    }
  }, [trayItems]);

  useEffect(() => {
    if (!drawerOpen) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') setDrawerOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  function addToTray(dish, selectedVariations = [], quantity = 1) {
    if (!dish || !dish.tersedia) return;
    const sortedVars = [...selectedVariations].sort();
    const extraPrice = (dish.variasi || [])
      .filter((v) => sortedVars.includes(v.nama))
      .reduce((sum, v) => sum + (v.hargaTambahan || 0), 0);
    const unitPrice = dish.harga + extraPrice;
    const key = `${dish.id}::${sortedVars.join('|')}`;

    setTrayItems((prev) => {
      const existing = prev.find((entry) => entry.key === key);
      if (existing) {
        return prev.map((entry) =>
          entry.key === key
            ? { ...entry, qty: entry.qty + quantity }
            : entry
        );
      }
      return [
        ...prev,
        {
          key,
          id: dish.id,
          nama: dish.nama,
          kategori: dish.kategoriId?.nama || dish.kategori || 'Menu',
          variasi: sortedVars,
          unitPrice,
          qty: quantity,
        },
      ];
    });
  }

  function updateQty(key, delta) {
    setTrayItems((prev) =>
      prev
        .map((entry) =>
          entry.key === key ? { ...entry, qty: entry.qty + delta } : entry
        )
        .filter((entry) => entry.qty > 0)
    );
  }

  function removeFromTray(key) {
    setTrayItems((prev) => prev.filter((entry) => entry.key !== key));
  }

  function clearTray() {
    setTrayItems([]);
  }

  const totalCount = useMemo(
    () => trayItems.reduce((sum, entry) => sum + entry.qty, 0),
    [trayItems]
  );

  const totalPrice = useMemo(
    () => trayItems.reduce((sum, entry) => sum + entry.unitPrice * entry.qty, 0),
    [trayItems]
  );

  const value = {
    trayItems,
    totalCount,
    totalPrice,
    drawerOpen,
    setDrawerOpen,
    addToTray,
    updateQty,
    removeFromTray,
    clearTray,
  };

  return <TrayContext.Provider value={value}>{children}</TrayContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTray() {
  const ctx = useContext(TrayContext);
  if (!ctx) {
    throw new Error('useTray harus dipakai di dalam TrayProvider');
  }
  return ctx;
}
