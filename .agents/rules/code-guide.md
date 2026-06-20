---
trigger: manual
---

# Next.js App Router: Code Guide & Best Practices

Panduan ini menetapkan standar arsitektur untuk proyek Next.js (App Router). Fokus utama adalah pemisahan tanggung jawab (Separation of Concerns) di mana direktori `app/` murni untuk *routing* dan komposisi halaman, sementara semua elemen UI dipisahkan ke dalam ekosistem komponen yang modular dan dapat digunakan kembali.

## 1. Struktur Direktori Utama

Gunakan struktur berbasis fitur (feature-based) di dalam direktori `components/` untuk menjaga skalabilitas seiring bertambahnya kompleksitas aplikasi.

```text
src/
├── app/                      # MURNI UNTUK ROUTING: page.tsx, layout.tsx, loading.tsx, route.ts
│   ├── jobs/                 # Folder route untuk pekerjaan
│   │   ├── [id]/page.tsx
│   │   └── page.tsx
│   └── layout.tsx
├── components/               # SEMUA UI COMPONENT BERADA DI SINI
│   ├── ui/                   # Komponen atomic/dasar (Button, Input, Card, Modal) - cth: shadcn/ui
│   ├── layouts/              # Komponen struktural (Header, Footer, PageLayout)
│   ├── shared/               # Komponen global reusable (ThemeToggle, SectionTooltip)
│   ├── provider/             # React Context Providers
│   ├── jobs/                 # Fitur Jobs (Table, Form, Shared components)
│   └── applications/         # Fitur Applications (Profile Modal, Tabs, XAI Insights)
├── actions/                  # Next.js Server Actions (Mutasi data server-side)
├── services/                 # Fungsi pemanggilan API eksternal (fetchers/Axios)
├── hooks/                    # Reusable React hooks (Client-side)
├── schemas/                  # Skema validasi (Zod)
├── types/                    # Shared TypeScript types/interfaces
├── lib/                      # Utilitas murni & konfigurasi (cn, client config)
└── utils/                    # Helper functions modular (cv-formatters, pipeline-helpers)
```

## 2. Aturan Direktori `app/` (The Golden Rule)

**Dilarang mendeklarasikan komponen UI langsung di dalam file `app/.../page.tsx` atau `layout.tsx`.**

File di dalam `app/` (Server Components secara default) hanya boleh bertanggung jawab untuk:
1. Membaca URL parameters (`params`, `searchParams`).
2. Melakukan *data fetching* dari database atau API internal/eksternal.
3. Menangani meta tags (SEO).
4. Melemparkan (passing) data tersebut ke komponen dari direktori `components/`.

**Contoh `app/profile/page.tsx` (Benar):**
```tsx
import { getUserProfile } from "@/services/user.service";
import { ProfileView } from "@/components/user-settings/profile-view";

export default async function ProfilePage() {
  // 1. Data Fetching (Server-side)
  const user = await getUserProfile();

  // 2. Passing data ke UI Component
  return <ProfileView user={user} />;
}
```

## 3. Prinsip Modularitas Komponen (Studi Kasus: CV Profile Modal)

Untuk UI yang kompleks (seperti Modal Profil dengan banyak tab), **pecah komponen menjadi bagian-bagian yang lebih kecil dan terisolasi**. Jangan menumpuk ratusan baris kode dalam satu file.

**Struktur File untuk Modular CV Profile Modal:**
```text
src/components/applications/
├── cv-profile-modal.tsx      # Entry point (menyatukan semua bagian)
├── tab-nav.tsx               # Navigasi tab di dalam modal
├── shared/                   # Komponen kecil yang hanya digunakan di folder ini
│   ├── circular-score.tsx
│   └── decision-status-badge.tsx
└── tabs/                     # Direktori khusus konten setiap tab
    ├── overview-tab.tsx
    ├── analytics-tab.tsx
    ├── interview-tab.tsx
    └── capability-tab.tsx
```

**Implementasi Kode:**

*`cv-profile-modal.tsx` (Wrapper Modal & State Tab):*
```tsx
"use client";

import { Tabs, TabsContent } from "@/components/ui/tabs";
import { TabNav } from "./tab-nav";
import { OverviewTab } from "./tabs/overview-tab";
import { AnalyticsTab } from "./tabs/analytics-tab";
// ... import tab lainnya

export function CVProfileModal({ isOpen, onClose, applicationId }) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl">
        <Tabs defaultValue="overview">
          <TabNav />
          <div className="flex-1 overflow-y-auto">
            <TabsContent value="overview">
              <OverviewTab applicationId={applicationId} />
            </TabsContent>
            {/* ... render tab lainnya */}
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
```

## 4. Konvensi Penamaan (Naming Conventions)

