# PRD - Website Manajemen Keuangan Pribadi

**Nama proyek:** Website Manajemen Keuangan Pribadi  
**Jenis aplikasi:** Web application / personal finance dashboard  
**Frontend:** React + TypeScript + Vite + Tailwind CSS  
**Backend:** Express.js + TypeScript  
**ORM:** Drizzle ORM  
**Authentication:** Better Auth  
**Database:** PostgreSQL  
**API:** REST API berbasis JSON  
**Target:** MVP portofolio / website CRUD modern dengan fitur laporan keuangan

---

## 1. Overview

Website Manajemen Keuangan Pribadi adalah aplikasi web yang membantu pengguna mencatat, memantau, dan menganalisis kondisi keuangan pribadi. Pengguna dapat mencatat pemasukan, pengeluaran, transfer antar dompet, kategori transaksi, anggaran bulanan, serta melihat laporan keuangan dalam bentuk grafik dan ringkasan.

PRD ini menggunakan arsitektur **frontend dan backend terpisah**. Frontend dibuat menggunakan **React + TypeScript**, sedangkan backend dibuat menggunakan **Express.js + TypeScript**. Data disimpan pada **PostgreSQL** dan diakses melalui **Drizzle ORM**. Sistem login/register menggunakan **Better Auth**.

### Tujuan Produk

- Membantu pengguna mencatat pemasukan dan pengeluaran harian.
- Menampilkan saldo keuangan secara otomatis berdasarkan transaksi.
- Membantu pengguna memahami pola pengeluaran.
- Menyediakan laporan keuangan sederhana berbasis periode.
- Memberikan fitur anggaran agar pengguna dapat mengontrol pengeluaran bulanan.
- Menjadi project portofolio full-stack TypeScript yang rapi, modern, dan realistis.

### Target Pengguna

- Mahasiswa.
- Pekerja.
- Freelancer.
- Pengguna umum yang ingin mengatur keuangan pribadi.

### Scope MVP

Fokus MVP adalah aplikasi keuangan pribadi untuk satu user per akun. Setiap user hanya dapat melihat dan mengelola data miliknya sendiri. Fitur admin tidak dibuat pada versi awal.

---

## 2. Requirements

### 2.1 Functional Requirements

| Kode | Requirement |
|---|---|
| FR-01 | Pengguna dapat melakukan register, login, logout, dan mengelola sesi akun. |
| FR-02 | Pengguna dapat melihat dashboard ringkasan keuangan. |
| FR-03 | Pengguna dapat membuat, mengubah, dan menghapus dompet keuangan. |
| FR-04 | Pengguna dapat mencatat transaksi pemasukan. |
| FR-05 | Pengguna dapat mencatat transaksi pengeluaran. |
| FR-06 | Pengguna dapat mencatat transfer antar dompet. |
| FR-07 | Pengguna dapat membuat kategori transaksi. |
| FR-08 | Pengguna dapat mengubah dan menghapus kategori transaksi. |
| FR-09 | Pengguna dapat melihat daftar riwayat transaksi. |
| FR-10 | Pengguna dapat memfilter transaksi berdasarkan tanggal, bulan, kategori, dompet, dan tipe transaksi. |
| FR-11 | Sistem menghitung saldo setiap dompet secara otomatis. |
| FR-12 | Sistem menghitung total pemasukan, pengeluaran, dan saldo akhir. |
| FR-13 | Pengguna dapat membuat anggaran bulanan. |
| FR-14 | Sistem menampilkan status anggaran: aman, hampir habis, atau melebihi batas. |
| FR-15 | Sistem menampilkan laporan keuangan berdasarkan periode. |
| FR-16 | Sistem menampilkan grafik pemasukan dan pengeluaran. |
| FR-17 | Sistem menampilkan kategori pengeluaran terbesar. |
| FR-18 | Pengguna dapat export laporan ke PDF. |
| FR-19 | Pengguna dapat export laporan ke Excel. |
| FR-20 | Pengguna dapat mengubah profil dan preferensi tampilan sederhana. |

### 2.2 Non-Functional Requirements

