# Bekal Hidup — Angular + Express + Sequelize + Midtrans

Aplikasi asuransi perjalanan dengan Angular 18, Express.js, Sequelize + PostgreSQL, autentikasi customer, portal admin terpisah, CRM, dan alur pembelian polis melalui Midtrans Snap.

## Arsitektur

```text
Customer
   ↓
Angular 18
   ↓ HTTP / JSON
Express.js
   ├── Auth / Google OAuth
   ├── CRM API
   └── Payment API
          ↓
     Midtrans Snap
          ↓ status terverifikasi
     Create Policy

Express.js
   ↓
Sequelize ORM
   ↓
PostgreSQL
```

## Role

Project hanya memiliki dua role:

- `customer` — portal nasabah.
- `admin` — CRM internal.

Tidak ada role agent.

## Portal

### Customer

```text
http://localhost:4200/
http://localhost:4200/login
http://localhost:4200/register
http://localhost:4200/produk
```

Checkout hanya dapat dibuka customer yang sudah login:

```text
http://localhost:4200/checkout/:slug
```

### Administrator

```text
http://localhost:4200/admin/login
```

Admin tidak ditampilkan di navbar customer dan menggunakan layout sendiri.

## Akun nasabah

Sebelum membeli polis, customer harus melengkapi profil nasabah dan minimal satu ahli waris. Portal akun menyediakan ringkasan akun, profil, polis, riwayat pembayaran, dan ubah kata sandi. CRM admin juga menampilkan status kelengkapan profil customer.

## Alur pembelian polis

Pembelian tidak lagi membuat polis secara langsung dari tombol produk.

```text
Pilih produk
   ↓
Login customer
   ↓
Checkout
   ↓
Isi data pemegang polis + perjalanan
   ↓
POST /api/payments/create
   ↓
Server menentukan nominal dari katalog internal
   ↓
Server meminta Snap Token ke Midtrans
   ↓
Customer membayar melalui Snap
   ↓
Server verifikasi status ke Midtrans
   ↓
Jika status settlement/capture valid
   ↓
PaymentOrder = paid
   ↓
Policy dibuat dan diaktifkan
```

Frontend tidak menentukan apakah pembayaran benar-benar sukses. Polis hanya dibuat oleh backend setelah status transaksi diverifikasi dari Midtrans.

## Setup Midtrans Sandbox

Buat/login akun Midtrans dan gunakan Sandbox terlebih dahulu.

Dokumentasi resmi:

```text
https://docs.midtrans.com/docs/snap-snap-integration-guide
https://docs.midtrans.com/reference/snap-js
```

Ambil Sandbox `Client Key` dan `Server Key` dari Midtrans Dashboard → Settings → Access Keys.

Isi `server/.env`:

```env
MIDTRANS_DEMO_MODE=true
MIDTRANS_IS_PRODUCTION=false
MIDTRANS_SERVER_KEY=SB-Mid-server-xxxxxxxxxxxxxxxx
MIDTRANS_CLIENT_KEY=SB-Mid-client-xxxxxxxxxxxxxxxx
```

`MIDTRANS_SERVER_KEY` hanya boleh berada di backend. Jangan masukkan Server Key ke Angular.

### Webhook Midtrans

Untuk production/staging yang dapat diakses internet, atur Payment Notification URL di Midtrans ke:

```text
https://domain-anda.com/api/payments/notification/midtrans
```

Saat development menggunakan `localhost`, Midtrans tidak dapat mengirim webhook langsung ke komputer lokal. Karena itu checkout juga memiliki tombol/callback untuk memanggil endpoint server:

```text
POST /api/payments/:orderId/sync
```

Endpoint tersebut meminta status canonical langsung ke Midtrans. Untuk pengujian webhook lokal penuh, gunakan tunnel HTTPS seperti ngrok atau Cloudflare Tunnel.

## Backend

Buat database PostgreSQL bernama `bekal_hidup`, lalu:

```bash
cd server
cp .env.example .env
npm install
npm run db:reset
npm run dev
```

`db:reset` membuat ulang schema melalui Sequelize dan kemudian menjalankan seeder CRM. Jangan jalankan pada database production yang sudah berisi data penting.

API berjalan di:

```text
http://localhost:3000
```

Health check:

```text
GET http://localhost:3000/api/health
```

## Frontend

