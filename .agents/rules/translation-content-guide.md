---
trigger: manual
---

# Translation & Content Management Guide

Panduan ini menetapkan standar operasional untuk pengelolaan teks dan lokalisasi (i18n) dalam aplikasi DeepSoul. Untuk menjaga konsistensi antara Bahasa Inggris (EN) dan Bahasa Indonesia (ID), **dilarang keras menulis teks langsung (hardcoded) di dalam komponen UI.**

---

## 1. Prinsip Utama: No Hardcoded Text

Semua teks yang terlihat oleh pengguna (label, placeholder, pesan error, judul, dll) harus melalui sistem i18n. 

- **DILARANG**: `<span>Welcome Back</span>`
- **DIWAJIBKAN**: `<span>{t.auth.login.title}</span>`

---

## 2. Struktur File Terjemahan

Sistem terjemahan dipisahkan berdasarkan bahasa untuk menjaga keterbacaan:

- `src/lib/i18n/en.ts`: Sumber kebenaran teks Bahasa Inggris.
- `src/lib/i18n/id.ts`: Sumber kebenaran teks Bahasa Indonesia.
- `src/lib/i18n/translations.ts`: Entry point yang menggabungkan semua bahasa.

Setiap kali Anda menambahkan teks baru, pastikan untuk menambahkannya di **kedua** file (`en.ts` dan `id.ts`) agar sinkron.

---

## 3. Cara Menggunakan di Komponen (Client Components)

Gunakan hook `useTranslation` untuk mendapatkan objek `t` yang berisi semua teks.

```tsx
'use client';

import { useTranslation } from '@/store/language.store';

export function MyComponent() {
  const { t } = useTranslation();

  return (
    <div>
      <h1>{t.landing.hero.title}</h1>
      <p>{t.common.loading}</p>
    </div>
  );
}
```

---

## 4. Menambahkan Key Baru

Jika Anda membuat halaman atau fitur baru (misalnya "Settings"), ikuti langkah ini:

### Langkah 1: Update `en.ts`
```typescript
export const en = {
  // ... keys lainnya
  settings: {
    title: "Account Settings",
    save: "Save Changes"
  }
}
```

### Langkah 2: Update `id.ts`
```typescript
export const id = {
  // ... keys lainnya
  settings: {
    title: "Pengaturan Akun",
    save: "Simpan Perubahan"
  }
}
```

### Langkah 3: Gunakan di Kode
```tsx
const { t } = useTranslation();
return <button>{t.settings.save}</button>;
```

---

## 5. Tips & Best Practices

1. **Gunakan `common` untuk Teks Berulang**: Jika teks seperti "Email", "Password", atau "Mulai" digunakan di banyak tempat, masukkan ke dalam kategori `common`.
2. **Dynamic Values**: Gunakan `.replace()` untuk nilai dinamis dalam teks.
   - Key: `"Welcome, {name}"`
   - Penggunaan: `{t.welcome.replace('{name}', user.name)}`
3. **Format Tanggal**: Gunakan properti `language` dari hook untuk menentukan locale saat memformat tanggal.
   ```tsx
   const { language } = useTranslation();
   const dateStr = date.toLocaleDateString(language === 'id' ? 'id-ID' : 'en-US');
   ```
4. **Zustand Persistence**: Status bahasa disimpan secara otomatis di `localStorage`. Jangan memanipulasi bahasa secara manual di luar `useLanguageStore`.

---

> [!IMPORTANT]
> Selalu periksa apakah teks Anda sudah memiliki terjemahan di kedua bahasa sebelum melakukan *Pull Request*. Ketidakkonsistenan key antara `en.ts` dan `id.ts` akan menyebabkan error TypeScript.