| Kode | Requirement |
|---|---|
| NFR-01 | Website responsif dan nyaman digunakan pada desktop maupun mobile. |
| NFR-02 | Data setiap pengguna harus terpisah berdasarkan `user_id`. |
| NFR-03 | Semua form frontend dan request backend wajib memiliki validasi input. |
| NFR-04 | Authentication menggunakan Better Auth dan route privat harus dilindungi session middleware. |
| NFR-05 | API harus menggunakan format response JSON yang konsisten. |
| NFR-06 | Backend harus menggunakan TypeScript agar struktur data lebih aman dan mudah dipelihara. |
| NFR-07 | ORM menggunakan Drizzle ORM agar schema database dapat dikelola melalui kode TypeScript. |
| NFR-08 | Proses tambah, edit, hapus, dan filter transaksi harus cepat untuk data skala kecil sampai menengah. |
| NFR-09 | Konfigurasi sensitif seperti database URL dan secret key harus disimpan pada file `.env`. |
| NFR-10 | Struktur kode harus rapi, modular, dan mudah dikembangkan. |

---

## 3. Core Features

### 3.1 Authentication dengan Better Auth

Fitur authentication digunakan agar setiap pengguna memiliki ruang data sendiri.

Fitur utama:

- Register akun.
- Login.
- Logout.
- Session user.
- Proteksi halaman dashboard.
- Validasi email dan password.
- Middleware untuk melindungi API privat.

### 3.2 Dashboard Keuangan

Dashboard menjadi halaman utama setelah login. Halaman ini menampilkan kondisi keuangan secara ringkas.

Komponen dashboard:

- Total saldo semua dompet.
- Total pemasukan bulan ini.
- Total pengeluaran bulan ini.
- Sisa anggaran bulan ini.
- Grafik pemasukan dan pengeluaran.
- Daftar transaksi terbaru.
- Kategori pengeluaran terbesar.

### 3.3 Multi-Wallet / Dompet

Fitur ini membuat website lebih lengkap karena pengguna dapat memisahkan saldo berdasarkan sumber uang.

Contoh dompet:

- Cash.
- Bank.
- E-wallet.
- Tabungan.

Aksi yang tersedia:

- Tambah dompet.
- Edit dompet.
- Hapus dompet.
- Lihat saldo per dompet.

### 3.4 Manajemen Transaksi

Fitur transaksi digunakan untuk mencatat pemasukan, pengeluaran, dan transfer antar dompet.

Data transaksi:

- Tipe transaksi: income, expense, atau transfer.
- Dompet asal.
- Dompet tujuan untuk transfer.
- Kategori.
- Nominal.
- Tanggal transaksi.
- Catatan.

Aksi yang tersedia:

- Tambah transaksi.
- Edit transaksi.
- Hapus transaksi.
- Detail transaksi.
- Filter transaksi.

### 3.5 Kategori Transaksi

Kategori digunakan agar laporan keuangan lebih mudah dianalisis.

Contoh kategori pemasukan:

- Gaji.
- Freelance.
- Bonus.
- Hadiah.

Contoh kategori pengeluaran:

- Makanan.
- Transportasi.
- Belanja.
- Pendidikan.
- Tagihan.
- Hiburan.

### 3.6 Anggaran Bulanan

Pengguna dapat membuat batas pengeluaran per bulan. Sistem akan membandingkan total pengeluaran bulan berjalan dengan batas anggaran.

| Kondisi | Status |
|---|---|
| Pengeluaran di bawah 80% dari batas | Aman |
| Pengeluaran 80% sampai 100% dari batas | Hampir habis |
| Pengeluaran lebih dari batas | Melebihi anggaran |

### 3.7 Laporan dan Grafik

Laporan digunakan untuk melihat kondisi keuangan dalam periode tertentu.

Isi laporan:

- Total pemasukan.
- Total pengeluaran.
- Saldo akhir.
- Grafik pemasukan vs pengeluaran.
- Grafik pengeluaran berdasarkan kategori.
- Daftar transaksi berdasarkan periode.

### 3.8 Export Laporan

Pengguna dapat mengunduh laporan untuk dokumentasi pribadi.

Format export:

- PDF.
- Excel.

Isi file export:

- Nama pengguna.
- Periode laporan.
- Total pemasukan.
- Total pengeluaran.
- Saldo akhir.
- Daftar transaksi.

### 3.9 Profil dan Pengaturan

Fitur ini digunakan agar pengguna dapat mengatur informasi dasar akun.

Fitur pengaturan:

- Ubah nama.
- Ubah password melalui fitur akun/auth.
- Preferensi mata uang default.
- Mode tampilan terang/gelap sebagai fitur lanjutan.

---

## 4. User Flow

### 4.1 Flow Register dan Login

