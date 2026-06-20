---
trigger: manual
---

# Theme & Layout Guide — Minimalist FinTech & AI Analytics

## Overview
Dokumen ini mendefinisikan design system, layout patterns, standar komponen, dan agent rules untuk platform **IPO Agent**. Tema dibangun di atas filosofi **Minimalist** — bersih, lapang, content-first, dengan dark authoritative base dan aksen yang sangat selektif. Setiap elemen visual harus punya alasan fungsional; dekorasi tanpa fungsi dihilangkan.

> **Prinsip Inti:** Less, but better. Jika sebuah elemen, warna, shadow, atau animasi bisa dihapus tanpa mengurangi kejelasan, hapus.

---

## 1. Design Philosophy

Minimalisme di sini bukan "polos" — melainkan **disiplin dalam restraint**. Tujuannya: data dan aksi tampil jelas tanpa gangguan visual.

| Prinsip | Penerapan |
|---------|-----------|
| **Content-first** | Konten & angka adalah fokus utama; chrome (border, shadow, ornamen) bersifat sekunder dan tipis. |
| **Restraint warna** | Maksimal **satu** warna aksen aktif per view. Hindari menumpuk sky-blue + emerald + amber bersamaan. |
| **Whitespace generus** | Ruang kosong adalah komponen desain, bukan area untuk diisi. Tingkatkan spacing antar section. |
| **Flat over decorative** | Surface datar lebih disukai daripada gradient, glow, atau glassmorphism. |
| **Motion seperlunya** | Animasi hanya untuk feedback fungsional (state change, fokus), bukan dekorasi. Hormati `prefers-reduced-motion`. |
| **Aksesibilitas** | Kontras tinggi, type scale terbaca, focus state jelas, navigasi keyboard penuh. |
| **Responsif** | Mobile-first; skala mulus dari ≥360px hingga desktop lebar. |

> **Penting:** Default untuk komponen baru adalah varian paling sederhana (`default`/`ghost`/flat). Varian dekoratif (`glass`, `glow`, gradient) hanya dipakai jika ada justifikasi eksplisit.

---

## 2. Theming & Tokens

- Sentralkan semua design token (warna, spacing, type scale, radius) di satu sumber: CSS variables, design-tokens JSON, atau `tailwind.config.js`.
- Gunakan nama token semantik (`--color-primary`, `--bg-default`, `--text-muted`) — **jangan** hardcode hex di komponen.
- Ekspos token sebagai utility class (`bg-primary`, `text-muted`).

### Project Token Structure — IPO Agent

| Role | Token | Hex | Deskripsi |
|------|-------|-----|-----------|
| Background | `--background` | `#0F172A` | Dark authoritative base |
| Foreground | `--foreground` | `#F1F5F9` | Teks utama (light on dark) |
| Primary | `--primary` | `#0F172A` | Brand utama — trust, authority |
| Secondary | `--secondary` | `#0EA5E9` | Sky-blue — aksen tunggal untuk link & data highlight |
| Accent | `--accent` | `#10B981` | Emerald — **hanya** untuk sinyal positif/growth, bukan dekorasi |
| Muted | `--muted` | `#64748B` | Hints, placeholders, border subtle |
| Border | `--border` | `#1E293B` | Border tipis low-contrast (default surface separator) |
| Destructive | `--destructive` | `#EF4444` | Aksi berbahaya / Error |

> **Catatan minimalist:** `--secondary` dan `--accent` adalah warna *sinyal*, bukan warna *latar*. Gunakan untuk menandai makna (link, status, delta angka), bukan untuk mempercantik panel.

---

## 3. Layout Patterns & Page Structure

### Global Layout
Root layout berisi: `Header` (opsional sticky), wrapper `main`, global providers (state/query/auth), `Footer`, dan overlay global (toast/modal). Pertahankan latar polos tanpa pattern atau gradient.

