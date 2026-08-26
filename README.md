# Bekal Hidup — Panin Dai-ichi Life Travel Insurance

Aplikasi web asuransi perjalanan "Bekal Hidup", dibangun dengan Angular 18 (standalone
components) dan Tailwind CSS. Styling & konten mengikuti desain terbaru (referensi
`Website_Asuransi_Perjalanan.zip`): tema warna merah/biru/kuning Panin Dai-ichi Life,
font Poppins (heading) + Plus Jakarta Sans (body), dan 4 produk baru — Pandai, Sehat,
Xpress, Bunda.

## Struktur Halaman

- `/` — Homepage: hero + kalkulator premi, banner 4 produk, grid produk, keunggulan
  ("Mengapa Memilih Panin Dai-ichi Life"), 4 langkah pembelian, testimoni, CTA.
- `/produk` — Tab pemilih produk + panel detail (highlight manfaat, tabel rincian
  manfaat, keunggulan, syarat & ketentuan) dan tabel perbandingan lengkap 4 produk.
  Bisa diakses langsung ke produk tertentu: `/produk?pilih=sehat`.
- `/klaim` — Kenapa klaim di sini nyaman, kanal kontak klaim, 4 langkah pengajuan,
  dokumen yang diperlukan, dan formulir klaim (reactive form + validasi).
- `/tentang` — Statistik, cerita perusahaan, nilai, dan linimasa.
- `/kontak` — Kanal kontak dan formulir pesan (reactive form + validasi).

## Struktur Kode

```
src/app/
  core/
    product.model.ts        # interface Product, ProductHighlight, CoverageRow, ComparisonRow
    products.service.ts      # data 4 produk + tabel perbandingan (single source of truth)
  shared/
    navbar/                  # navigasi atas, logo, responsive + mobile menu
    footer/                  # footer navy sesuai desain
  pages/
    home/
    produk/
    klaim/
    tentang/
    kontak/
  app.routes.ts
  app.config.ts
  app.component.*            # shell: navbar + router-outlet + footer

public/assets/images/
  logo.jpg                   # logo Panin Dai-ichi Life
  banner-produk.jpg          # banner gabungan 4 produk
```

Token desain (warna, radius, font) ada di `tailwind.config.js`:
- `primary` (#E31E24 merah), `secondary` (#0066B3 biru), `accent` (#FFD100 kuning),
  `sky` (#1BB3E8), `navy` (#0d1a2e)
- `font-display` → Poppins (dipakai di semua heading via class `font-display`)
- default sans → Plus Jakarta Sans

## Menjalankan Secara Lokal

Butuh Node.js ≥ 22.22.3 (Angular CLI 18 mensyaratkan ini).

```bash
npm install
npm start
```

Buka `http://localhost:4200`.

## Build Produksi

```bash
npm run build
```

Hasil build ada di folder `dist/bekal-hidup`.

## Catatan

- Formulir "Hitung Premi" (home), formulir klaim, dan formulir kontak menggunakan
  `ReactiveFormsModule` dengan validasi dasar. Submit saat ini baru simulasi sukses di
  sisi client — sambungkan ke API backend Anda di method `submitPremiForm()`,
  `submitClaim()`, dan `submitContact()` pada masing-masing komponen.
- Data 4 produk (harga, manfaat, warna, tabel rincian) terpusat di `ProductsService`,
  ubah di satu tempat untuk mengubah seluruh halaman yang menampilkannya.