```mermaid
flowchart TD
    A[User membuka website] --> B[Pilih register atau login]
    B --> C[Input email dan password]
    C --> D[Frontend kirim request ke Better Auth]
    D --> E{Data valid?}
    E -- Ya --> F[Session dibuat]
    F --> G[Masuk ke dashboard]
    E -- Tidak --> H[Tampilkan pesan error]
    H --> C
```

### 4.2 Flow Tambah Transaksi

```mermaid
flowchart TD
    A[User masuk dashboard] --> B[Pilih menu transaksi]
    B --> C[Klik tambah transaksi]
    C --> D[Isi tipe, dompet, kategori, nominal, tanggal, dan catatan]
    D --> E[Klik simpan]
    E --> F[React kirim request ke Express API]
    F --> G[Express validasi request]
    G --> H{Valid?}
    H -- Ya --> I[Simpan transaksi dengan Drizzle ORM]
    I --> J[Hitung ulang saldo dan ringkasan]
    J --> K[Tampilkan pesan berhasil]
    H -- Tidak --> L[Tampilkan error validasi]
    L --> D
```

### 4.3 Flow Laporan Keuangan

```mermaid
flowchart TD
    A[User pilih menu laporan] --> B[Pilih periode laporan]
    B --> C[React request data ke Express API]
    C --> D[Express ambil transaksi dari PostgreSQL]
    D --> E[Sistem hitung pemasukan, pengeluaran, dan saldo]
    E --> F[React menampilkan tabel dan grafik]
    F --> G{User export?}
    G -- PDF --> H[Generate laporan PDF]
    G -- Excel --> I[Generate laporan Excel]
    G -- Tidak --> J[Selesai]
```

---

## 5. Architecture

Aplikasi menggunakan arsitektur **frontend dan backend terpisah**. Frontend React berjalan sebagai Single Page Application, sedangkan backend Express menyediakan REST API untuk authentication, transaksi, dompet, kategori, laporan, dan export data.

### 5.1 Diagram Arsitektur

```mermaid
flowchart LR
    A[User Browser] --> B[React TypeScript SPA]
    B --> C[API Client / Fetch Axios]
    C --> D[Express.js REST API]
    D --> E[Better Auth Middleware]
    D --> F[Controllers]
    F --> G[Services]
    G --> H[Drizzle ORM]
    H --> I[(PostgreSQL Database)]
```

### 5.2 Penjelasan Komponen

| Komponen | Fungsi |
|---|---|
| React TypeScript SPA | Menampilkan halaman dashboard, transaksi, dompet, kategori, laporan, dan pengaturan. |
| API Client | Mengatur request frontend ke backend. |
| Express.js REST API | Menyediakan endpoint untuk kebutuhan aplikasi. |
| Better Auth | Mengelola register, login, session, dan proteksi akses. |
| Controllers | Mengatur request dan response API. |
| Services | Menangani logika bisnis seperti perhitungan saldo, laporan, dan anggaran. |
| Drizzle ORM | Menghubungkan kode TypeScript dengan database PostgreSQL. |
| PostgreSQL | Menyimpan data user, dompet, transaksi, kategori, anggaran, dan pengaturan. |

### 5.3 Struktur Folder Frontend

```txt
frontend/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   ├── dashboard/
│   │   ├── forms/
│   │   └── charts/
│   ├── pages/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── wallets/
│   │   ├── transactions/
│   │   ├── categories/
│   │   ├── budgets/
│   │   ├── reports/
│   │   └── settings/
│   ├── lib/
│   │   ├── api.ts
│   │   ├── auth-client.ts
│   │   └── utils.ts
│   ├── hooks/
│   ├── types/
│   └── main.tsx
└── package.json
```

### 5.4 Struktur Folder Backend

```txt
backend/
├── src/
│   ├── app.ts
│   ├── server.ts
│   ├── auth.ts
│   ├── db/
│   │   ├── index.ts
│   │   └── schema.ts
│   ├── routes/
│   │   ├── wallet.routes.ts
│   │   ├── transaction.routes.ts
│   │   ├── category.routes.ts
│   │   ├── budget.routes.ts
│   │   └── report.routes.ts
│   ├── controllers/
│   ├── services/
│   │   ├── balance.service.ts
│   │   ├── budget.service.ts
│   │   └── report.service.ts
│   ├── middlewares/
│   ├── validations/
│   └── utils/
├── drizzle.config.ts
└── package.json
```