```tsx
<body>
  <main className="min-h-screen bg-background text-foreground">
    <Header />
    <Providers>
      <PageTransition>{children}</PageTransition>
    </Providers>
    <Footer />
  </main>
  <Toaster />
</body>
```

### Page Structure Standard (Protected Routes)
Setiap halaman dalam layout protected (`(protected)`) HARUS mengikuti struktur berikut. Perhatikan spacing lapang (`space-y-8` atau lebih) sebagai bagian dari estetika minimalist.

```tsx
import { PageHeader } from '@/components/shared/page-header';
import { PageTransition } from '@/components/ui/page-transition';

export default function SomePage() {
    return (
        <PageTransition>
            <div className="space-y-8">
                {/* Header — judul jelas, deskripsi singkat, maksimal satu action utama */}
                <PageHeader
                    title="Page Title"
                    description="Satu kalimat ringkas."
                    action={<Button>Action</Button>} // Opsional, satu primary action
                />

                {/* Main Content — utamakan ruang kosong antar grup */}
                <div className="grid gap-6 ...">
                   {/* ... */}
                </div>
            </div>
        </PageTransition>
    );
}
```

> **Penting:** Batasi action di `PageHeader` menjadi **satu** primary action. Action sekunder masuk ke overflow menu, bukan ditata berjajar.

---

## 4. Component Guidelines

### Button Variants
Jaga varian tetap semantik, ukuran dan padding konsisten, focus state jelas. Default ke varian paling tenang.

| Variant | Deskripsi | Kapan Dipakai |
|---------|-----------|---------------|
| `primary` / `brand` | Background brand utama, teks kontras. | Satu aksi utama per view. |
| `outline` | Border standar, background transparan. | Aksi sekunder. |
| `ghost` | Transparan, hover background ringan (opacity ≤10%). | Aksi tersier / toolbar. |
| `secondary` | Background netral lembut. | Alternatif tenang dari outline. |
| `destructive` | Background merah. | Aksi berbahaya saja. |

**Sizes:**
- `sm`: 32px height, `px-3`
- `default`: 40px height, `px-4`
- `lg`: 44px height, `px-6`
- `icon`: 40x40 square

> **Catatan:** Hindari banyak tombol berwarna berdampingan. Dalam satu grup, idealnya satu `primary` + sisanya `outline`/`ghost`.

### Badge Variants
- **Status:** `success` (emerald), `warning` (amber), `info` (sky), `error` (red). Gunakan background opacity ringan (≤15%) dengan teks solid; tanpa border tebal.
- **Network/Categories:** Warna spesifik network dengan format transparansi sama.
- Default badge bersifat netral (`muted`); warna hanya muncul saat menyampaikan makna.

### Card Variants
| Variant | Deskripsi | Status |
|---------|-----------|--------|
| `default` | `bg-card` + border tipis, **tanpa** shadow atau shadow sangat halus. | **Disarankan** |
| `outline` | Border 1px low-contrast, background transparan. | Disarankan |
| `elevated` | Shadow ringan untuk penekanan terbatas. | Pakai hemat |
| `glass` | Glassmorphism blur. | **Dihindari** — hanya kasus khusus |

**Hover States:** Pilih satu efek halus saja, default tanpa efek. `lift` (translateY -2px) lebih disukai daripada `glow` atau `scale`.

> **Penting:** Glassmorphism dan glow bukan default minimalist. Gunakan `default`/`outline` dengan border tipis sebagai dasar semua card.

### Form Elements
- Inputs & Selects: background transparan dengan `border-input` (Light) / `bg-input/30` (Dark). Border tipis, tanpa inner shadow.
- Selalu sertakan `label`, `helperText`, dan atribut `aria`.
- Focus: `border-ring` + ring tipis (1–2px), tanpa glow berlebih.

---

## 5. Styling Guidelines

### Surface & Depth
Default surface adalah **flat**: warna solid + border tipis. Hierarki dibangun lewat spacing dan warna teks, bukan tumpukan shadow.