Terminal lain dari root project:

```bash
npm install
npm start
```

Frontend:

```text
http://localhost:4200
```

## Sequelize models

- `User`
- `Beneficiary`
- `Policy`
- `PaymentOrder`
- `Claim`
- `Contact`
- `PremiQuote`
- `Activity`

`PaymentOrder` menyimpan order Midtrans, status transaksi, payment type, nominal, detail perjalanan, dan relasi ke polis yang diterbitkan.

## CRM Admin

Menu CRM:

- Dashboard
- Nasabah
- Polis
- Pembayaran
- Klaim
- Leads / Kontak

Dashboard menampilkan antara lain:

- jumlah customer
- polis aktif
- transaksi paid/pending
- revenue transaksi paid
- klaim terbuka
- leads baru
- pembayaran terbaru
- klaim terbaru
- leads terbaru

Sidebar desktop menggunakan tinggi viewport. Area akun dan tombol logout tetap berada di bawah sidebar dan tidak ikut terdorong oleh panjang konten halaman.

## Database dan seeding

PostgreSQL development menggunakan database `bekal_hidup` (default port `5432`).

Seed berisi data CRM agar halaman admin tidak kosong:

- 1 administrator
- 12 customer dengan profil lengkap
- 12 ahli waris
- 18 polis
- 14 transaksi pembayaran dengan status campuran
- 12 klaim
- 12 leads/kontak
- 10 estimasi premi historis
- activity log klaim

Jalankan:

```bash
cd server
npm run seed
```

Reset seluruh database development:

```bash
npm run db:reset
```

`db:reset` menghapus database development. Jangan digunakan pada database penting.

### Import melalui pgAdmin

File siap import tersedia di:

```text
pgadmin/bekal_hidup_pgadmin.sql
```

Langkah singkat:

1. pgAdmin → Databases → Create → Database → nama `bekal_hidup`.
2. Buka database `bekal_hidup` → Query Tool.
3. Open File → pilih `pgadmin/bekal_hidup_pgadmin.sql`.
4. Execute.
5. Refresh `Schemas → public → Tables`.

File SQL tersebut membuat schema PostgreSQL dan mengisi data demo CRM. File ini bersifat destruktif karena melakukan `DROP TABLE/TYPE IF EXISTS` sebelum membuat ulang schema. Gunakan hanya untuk database development/demo.

Untuk aplikasi normal, Anda juga dapat membiarkan Sequelize membuat tabel dan seeder mengisi data dengan `npm run db:reset`.

### Admin seed

```text
URL      : http://localhost:4200/admin/login
Email    : admin@bekalhidup.co.id
Password : Admin123!
```

### Customer seed

```text
URL      : http://localhost:4200/login
Email    : sari.dewi@example.com
Password : Nasabah123!
```

## Google OAuth

Authorized JavaScript origin development:

```text
http://localhost:4200
```

Client ID harus sama pada:

```text
server/.env
src/environments/environment.ts
```

Google Login hanya untuk customer. Administrator login melalui `/admin/login`.

## Environment backend

Contoh lengkap:

```env
PORT=3000
JWT_SECRET=ganti-dengan-secret-yang-panjang
CORS_ORIGIN=http://localhost:4200
GOOGLE_CLIENT_ID=xxxxxxxx.apps.googleusercontent.com
DB_HOST=localhost
DB_PORT=5432
DB_NAME=bekal_hidup
DB_USER=postgres
DB_PASSWORD=postgres
DB_SSL=false
DB_LOGGING=false

MIDTRANS_DEMO_MODE=true
MIDTRANS_IS_PRODUCTION=false
MIDTRANS_SERVER_KEY=SB-Mid-server-xxxxxxxxxxxxxxxx
MIDTRANS_CLIENT_KEY=SB-Mid-client-xxxxxxxxxxxxxxxx
```

## Desain UI

- Tidak menggunakan background hitam.
- Brand utama tetap merah dan biru Panin Dai-ichi Life.
- Kuning/gold `#FFD100` dikembalikan sebagai accent.
- Proteksi Perjalanan Sehat kembali menggunakan identitas kuning/gold seperti desain awal.
- Logo navbar, footer, admin login, dan sidebar menggunakan logo Panin Dai-ichi Life dari `public/assets/images/logo.jpg`.
- Kalkulator premi di hero homepage dihapus.