### 5.5 Endpoint API MVP

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/dashboard` | Mengambil ringkasan dashboard. |
| GET | `/api/wallets` | Mengambil daftar dompet. |
| POST | `/api/wallets` | Membuat dompet baru. |
| PUT | `/api/wallets/:id` | Mengubah dompet. |
| DELETE | `/api/wallets/:id` | Menghapus dompet. |
| GET | `/api/categories` | Mengambil daftar kategori. |
| POST | `/api/categories` | Membuat kategori baru. |
| PUT | `/api/categories/:id` | Mengubah kategori. |
| DELETE | `/api/categories/:id` | Menghapus kategori. |
| GET | `/api/transactions` | Mengambil riwayat transaksi dengan filter. |
| POST | `/api/transactions` | Membuat transaksi. |
| PUT | `/api/transactions/:id` | Mengubah transaksi. |
| DELETE | `/api/transactions/:id` | Menghapus transaksi. |
| GET | `/api/budgets` | Mengambil data anggaran. |
| POST | `/api/budgets` | Membuat anggaran. |
| GET | `/api/reports` | Mengambil laporan berdasarkan periode. |
| GET | `/api/reports/export/pdf` | Export laporan PDF. |
| GET | `/api/reports/export/excel` | Export laporan Excel. |

Catatan: endpoint authentication dikelola melalui Better Auth dan mengikuti konfigurasi route auth pada backend.

---

## 6. Sequence Diagram

### 6.1 Sequence Tambah Transaksi

```mermaid
sequenceDiagram
    actor User
    participant React as React Page
    participant API as API Client
    participant Express as Express Controller
    participant Service as Balance Service
    participant Drizzle as Drizzle ORM
    participant DB as PostgreSQL

    User->>React: Mengisi form transaksi
    React->>API: Submit form transaksi
    API->>Express: POST /api/transactions
    Express->>Express: Validasi session dan request
    Express->>Drizzle: Insert transaksi
    Drizzle->>DB: Simpan data transaksi
    DB-->>Drizzle: Data berhasil disimpan
    Express->>Service: Hitung saldo terbaru
    Service->>Drizzle: Ambil transaksi terkait user
    Drizzle->>DB: Query data transaksi
    DB-->>Service: Data transaksi
    Service-->>Express: Saldo terbaru
    Express-->>API: Response sukses
    API-->>React: Update state/query
    React-->>User: Tampilkan pesan berhasil
```

### 6.2 Sequence Cek Anggaran

```mermaid
sequenceDiagram
    actor User
    participant React as React Dashboard
    participant API as API Client
    participant Express as Dashboard Controller
    participant BudgetService as Budget Service
    participant Drizzle as Drizzle ORM
    participant DB as PostgreSQL

    User->>React: Membuka dashboard
    React->>API: Request dashboard data
    API->>Express: GET /api/dashboard
    Express->>BudgetService: Cek status anggaran bulan ini
    BudgetService->>Drizzle: Query budget dan expense
    Drizzle->>DB: Ambil data budget dan transaksi
    DB-->>Drizzle: Data budget dan transaksi
    Drizzle-->>BudgetService: Data hasil query
    BudgetService-->>Express: Status anggaran
    Express-->>API: Response dashboard
    API-->>React: Data dashboard
    React-->>User: Tampilkan ringkasan dan status anggaran
```

### 6.3 Sequence Export Laporan

```mermaid
sequenceDiagram
    actor User
    participant React as Report Page
    participant API as API Client
    participant Express as Report Controller
    participant Service as Report Service
    participant Exporter as PDF/Excel Exporter
    participant Drizzle as Drizzle ORM
    participant DB as PostgreSQL

    User->>React: Klik export laporan
    React->>API: Request export dengan periode
    API->>Express: GET /api/reports/export/pdf atau excel
    Express->>Service: Generate data laporan
    Service->>Drizzle: Ambil transaksi sesuai periode
    Drizzle->>DB: Query transaksi
    DB-->>Drizzle: Data transaksi
    Drizzle-->>Service: Data laporan
    Service-->>Express: Ringkasan laporan
    Express->>Exporter: Buat file PDF atau Excel
    Exporter-->>Express: File laporan
    Express-->>User: Download file laporan