```css
/* Disarankan — flat, border tipis */
.surface { background: var(--card); border: 1px solid var(--border); }

/* Pakai hemat — elevation untuk elemen mengambang (modal, popover) saja */
.surface-elevated { box-shadow: 0 1px 2px rgb(0 0 0 / 0.08); }
```

> **Catatan:** Glassmorphism di-deprecate sebagai default. Jika benar-benar perlu (mis. overlay di atas media), batasi blur ≤12px dan gunakan sekali saja per view.

```css
/* Hanya untuk kasus khusus, bukan pattern umum */
.glass { background: rgb(var(--background-rgb) / 0.8); backdrop-filter: blur(12px); }
```

### Border Radius
Radius seragam dan moderat — hindari sudut terlalu membulat yang terasa playful.
- `--radius` (10px default)
- `--radius-sm` (6px)
- `--radius-lg` (12px)
- `--radius-full` (9999px) — hanya untuk avatar/pill/badge

### Typography
Hierarki dibangun dari **bobot dan ukuran**, bukan banyak warna. Batasi jumlah type size aktif per halaman.

| Role | Font | Google Fonts Import |
|------|------|---------------------|
| Heading | **Plus Jakarta Sans** | `Plus+Jakarta+Sans:wght@500;600;700` |
| Body | **Inter** | `Inter:wght@400;500` |
| Data / Numerik | **IBM Plex Mono** | `IBM+Plex+Mono:wght@400;500;600` |

```css
--font-heading: 'Plus Jakarta Sans', sans-serif;
--font-body: 'Inter', sans-serif;
--font-mono: 'IBM Plex Mono', monospace;

h1, h2, h3, h4, h5, h6 { font-family: var(--font-heading); font-weight: 600; }
body { font-family: var(--font-body); }
.stat-value { font-family: var(--font-mono); font-size: 1.5rem; font-weight: 600; }
.number, .metric, [data-monospace] { font-family: var(--font-mono); font-variant-numeric: tabular-nums; }
```

> **Catatan:** `.stat-value` defaultnya `--foreground`. Warnai dengan `--secondary`/`--accent` hanya bila angka itu butuh penekanan makna (mis. delta positif).

### Animations
Hapus animasi dekoratif. Pertahankan hanya transisi fungsional yang singkat (≤200ms) dan selalu bungkus dengan `prefers-reduced-motion`.

| Class | Effect | Status |
|-------|--------|--------|
| `transition-colors` | Transisi warna pada hover/focus | **Disarankan** |
| `hover-lift` | translateY(-2px) halus | Pakai hemat |
| `animate-shimmer` | Gradient shimmer | Hanya untuk skeleton loading |
| `animate-pulse-brand` | Opacity pulse | **Dihindari** |
| `animate-float` | Vertical float | **Dihindari** |
| `animate-glow` | Box shadow glow | **Dihindari** |

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
}
```

> [!CAUTION]
> **Framer Motion Types:** Saat memakai `motion.div` dengan `variants` kustom, ketik eksplisit objek variants sebagai `Variants` dari `framer-motion`. Untuk easing kompleks gunakan numeric array (mis. `[0.16, 1, 0.3, 1]`) atau konstanta easing, bukan string literal, untuk menghindari build failure. Pada tema minimalist, batasi variants pada fade/slide singkat — hindari spring berlebihan.

### Theme Toggle
Gunakan `next-themes` atau provider serupa:
```tsx
import { useTheme } from 'next-themes';
const { setTheme } = useTheme();
setTheme('light'); // atau 'dark', 'system'
```

---

## 6. Advanced Layout Patterns

Pattern berikut tetap tersedia, tetapi versinya disederhanakan: ganti gradient dengan surface datar, kurangi border berwarna, dan andalkan spacing.

### Dashboard Preview Card Standard
Setiap card memiliki:
- **Bordered container** dengan background solid (bukan gradient).
- **Section header** dengan icon, title, dan badge netral.
- **List items** dengan pemisah tipis (`divide-y`) — hindari alternating warna jika tidak perlu.
- **Clickable rows** dengan satu hover state tenang (`hover:bg-muted/40 transition-colors cursor-pointer`).

**Section Header Pattern (flat):**
```tsx
<div className="px-3 py-2 bg-card border-b border-border">
    <h4 className="text-xs font-semibold flex items-center gap-1.5 text-foreground">
        <IconComponent className="h-3.5 w-3.5 text-muted-foreground" />
        SECTION TITLE
        <Badge variant="secondary" className="ml-auto text-[10px] h-4">Label</Badge>
    </h4>
