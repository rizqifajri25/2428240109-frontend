// Fungsi validasi sisi klien untuk Kuis 3 — Form & Validasi (Warung Nusantara)

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^(?:\+62|62|0)8[1-9][0-9]{7,11}$/;
const POSTAL_REGEX = /^\d{5}$/;

export function getPasswordStrength(password = '') {
  if (!password) return { score: 0, label: 'Belum diisi', level: 'none' };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score += 1;

  if (score <= 1) return { score: 1, label: 'Lemah', level: 'weak' };
  if (score === 2) return { score: 2, label: 'Cukup', level: 'fair' };
  if (score === 3) return { score: 3, label: 'Kuat', level: 'good' };
  return { score: 4, label: 'Sangat Kuat', level: 'strong' };
}

export function validateLoginForm(form) {
  const errors = {};
  const username = (form.username || '').trim();
  if (!username) {
    errors.username = 'Nama pengguna wajib diisi.';
  } else if (username.length < 3) {
    errors.username = 'Nama pengguna minimal 3 karakter.';
  }

  const password = form.password || '';
  if (!password) {
    errors.password = 'Kata sandi wajib diisi.';
  } else if (password.length < 8) {
    errors.password = 'Kata sandi minimal 8 karakter.';
  }

  return errors;
}

export function validateRegisterForm(form) {
  const errors = {};
  const alamatErrors = {};

  const username = (form.username || '').trim();
  if (!username) {
    errors.username = 'Nama pengguna wajib diisi.';
  } else if (username.length < 3) {
    errors.username = 'Nama pengguna minimal 3 karakter.';
  } else if (!/^[a-zA-Z0-9_.-]+$/.test(username)) {
    errors.username = 'Nama pengguna hanya boleh berisi huruf, angka, titik, strip, atau garis bawah.';
  }

  const nama = (form.nama || '').trim();
  if (!nama) {
    errors.nama = 'Nama lengkap wajib diisi.';
  } else if (nama.length < 3) {
    errors.nama = 'Nama lengkap minimal 3 karakter.';
  } else if (!/^[A-Za-zÀ-ÿ\s.,'-]+$/.test(nama)) {
    errors.nama = 'Nama hanya boleh berisi huruf, spasi, atau tanda titik/koma.';
  }

  const email = (form.email || '').trim();
  if (!email) {
    errors.email = 'Alamat email wajib diisi.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Format email tidak valid (contoh: nama@domain.com).';
  }

  const telepon = (form.telepon || '').replace(/[\s-]/g, '');
  if (!telepon) {
    errors.telepon = 'Nomor telepon wajib diisi.';
  } else if (!PHONE_REGEX.test(telepon)) {
    errors.telepon = 'Gunakan nomor HP Indonesia valid (08... atau +628..., 10–14 digit).';
  }

  const password = form.password || '';
  if (!password) {
    errors.password = 'Kata sandi wajib diisi.';
  } else if (password.length < 8) {
    errors.password = 'Kata sandi minimal 8 karakter.';
  } else if (!(/[A-Za-z]/.test(password) && /\d/.test(password))) {
    errors.password = 'Kata sandi harus mengandung kombinasi huruf dan angka.';
  }

  const konfirmasi = form.konfirmasiPassword || '';
  if (!konfirmasi) {
    errors.konfirmasiPassword = 'Konfirmasi kata sandi wajib diisi.';
  } else if (konfirmasi !== password) {
    errors.konfirmasiPassword = 'Konfirmasi kata sandi tidak cocok.';
  }

  // Validasi state bersarang: alamat.{jalan, kota, provinsi, kodePos}
  const alamat = form.alamat || {};
  if (!(alamat.jalan || '').trim()) {
    alamatErrors.jalan = 'Alamat jalan wajib diisi.';
  } else if (alamat.jalan.trim().length < 5) {
    alamatErrors.jalan = 'Alamat jalan minimal 5 karakter.';
  }

  if (!(alamat.kota || '').trim()) {
    alamatErrors.kota = 'Nama kota/kabupaten wajib diisi.';
  } else if (alamat.kota.trim().length < 3) {
    alamatErrors.kota = 'Nama kota/kabupaten minimal 3 karakter.';
  }

  if (!(alamat.provinsi || '').trim()) {
    alamatErrors.provinsi = 'Provinsi wajib diisi.';
  }

  const kodePos = (alamat.kodePos || '').trim();
  if (!kodePos) {
    alamatErrors.kodePos = 'Kode pos wajib diisi.';
  } else if (!POSTAL_REGEX.test(kodePos)) {
    alamatErrors.kodePos = 'Kode pos harus terdiri dari tepat 5 digit angka.';
  }

  if (Object.keys(alamatErrors).length > 0) {
    errors.alamat = alamatErrors;
  }

  if (!form.setujuSyarat) {
    errors.setujuSyarat = 'Centang persetujuan ketentuan terlebih dahulu.';
  }

  return errors;
}

export function validateMenuForm(form) {
  const errors = {};
  const detailErrors = {};
  const variasiErrors = {};

  const nama = (form.nama || '').trim();
  if (!nama) {
    errors.nama = 'Nama hidangan wajib diisi.';
  } else if (nama.length < 3) {
    errors.nama = 'Nama hidangan minimal 3 karakter.';
  } else if (nama.length > 80) {
    errors.nama = 'Nama hidangan maksimal 80 karakter.';
  }

  if (!form.kategoriId) {
    errors.kategoriId = 'Kategori menu wajib dipilih.';
  }

  const rawHarga = String(form.harga ?? '').trim();
  const hargaNum = Number(rawHarga);
  if (!rawHarga) {
    errors.harga = 'Harga wajib diisi.';
  } else if (!Number.isFinite(hargaNum) || Number.isNaN(hargaNum)) {
    errors.harga = 'Harga harus berupa angka valid.';
  } else if (hargaNum < 1000) {
    errors.harga = 'Harga minimal Rp 1.000.';
  } else if (hargaNum > 1000000) {
    errors.harga = 'Harga maksimal Rp 1.000.000.';
  }

  // Validasi state bersarang: detail.{porsi, waktuSaji, catatan}
  const detail = form.detail || {};
  if (!(detail.porsi || '').trim()) {
    detailErrors.porsi = 'Keterangan porsi wajib diisi (contoh: 1 porsi).';
  }
  const waktu = String(detail.waktuSaji ?? '').trim();
  if (waktu !== '') {
    const waktuNum = Number(waktu);
    if (!Number.isFinite(waktuNum) || waktuNum < 1 || waktuNum > 120) {
      detailErrors.waktuSaji = 'Estimasi waktu saji harus antara 1 hingga 120 menit.';
    }
  }
  if ((detail.catatan || '').trim().length > 160) {
    detailErrors.catatan = 'Catatan dapur maksimal 160 karakter.';
  }
  if (Object.keys(detailErrors).length > 0) {
    errors.detail = detailErrors;
  }

  // Validasi array objek bersarang: variasi[{ nama, hargaTambahan }]
  const seenNames = new Set();
  const variasiList = Array.isArray(form.variasi) ? form.variasi : [];
  variasiList.forEach((v, idx) => {
    const rowErr = {};
    const vNama = (v.nama || '').trim();
    if (!vNama) {
      rowErr.nama = 'Nama variasi wajib diisi.';
    } else if (vNama.length < 2) {
      rowErr.nama = 'Nama variasi minimal 2 karakter.';
    } else {
      const normalized = vNama.toLowerCase();
      if (seenNames.has(normalized)) {
        rowErr.nama = 'Nama variasi tidak boleh duplikat.';
      }
      seenNames.add(normalized);
    }

    const rawExtra = String(v.hargaTambahan ?? '').trim();
    if (rawExtra !== '') {
      const extraNum = Number(rawExtra);
      if (!Number.isFinite(extraNum) || extraNum < 0) {
        rowErr.hargaTambahan = 'Harga tambahan harus 0 atau lebih.';
      }
    }

    if (Object.keys(rowErr).length > 0) {
      variasiErrors[idx] = rowErr;
    }
  });

  if (Object.keys(variasiErrors).length > 0) {
    errors.variasi = variasiErrors;
  }

  return errors;
}

export function validateCategoryForm(form) {
  const errors = {};
  const nama = (form.nama || '').trim();
  if (!nama) {
    errors.nama = 'Nama kategori wajib diisi.';
  } else if (nama.length < 2) {
    errors.nama = 'Nama kategori minimal 2 karakter.';
  } else if (nama.length > 40) {
    errors.nama = 'Nama kategori maksimal 40 karakter.';
  }

  const kode = (form.kode || '').trim();
  if (kode) {
    if (kode.length < 2 || kode.length > 24) {
      errors.kode = 'Kode singkat harus antara 2 hingga 24 karakter.';
    } else if (!/^[A-Za-z0-9_\s-]+$/.test(kode)) {
      errors.kode = 'Kode singkat hanya boleh berisi huruf, angka, spasi, atau garis bawah.';
    }
  }

  return errors;
}

export function hasErrors(errorObj) {
  return Object.keys(errorObj || {}).length > 0;
}
