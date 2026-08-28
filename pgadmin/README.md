# Import Bekal Hidup ke pgAdmin

File `bekal_hidup_pgadmin.sql` berisi **schema PostgreSQL + data demo CRM**.

## Cara import

1. Jalankan PostgreSQL dan buka pgAdmin.
2. Klik kanan **Databases → Create → Database...**.
3. Isi nama database: `bekal_hidup`.
4. Pilih database `bekal_hidup`, lalu buka **Tools → Query Tool**.
5. Klik **Open File** dan pilih `bekal_hidup_pgadmin.sql`.
6. Klik **Execute**.
7. Refresh **Schemas → public → Tables**.

Data demo yang terisi mencakup admin, customer, profil customer, ahli waris, polis, pembayaran, klaim, leads, estimasi premi, dan activity log.

> File SQL ini melakukan DROP pada tabel/type Bekal Hidup sebelum membuat ulang schema. Gunakan hanya pada database development/demo.

## Koneksi backend

Salin `server/.env.example` menjadi `server/.env`, lalu sesuaikan:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=bekal_hidup
DB_USER=postgres
DB_PASSWORD=password-postgres-anda
DB_SSL=false
```

Kemudian:

```bash
cd server
npm install
npm run dev
```

Jika database diisi dari file SQL, tidak perlu menjalankan `npm run db:reset` lagi.