</div>
```

> **Catatan:** Alternating row colors opsional dan default-nya **mati**. Pemisah garis tipis biasanya cukup untuk keterbacaan tabel data.

### Chart Section Standard
Chart section konsisten dengan dashboard card, versi tenang:
- **Card container** dengan border tipis dan background solid.
- **CardHeader** dengan icon, title, deskripsi singkat.
- **Legend items** dengan color indicator kecil; warna hanya pada indikator, teks tetap netral.

**Chart Layout Pattern:**
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    {/* Chart Area */}
    <div className="h-[220px] w-full" style={{ minHeight: 220, minWidth: 0 }}>
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
            {/* Recharts — palet warna terbatas, grid lines tipis */}
        </ResponsiveContainer>
    </div>

    {/* Legend List */}
    <ScrollArea className="h-[220px]">
        <div className="divide-y divide-border">
            {/* Map legend items, hover tenang, tanpa gradient */}
        </div>
    </ScrollArea>
</div>
```

> **Penting:** Pada chart, batasi palet ke `--secondary` dan `--accent` plus turunan `--muted`. Hindari rainbow palette; gunakan urutan warna yang konsisten lintas chart.

---

## 7. Best Practices & Accessibility

- **Gunakan CSS Variables:** Jangan hardcode warna. Pakai `className="bg-primary text-primary-foreground"`.
- **Dukung Dark Mode Native:** Pakai abstraksi warna semantik; hindari menulis `dark:bg-gray-900` berulang.
- **Audit "apakah perlu":** Sebelum menambah shadow/gradient/animasi, tanyakan apakah elemen tetap jelas tanpanya. Jika ya, hilangkan.
- **Satu aksen per view:** Jangan tampilkan sky-blue, emerald, dan amber sebagai blok besar bersamaan.
- **Keyboard & Focus:** Semua elemen interaktif harus terlihat saat di-focus.
  ```css
  *:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
  ```
- **Custom Scrollbar (tipis & netral):**
  ```css
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-thumb { background: hsl(var(--muted-foreground)/0.2); border-radius: 9999px; }
  ```

---

## 8. Agent Instructions
Saat agent otomatis membuat atau memodifikasi UI di repository:

1. **Default ke minimalist.** Pilih varian paling sederhana (flat surface, border tipis, tanpa animasi dekoratif) kecuali diminta sebaliknya.
2. **Deteksi & reuse** token, komponen, dan layout pattern yang ada. Jangan buat primitive baru tanpa kebutuhan nyata.
3. **Jangan hardcode** warna, spacing, atau font di komponen — tambahkan token dan map ke theme file proyek.
4. **Batasi aksen & motion.** Maksimal satu warna aksen aktif per view; animasi hanya untuk feedback fungsional dan selalu hormati `prefers-reduced-motion`.
5. **Hindari `glass`, `glow`, gradient, dan shadow bertumpuk** sebagai default. Gunakan hanya bila ada justifikasi eksplisit dan dokumentasikan alasannya.
6. **Hormati aksesibilitas:** validasi kontras warna, navigasi keyboard, dan penggunaan ARIA.
7. **Temukan path aset brand/logo kanonik** alih-alih mengasumsikan lokasi.
8. **Dokumentasikan** token, perubahan config, atau utility baru di theme file repo dan update README/design tokens docs.
9. **Tambahkan test minimal** atau visual snapshot untuk perubahan UI signifikan jika memungkinkan.