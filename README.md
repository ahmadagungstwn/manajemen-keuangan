# KeuanganKu - Aplikasi Manajemen Keuangan Personal Modern

**KeuanganKu** adalah aplikasi web manajemen keuangan pribadi berdesain premium yang membantu pengguna mengelola dompet, mencatat transaksi, mengendalikan anggaran bulanan, serta menganalisis kesehatan finansial secara real-time.

---

## ✨ Fitur Utama

- **📊 Dashboard Keuangan Interaktif**: Ringkasan saldo aktif, total pemasukan, pengeluaran, pos tabungan, bagian tren arus kas (10 hari terakhir), dan proporsi kategori terbesar berbasis Recharts.
- **💳 Multi-Wallet Management**: Kelola berbagai sumber dana (Cash Tunai, Rekening Bank, E-Wallet GoPay/OVO, dan Pos Tabungan Masa Depan).
- **🏷️ Kategori Transaksi Kustom**: Pengelompokan jenis transaksi pemasukan dan pengeluaran dengan indikator warna aksen dan ikon fleksibel.
- **📝 Riwayat Transaksi Lengkap**: Pencarian instan, filter tipe/dompet/kategori/tanggal, tampilan tabel responsif di desktop dan card list di tampilan mobile HP.
- **🎯 Batas Anggaran Bulanan (Budgets)**: Kontrol pengeluaran per kategori dengan indikator progres visual (Aman, Peringatan 80%, Melebihi Batas).
- **📑 Laporan & Ekspor Data**: Rekapitulasi transaksi lengkap dengan fitur **Cetak Dokumen PDF** dan **Ekspor CSV**.
- **🤖 AI Financial Assistant Chatbot**: Widget asisten cerdas yang terintegrasi di pojok kanan bawah untuk memberikan saran finansial instan.
- **🌓 Mode Terang & Gelap**: Sistem antarmuka visual berbasis **Deep Teal** brand palette dengan kontras tinggi (WCAG AA accessibility) dan tema visual terkalibrasi.

---

## 🛠️ Teknologi & Stack

### **Frontend**
- **Framework**: React 19 + TypeScript + Vite 8
- **Routing**: React Router v7
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`) & Phosphor Icons (`@phosphor-icons/react`)
- **Grafik & Visual**: Recharts 2.x
- **Notifikasi Modal**: SweetAlert2

### **Backend**
- **Runtime**: Node.js + Express v5
- **ORM & Database**: Drizzle ORM + MySQL 2
- **Autentikasi**: Better-Auth
- **Validasi Schema**: Zod
- **Dokumen Generator**: PDFKit & ExcelJS

---

## 📁 Struktur Direktori Proyek

```text
manajemen keuangan/
├── frontend/                 # Kode Aplikasi Client (React + Vite)
│   ├── src/
│   │   ├── components/       # Komponen UI Shared (Header, Sidebar, AIChat, dll)
│   │   ├── contexts/         # React Context State Management (AppContext)
│   │   ├── pages/            # Halaman Rute (Dashboard, Wallets, Transactions, dll)
│   │   ├── types/            # Definisi Interface TypeScript
│   │   ├── index.css         # Custom Styling & Tailwind v4 Theme Tokens
│   │   └── App.tsx           # Router Config Utama
│   ├── package.json
│   └── vite.config.ts
│
├── backend/                  # Kode Server API (Node.js + Express)
│   ├── src/
│   │   ├── config/           # Konfigurasi Environment & Server
│   │   ├── db/               # Schema Drizzle ORM & Script Database Seed
│   │   ├── routes/           # REST API Endpoint Endpoints
│   │   └── server.ts         # Entrypoint Express Server
│   ├── drizzle.config.ts
│   └── package.json
│
├── .gitignore                # Aturan Pengabaian Git Root
└── README.md                 # Dokumentasi Proyek
```

---

## 🚀 Panduan Memulai (Getting Started)

### **Prasyarat**
- **Node.js**: v18.x atau yang lebih baru
- **MySQL Database**: Server MySQL aktif (port 3306)

---

### **1. Setup Backend**

1. Masuk ke direktori backend:
   ```bash
   cd backend
   ```

2. Install dependensi backend:
   ```bash
   npm install
   ```

3. Buat file `.env` di dalam folder `backend/` dan sesuaikan URL database MySQL:
   ```env
   DATABASE_URL=mysql://root:@127.0.0.1:3306/manajemen_keuangan
   BETTER_AUTH_SECRET=your-32-character-secret-key-here
   BETTER_AUTH_URL=http://localhost:8000
   FRONTEND_URL=http://localhost:5173
   PORT=8000
   NODE_ENV=development
   ```

4. Jalankan migrasi dan generator database:
   ```bash
   npm run db:generate
   npm run db:migrate
   ```

5. **(Opsional) Seed Data Demo Keuangan**:
   ```bash
   npm run db:seed
   ```

6. Jalankan server backend dalam mode pengembangan:
   ```bash
   npm run dev
   ```
   Server backend akan berjalan di `http://localhost:8000`.

---

### **2. Setup Frontend**

1. Masuk ke direktori frontend:
   ```bash
   cd ../frontend
   ```

2. Install dependensi frontend:
   ```bash
   npm install
   ```

3. Jalankan server dev Vite:
   ```bash
   npm run dev
   ```
   Aplikasi frontend dapat diakses di `http://localhost:5173`.

---

## 🔑 Akun Demo (Default Seed User)

Jika Anda menjalankan `npm run db:seed`, Anda dapat langsung login dengan akun berikut:
- **Email**: `ilham@keuanganku.com`
- **Password**: `password123`

---

## 📄 Lisensi

Proyek ini dikembangkan secara privat untuk keperluan manajemen keuangan pribadi.
