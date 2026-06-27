# Personal Finance Backend

Backend MVP untuk Website Manajemen Keuangan Pribadi.

## Database

Backend saat ini menggunakan MySQL. Database dikonfigurasi melalui `DATABASE_URL` di `.env`.

Contoh format `DATABASE_URL`:
```txt
DATABASE_URL=mysql://root:password@127.0.0.1:3306/manajemen_keuangan
```

## Soft Delete

Endpoint `DELETE` untuk wallet, kategori, transaksi, dan budget tidak menghapus row secara permanen. Backend hanya mengisi kolom `deleted_at`, lalu data tersebut disembunyikan dari response API dan perhitungan dashboard/report. Row tetap bisa dilihat di database untuk audit atau restore manual.

Catatan: `npm run db:seed` tetap me-reset akun demo dan data demo agar state development bersih.

## Setup

```bash
cd backend
npm install
cp .env.example .env
npm run db:migrate
npm run db:seed
npm run dev
```

Pastikan `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, dan `FRONTEND_URL` sudah diisi di `.env`.

## Demo Seed

Jalankan seed setelah migrate:

```bash
npm run db:seed
```

Seed akan membuat ulang akun demo berikut beserta wallet, kategori, transaksi, budget, dan settings:

```txt
Email: ilham@keuanganku.com
Password: password123
```

Data demo dibuat untuk bulan berjalan dengan pemasukan dan pengeluaran yang cukup seimbang agar dashboard, budget, dan grafik laporan terlihat jelas.

## Auth

Better Auth tersedia di `/api/auth/*`.

Contoh register:

```bash
curl -i -X POST http://localhost:8000/api/auth/sign-up/email \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Aris\",\"email\":\"aris@example.com\",\"password\":\"password123\"}"
```

Contoh login:

```bash
curl -i -X POST http://localhost:8000/api/auth/sign-in/email \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"aris@example.com\",\"password\":\"password123\"}"
```

Simpan cookie session dari response login untuk request private.

## Private API Examples

```bash
curl http://localhost:8000/api/wallets -H "Cookie: better-auth.session_token=..."
```

```bash
curl -X POST http://localhost:8000/api/wallets \
  -H "Content-Type: application/json" \
  -H "Cookie: better-auth.session_token=..." \
  -d "{\"name\":\"Bank BCA\",\"type\":\"bank\",\"initial_balance\":5000000,\"is_active\":true}"
```

```bash
curl -X POST http://localhost:8000/api/categories \
  -H "Content-Type: application/json" \
  -H "Cookie: better-auth.session_token=..." \
  -d "{\"name\":\"Gaji\",\"type\":\"income\",\"icon\":\"Cardholder\",\"color\":\"bg-emerald-500\"}"
```

```bash
curl "http://localhost:8000/api/reports?startDate=2026-06-01&endDate=2026-06-30" \
  -H "Cookie: better-auth.session_token=..."
```

## Endpoints

- `GET /api/health`
- `GET /api/dashboard`
- `GET/POST/PUT/DELETE /api/wallets`
- `GET/POST/PUT/DELETE /api/categories`
- `GET/POST/PUT/DELETE /api/transactions`
- `GET/POST/PUT/DELETE /api/budgets`
- `GET/PUT /api/settings`
- `GET /api/reports`
- `GET /api/reports/export/pdf`
- `GET /api/reports/export/excel`