- **Folder**: `kebab-case` (contoh: `user-settings/`, `billing-tab/`).
- **File Komponen**: `kebab-case` diakhiri dengan `.tsx` (contoh: `profile-modal.tsx`).
- **Nama Komponen**: `PascalCase` (contoh: `export function ProfileModal()`).
- **Server Actions**: Gunakan prefix kerja, `camelCase` (contoh: `updateUserProfile`).
- **Hooks**: Gunakan awalan `use`, `camelCase` (contoh: `useAuthSession`).
- **Types/Interfaces**: `PascalCase` (contoh: `UserProfileResponse`).

## 5. Client vs Server Components

Next.js App Router secara default menggunakan **Server Components**. Gunakan direktif `"use client"` **hanya** pada leaf components (komponen di ujung pohon render) ketika Anda membutuhkan:
- Interaktivitas pengguna (`onClick`, `onChange`).
- React Hooks (`useState`, `useEffect`, `useRef`).
- Browser APIs (`window`, `localStorage`).

**Aturan Praktis:** Buat pembungkus komponen interaktif sekecil mungkin. Jangan jadikan seluruh layout `"use client"` hanya karena satu tombol yang membutuhkan interaksi.

## 6. Manajemen State & Mutasi Data (Server Actions)

- **Local State**: Gunakan `useState` / `useReducer`.
- **Global State**: Gunakan **Zustand** untuk *client state* yang harus dibagikan lintas halaman/komponen.
- **Server Mutations**: Gunakan **Next.js Server Actions** (direktori `actions/`) untuk operasi POST/PUT/DELETE, dipadukan dengan `useFormState` atau `useTransition` di sisi klien.

> [!NOTE]
> **Server Actions** sangat krusial jika Next.js digunakan sebagai fullstack framework tanpa backend terpisah (misalnya langsung ke database melalui Prisma atau Supabase). Namun, jika ada backend API terpisah (Python/Go), Server Actions tetap berguna sebagai "Proxy" untuk menangani otentikasi atau `revalidatePath` di sisi server Next.js.

**Contoh Pola Mutasi (Server Action):**
```ts
// src/actions/user.actions.ts
"use server";

import { revalidatePath } from "next/cache";

export async function updateUsername(formData: FormData) {
  const newName = formData.get("name") as string;
  // Langsung ke DB jika fullstack, atau fetch ke backend API
  await db.user.update({ where: { id: 1 }, data: { name: newName } });
  
  // Revalidate cache agar UI langsung terupdate
  revalidatePath("/profile"); 
}
```

## 7. TypeScript & Validasi Data (Zod)

- Hindari penggunaan tipe `any`. Gunakan tipe data yang eksplisit.
- Selalu gunakan **Zod** untuk memvalidasi input pengguna (Form) dan response API external. Letakkan di folder `schemas/`.
- Gunakan `z.infer` untuk menghasilkan tipe TypeScript dari skema Zod guna memastikan konsistensi (Single Source of Truth).

```ts
// src/schemas/user.schema.ts
import { z } from "zod";

export const UserProfileSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter"),
  email: z.string().email("Format email tidak valid"),
});

export type UserProfileInput = z.infer<typeof UserProfileSchema>;
```

## 8. Pendekatan Styling

- Gunakan **Tailwind CSS** untuk penataan gaya (utility-first).
- Untuk logika kelas yang dinamis dan kompleks, wajib menggunakan utilitas `cn()` (kombinasi `clsx` dan `tailwind-merge`) yang disimpan di `src/lib/utils.ts`.

```tsx
import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "danger";
}

export function Button({ variant = "primary", className, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "px-4 py-2 rounded-md font-medium transition-colors",
        variant === "primary" && "bg-blue-600 text-white hover:bg-blue-700",
        variant === "danger" && "bg-red-600 text-white hover:bg-red-700",
        className // Memungkinkan override dari parent
      )}
      {...props}
    />
  );
}
```

## 9. Alur Kerja Pengembangan Fitur (Feature Workflow)

Setiap kali Anda membuat fitur baru, ikuti urutan ini:
1. **Definisikan Skema & Tipe**: Buat skema Zod di `schemas/` dan tipe TS di `types/`.
2. **Siapkan Utilitas modular**: Buat helper functions di `utils/` (misal: formatters, status helpers).
3. **Bangun Komponen UI Modular**: Buat kerangka UI di `components/[nama-fitur]/`, pisahkan sub-komponen ke folder `tabs/` atau `shared/` jika kompleks.
4. **Bangun Server Actions / Fetcher**: Buat fungsi pengambil atau pengubah data di `services/` atau `actions/`.
5. **Integrasikan di `app/`**: Buat file `page.tsx` untuk mengambil data server dan mengirimkannya sebagai *props* ke UI utama fitur tersebut.
6. **Tambahkan Interaktivitas**: Hubungkan dengan aksi pengguna menggunakan hooks.