```

---

## 7. Database Schema

Database utama menggunakan PostgreSQL. Schema aplikasi ditulis menggunakan Drizzle ORM pada file `backend/src/db/schema.ts`.

### 7.1 Tabel Authentication

Tabel authentication dikelola oleh Better Auth. Nama tabel dapat mengikuti konfigurasi Better Auth, misalnya tabel untuk user, session, account, dan verification. Data aplikasi seperti dompet, transaksi, kategori, dan anggaran wajib menyimpan `user_id` agar data setiap pengguna terpisah.

### 7.2 Tabel `wallets`

| Kolom | Tipe Data | Keterangan |
|---|---|---|
| id | uuid/text | Primary key |
| user_id | text | Relasi ke user auth |
| name | varchar | Nama dompet |
| type | varchar | cash, bank, e-wallet, savings |
| initial_balance | numeric(15,2) | Saldo awal |
| current_balance | numeric(15,2) | Saldo saat ini |
| is_active | boolean | Status aktif dompet |
| created_at | timestamp | Waktu dibuat |
| updated_at | timestamp | Waktu diperbarui |

### 7.3 Tabel `categories`

| Kolom | Tipe Data | Keterangan |
|---|---|---|
| id | uuid/text | Primary key |
| user_id | text | Relasi ke user auth |
| name | varchar | Nama kategori |
| type | varchar | income atau expense |
| icon | varchar nullable | Ikon kategori |
| color | varchar nullable | Warna kategori |
| created_at | timestamp | Waktu dibuat |
| updated_at | timestamp | Waktu diperbarui |

### 7.4 Tabel `transactions`

| Kolom | Tipe Data | Keterangan |
|---|---|---|
| id | uuid/text | Primary key |
| user_id | text | Relasi ke user auth |
| wallet_id | uuid/text | Dompet utama / dompet asal |
| to_wallet_id | uuid/text nullable | Dompet tujuan untuk transfer |
| category_id | uuid/text nullable | Relasi ke categories |
| type | varchar | income, expense, atau transfer |
| amount | numeric(15,2) | Nominal transaksi |
| description | text nullable | Catatan transaksi |
| transaction_date | date | Tanggal transaksi |
| created_at | timestamp | Waktu dibuat |
| updated_at | timestamp | Waktu diperbarui |

### 7.5 Tabel `budgets`

| Kolom | Tipe Data | Keterangan |
|---|---|---|
| id | uuid/text | Primary key |
| user_id | text | Relasi ke user auth |
| category_id | uuid/text nullable | Relasi ke kategori expense |
| month | integer | Bulan anggaran |
| year | integer | Tahun anggaran |
| limit_amount | numeric(15,2) | Batas anggaran |
| created_at | timestamp | Waktu dibuat |
| updated_at | timestamp | Waktu diperbarui |

### 7.6 Tabel `user_settings`

| Kolom | Tipe Data | Keterangan |
|---|---|---|
| id | uuid/text | Primary key |
| user_id | text | Relasi ke user auth |
| currency | varchar | Mata uang default, contoh IDR |
| theme | varchar | light atau dark |
| created_at | timestamp | Waktu dibuat |
| updated_at | timestamp | Waktu diperbarui |

### 7.7 Relasi Database

| Relasi | Keterangan |
|---|---|
| User has many Wallets | Satu user dapat memiliki banyak dompet. |
| User has many Categories | Satu user dapat memiliki banyak kategori. |
| User has many Transactions | Satu user dapat memiliki banyak transaksi. |
| User has many Budgets | Satu user dapat memiliki banyak anggaran. |
| Wallet has many Transactions | Satu dompet dapat digunakan pada banyak transaksi. |
| Category has many Transactions | Satu kategori dapat digunakan pada banyak transaksi. |

---

## 8. Tech Stack

### 8.1 Frontend

| Teknologi | Fungsi |
|---|---|
| React | Membuat tampilan frontend berbasis komponen. |
| TypeScript | Memberikan type safety pada komponen, props, dan API response. |
| Vite | Build tool frontend yang cepat untuk React. |
| Tailwind CSS | Styling cepat, modern, dan responsif. |
| React Router | Routing halaman frontend. |
| TanStack Query / Axios | Mengelola request API dan cache data. |
| React Hook Form + Zod | Mengelola form dan validasi frontend. |
| Recharts / Chart.js | Menampilkan grafik laporan keuangan. |
| Lucide Icons | Ikon untuk menu dan komponen UI. |

### 8.2 Backend

| Teknologi | Fungsi |
|---|---|
| Node.js | Runtime JavaScript untuk backend. |
| Express.js | Framework backend untuk membuat REST API. |
| TypeScript | Membuat kode backend lebih aman dan mudah dirawat. |
| Better Auth | Mengelola register, login, session, dan proteksi auth. |
| Drizzle ORM | ORM TypeScript untuk mengelola query dan schema database. |
| Drizzle Kit | Membuat dan menjalankan migration database. |
| Zod | Validasi request body dan query parameter. |
| CORS | Mengatur akses frontend ke backend. |
| Dotenv | Mengelola konfigurasi environment. |

### 8.3 Database

| Teknologi | Fungsi |
|---|---|
| PostgreSQL | Database utama aplikasi. |
| Neon / Supabase / PostgreSQL VPS | Opsi hosting database. |

### 8.4 Export dan Utility

| Teknologi | Fungsi |
|---|---|
| PDFKit / Puppeteer | Membuat laporan PDF. |
| ExcelJS | Membuat laporan Excel. |
| Day.js / date-fns | Mengelola format tanggal dan periode laporan. |

### 8.5 Deployment

| Bagian | Opsi Deployment |
|---|---|
| Frontend | Vercel, Netlify, atau VPS. |
| Backend | Render, Railway, Fly.io, atau VPS. |
| Database | Neon, Supabase PostgreSQL, Railway PostgreSQL, atau VPS. |
| Repository | GitHub. |

---

## 9. Acceptance Criteria & Roadmap

### 9.1 Acceptance Criteria

| Fitur | Kriteria Selesai |
|---|---|
| Authentication | User dapat register, login, logout, session terbaca, dan tidak dapat membuka dashboard tanpa login. |
| Dashboard | Dashboard menampilkan saldo, pemasukan, pengeluaran, grafik, dan transaksi terbaru sesuai data user login. |
| Dompet | User dapat tambah, edit, hapus, dan melihat saldo setiap dompet. |
| Transaksi | User dapat tambah, edit, hapus income, expense, dan transfer. |
| Kategori | User dapat mengelola kategori pemasukan dan pengeluaran. |
| Anggaran | User dapat membuat anggaran bulanan dan melihat status pemakaian anggaran. |
| Laporan | User dapat memilih periode dan melihat ringkasan pemasukan, pengeluaran, saldo, dan grafik. |
| Export | User dapat mengunduh laporan dalam format PDF dan Excel. |
| Keamanan Data | User hanya bisa melihat data miliknya sendiri melalui validasi session dan filter `user_id`. |

### 9.2 MVP Roadmap

| Phase | Fitur | Prioritas |
|---|---|---|
| Phase 1 | Setup monorepo/frontend-backend, React TS, Express TS, Tailwind, PostgreSQL, Drizzle | P1 |
| Phase 2 | Setup Better Auth, protected route frontend, protected API backend | P1 |
| Phase 3 | Dashboard, dompet, dan kategori | P1 |
| Phase 4 | CRUD transaksi income dan expense | P1 |
| Phase 5 | Transfer antar dompet dan perhitungan saldo | P2 |
| Phase 6 | Filter transaksi, laporan, dan grafik | P2 |
| Phase 7 | Anggaran bulanan | P3 |
| Phase 8 | Export PDF dan Excel | P3 |
| Phase 9 | Dark mode, settings, dan polishing UI | P4 |

### 9.3 Future Enhancement

Fitur yang dapat ditambahkan setelah MVP selesai:

- Upload bukti transaksi.
- Import transaksi dari file CSV.
- Reminder tagihan bulanan.
- Recurring transaction.
- Target tabungan.
- Dashboard insight otomatis.
- Progressive Web App agar nyaman dibuka dari handphone.
- Notifikasi email untuk pengingat budget atau tagihan.

---

## Kesimpulan

Website Manajemen Keuangan Pribadi ini akan dikembangkan menggunakan **React + TypeScript + Express.js + Drizzle ORM + Better Auth + PostgreSQL**. Stack ini cocok untuk project full-stack TypeScript karena frontend dan backend sama-sama menggunakan TypeScript, sehingga struktur data antar sisi aplikasi lebih mudah dijaga.

Fokus utama MVP adalah authentication, dashboard, manajemen dompet, manajemen kategori, transaksi pemasukan/pengeluaran/transfer, anggaran bulanan, laporan, grafik, dan export laporan. Dengan tambahan fitur multi-wallet dan budget planner, website ini terlihat lebih lengkap dibanding website CRUD biasa.
