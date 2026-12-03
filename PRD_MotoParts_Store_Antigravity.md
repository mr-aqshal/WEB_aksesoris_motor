# PRODUCT REQUIREMENTS DOCUMENT (PRD)

# MotoParts Store — Website E-Commerce Sparepart & Aksesori Motor

**Versi:** 1.0  
**Tanggal:** 3 Desember 2026  
**Status:** Draft siap dijadikan acuan implementasi  
**Platform:** Responsive Web Application  
**Target pasar:** Indonesia  
**Model bisnis:** Single-vendor / satu toko milik sendiri

---

## 1. Ringkasan Proyek

MotoParts Store adalah website e-commerce untuk menjual sparepart dan aksesori sepeda motor. Website harus memungkinkan pelanggan melakukan seluruh proses belanja secara mandiri, dari mencari produk sampai membayar dan melacak pengiriman.

Pengalaman belanja boleh mengambil inspirasi dari marketplace seperti Tokopedia dan Shopee, tetapi website ini **bukan marketplace multi-seller**. Hanya ada satu toko, satu pemilik/admin utama, dan satu atau beberapa lokasi stok milik toko sendiri.

Sistem harus memiliki:
- Etalase produk dan kategori.
- Pencarian dan filter produk.
- Informasi kompatibilitas sparepart dengan merek/model/tahun motor.
- Keranjang dan checkout.
- Perhitungan ongkos kirim melalui Biteship API.
- Pembayaran online melalui Midtrans Snap.
- Pengelolaan pesanan, stok, dan pengiriman dari dashboard admin.
- Pelacakan pesanan dan resi.

Prioritas utama adalah membuat MVP yang benar-benar dapat digunakan untuk transaksi nyata, bukan sekadar tampilan atau prototype.

## 2. Tujuan Produk

1. Menyediakan toko online yang bisa dibuka melalui desktop maupun HP.
2. Memudahkan pelanggan menemukan sparepart yang cocok untuk motornya.
3. Mengotomatisasi proses checkout, pembayaran, penghitungan ongkir, dan pencatatan pesanan.
4. Memudahkan pemilik toko mengelola produk, harga, stok, pesanan, dan pengiriman.
5. Mengurangi ketergantungan pada pencatatan pesanan manual melalui chat.

### Indikator keberhasilan MVP

- Pelanggan dapat menyelesaikan pembelian dari awal sampai akhir tanpa bantuan admin.
- Pembayaran berhasil terverifikasi melalui notifikasi server Midtrans.
- Ongkos kirim dihitung berdasarkan alamat tujuan, berat produk, dan layanan kurir yang tersedia.
- Admin dapat memperbarui stok dan status pesanan.
- Resi dan status pengiriman dapat dilihat pelanggan.
- Sistem tidak membuat pembayaran ganda, pesanan ganda, atau stok negatif saat menerima notifikasi berulang.
- Seluruh halaman penting nyaman digunakan pada layar HP.

## 3. Asumsi dan Batasan

Gunakan asumsi berikut selama implementasi kecuali pemilik toko memberikan instruksi yang berbeda:

- Toko hanya memiliki satu pemilik dan satu bisnis penjual.
- Target pengiriman awal adalah wilayah Indonesia.
- Mata uang seluruh transaksi adalah Rupiah (IDR).
- Zona waktu aplikasi adalah Asia/Jakarta.
- Bahasa utama adalah Bahasa Indonesia.
- Lokasi asal pengiriman berasal dari alamat gudang/toko yang diatur admin.
- Produk berupa barang fisik, bukan produk digital.
- Setiap produk wajib memiliki harga, SKU, berat dalam gram, stok, dan minimal satu foto sebelum bisa dipublikasikan.
- Website dibuat sebagai responsive web; aplikasi Android/iOS native tidak termasuk MVP.
- Pemilik toko bertanggung jawab membuat akun merchant Midtrans dan Biteship serta memasukkan API key sendiri.
- Integrasi produksi hanya dapat diaktifkan setelah akun layanan eksternal disetujui dan kredensial live tersedia.

## 4. Target Pengguna dan Hak Akses

### 4.1 Pengunjung

Pengunjung yang belum login dapat:
- Melihat halaman utama, kategori, katalog, detail produk, dan informasi toko.
- Melakukan pencarian dan filter.
- Menambahkan produk ke keranjang.
- Melanjutkan checkout sebagai guest dengan mengisi nama, nomor HP, email (opsional bila tidak dibutuhkan provider), dan alamat lengkap.

### 4.2 Pelanggan

Pelanggan dapat:
- Mendaftar, login, dan logout.
- Mengelola profil dan beberapa alamat pengiriman.
- Melihat riwayat pesanan.
- Melakukan checkout.
- Membayar pesanan.
- Melihat status pembayaran dan pengiriman.
- Mengajukan permintaan bantuan/komplain kepada admin.

Akun pelanggan tidak boleh menjadi syarat untuk sekadar melihat produk. Guest checkout tetap disediakan agar proses pembelian tidak terlalu panjang. Pesanan guest dapat ditelusuri melalui kode pesanan dan nomor HP/email yang sesuai.

### 4.3 Admin / Pemilik Toko

Admin memiliki akses untuk:
- Login melalui halaman admin yang terlindungi.
- Melihat ringkasan penjualan dan pesanan.
- Membuat, mengubah, mengarsipkan, dan menghapus produk sesuai aturan relasi data.
- Mengatur kategori, merek, varian, dan kompatibilitas motor.
- Mengatur stok dan melihat riwayat perubahan stok.
- Melihat detail pesanan dan status pembayaran.
- Membuat pesanan pengiriman melalui integrasi Biteship setelah pembayaran terkonfirmasi.
- Melihat resi dan memperbarui/memuat status pengiriman.
- Mengatur alamat asal pengiriman, kontak toko, biaya/aturan promo, serta konten halaman toko.
- Melihat laporan pesanan dan penjualan.

Tidak perlu membuat role multi-admin yang kompleks pada MVP. Siapkan struktur yang memungkinkan penambahan role di kemudian hari.

## 5. Ruang Lingkup Fitur

### 5.1 Fitur MVP — Wajib selesai

#### A. Beranda

- Header dengan logo/nama toko, kolom pencarian, akun, dan ikon keranjang.
- Navigasi kategori sparepart dan aksesori.
- Banner promosi yang dapat diatur admin.
- Bagian produk terbaru, produk pilihan, dan produk promo.
- Informasi singkat tentang toko, pengiriman, dan layanan pelanggan.
- Footer berisi kontak, kebijakan, dan tautan media sosial.

#### B. Katalog, Pencarian, dan Filter

- Katalog produk dalam bentuk grid kartu.
- Pencarian berdasarkan nama produk, SKU, merek, nomor part, atau kata kunci.
- Filter kategori, merek, rentang harga, ketersediaan stok, dan kompatibilitas motor.
- Pengurutan berdasarkan terbaru, harga termurah, harga tertinggi, dan produk terlaris jika data penjualan tersedia.
- Pagination atau load more untuk katalog yang panjang.
- Tampilkan kondisi stok: tersedia, stok terbatas, atau habis.

#### C. Detail Produk

Setiap halaman detail produk menampilkan:
- Foto utama dan galeri foto.
- Nama produk, harga, harga promo bila ada, SKU, dan stok.
- Deskripsi, spesifikasi, bahan/kondisi, serta informasi garansi bila berlaku.
- Berat barang dalam gram.
- Merek produk dan nomor part jika ada.
- Informasi kompatibilitas: merek motor, model/tipe, dan tahun produksi yang didukung.
- Pilihan varian seperti warna, ukuran, atau tipe jika produk memilikinya.
- Jumlah pembelian dengan batas stok tersedia.
- Tombol Tambah ke Keranjang dan Beli Sekarang.
- Produk terkait.

Penting: data kompatibilitas harus berasal dari data yang dimasukkan admin. Jangan membuat klaim bahwa produk cocok dengan motor tertentu apabila datanya belum tersedia.

#### D. Keranjang Belanja

- Menampilkan foto, nama, varian, harga satuan, jumlah, subtotal, dan total sementara.
- Pelanggan dapat mengubah kuantitas atau menghapus item.
- Kuantitas tidak boleh melebihi stok yang tersedia.
- Harga dan stok wajib divalidasi ulang di server ketika checkout, bukan hanya mengandalkan data browser.
- Keranjang guest disimpan dengan session/cookie yang aman; keranjang pelanggan tersimpan pada akun.

#### E. Checkout

Checkout harus dibuat dalam alur yang ringkas dan jelas:

1. Isi nama penerima dan nomor HP.
2. Isi alamat pengiriman: provinsi, kota/kabupaten, kecamatan/area, kode pos, alamat lengkap, dan catatan kurir.
3. Sistem menghitung total berat berdasarkan kuantitas setiap barang.
4. Sistem meminta pilihan layanan pengiriman yang tersedia melalui Biteship API.
5. Pelanggan memilih kurir/layanan dan melihat estimasi biaya kirim yang dikembalikan provider.
6. Tampilkan ringkasan barang, subtotal, diskon (jika ada), ongkir, dan total akhir.
7. Pelanggan menyetujui syarat pembelian dan melanjutkan pembayaran.

Semua nilai harga, ongkir, diskon, dan total akhir harus dihitung/ divalidasi kembali di backend. Jangan mempercayai total yang dikirim dari JavaScript/browser.

#### F. Pembayaran Online — Midtrans Snap

- Gunakan Midtrans Snap dengan tampilan pembayaran hosted popup atau redirect.
- Metode pembayaran mengikuti metode yang diaktifkan dan disetujui di akun merchant Midtrans, misalnya Virtual Account, QRIS, e-wallet, dan kartu.
- Buat transaksi dari backend menggunakan server key yang disimpan di environment variable.
- Simpan order ID internal, Midtrans transaction ID, status, total, metode, waktu transaksi, dan referensi yang diperlukan.
- Sediakan halaman status pembayaran: menunggu, berhasil, gagal, kedaluwarsa, atau dibatalkan.
- Integrasikan HTTP notification/webhook Midtrans.
- Validasi signature notification dan cocokkan order ID, gross amount, serta status transaksi.
- Notifikasi berulang harus diproses secara idempotent; pembayaran yang sama tidak boleh diproses dua kali.
- Jangan pernah mengubah pesanan menjadi PAID hanya berdasarkan redirect atau parameter dari browser.
- Sediakan sandbox mode untuk pengujian sebelum live mode.

#### G. Pesanan dan Pelacakan

- Pelanggan memiliki halaman daftar pesanan dan detail pesanan.
- Tampilkan kode pesanan, tanggal, barang, total, status pembayaran, kurir, nomor resi, dan status pengiriman.
- Tampilkan tautan pelacakan jika provider/kurir menyediakan.
- Status pengiriman dapat diperbarui dari Biteship API dan disimpan agar halaman tidak selalu memanggil API setiap kali dibuka.
- Sediakan tombol refresh tracking dengan pembatasan frekuensi agar request API tidak berlebihan.
- Admin dapat melihat semua pesanan, memfilter status/tanggal, dan membuka detail pesanan.

#### H. Pengelolaan Pengiriman — Biteship API

- Simpan alamat origin/pickup toko pada pengaturan admin.
- Gunakan Rates API untuk mendapatkan pilihan tarif berdasarkan area asal, area tujuan, berat, dan dimensi bila dibutuhkan.
- Tampilkan layanan kurir yang benar-benar dikembalikan API; jangan membuat daftar tarif atau estimasi sendiri.
- Setelah pembayaran terkonfirmasi, admin/sistem membuat shipment/order pengiriman melalui Orders API sesuai alur dan kuota Biteship yang tersedia pada akun.
- Simpan provider ID, courier, service, biaya kirim, shipment/order ID, tracking number/resi, dan status.
- Untuk paket Starter, jika pencetakan label melalui API website belum tersedia pada akun, admin dapat mencetak label melalui dashboard Biteship. Jangan mengasumsikan Shipping Label API tersedia di Starter; naik ke Grow hanya jika pemilik membutuhkan pemanggilan fitur label langsung dari website.
- Tangani error API dengan pesan yang bisa dipahami admin dan jangan membuat pesanan pembayaran menjadi gagal hanya karena layanan kurir sedang bermasalah.
- Jika pembuatan pengiriman gagal setelah pembayaran berhasil, pesanan tetap berstatus sudah dibayar dan masuk antrean tindakan admin untuk dicoba kembali.
- API key disimpan di server, tidak boleh dikirim ke browser.
- Mulai dari kurir yang tersedia dan diaktifkan pada akun Biteship. Jangan mengunci aplikasi hanya pada satu kurir.

#### I. Dashboard Admin

Dashboard minimal memiliki menu:

1. Ringkasan.
2. Produk.
3. Kategori.
4. Merek produk.
5. Data motor dan kompatibilitas.
6. Stok/inventori.
7. Pesanan.
8. Pengiriman.
9. Promo sederhana (opsional untuk MVP jika jadwal memungkinkan).
10. Pengaturan toko.

Ringkasan dashboard menampilkan jumlah pesanan baru, pesanan menunggu pembayaran, pesanan dibayar, pesanan dikirim, total penjualan, dan produk stok rendah.

#### J. Halaman Informasi

Buat halaman:
- Tentang toko.
- Kontak dan bantuan.
- Cara pemesanan.
- Kebijakan pengiriman.
- Kebijakan retur/penukaran.
- Syarat dan ketentuan.
- Kebijakan privasi.

Teks kebijakan awal harus mudah diedit dari file konten atau dashboard. Beri placeholder bagi pemilik toko untuk memasukkan identitas, alamat, nomor kontak, dan kebijakan toko yang benar. Jangan mengarang data legal usaha.

### 5.2 Fitur Tahap Lanjutan — Jangan menghambat MVP

- Wishlist/favorit.
- Ulasan dan rating produk hanya untuk pembeli terverifikasi.
- Voucher dan kode promo dengan batas pemakaian.
- COD apabila diaktifkan dan operasional toko sudah siap.
- Notifikasi WhatsApp otomatis.
- Program poin/loyalitas.
- Rekomendasi produk berdasarkan tipe motor.
- Pembanding produk.
- Multi-gudang dan multi-admin.
- Retur/refund otomatis melalui API.
- Laporan analitik lebih lengkap.

Jangan mengimplementasikan fitur tahap lanjutan sebelum checkout, pembayaran, stok, dan pengiriman MVP stabil.

## 6. Kategori Awal Produk

Gunakan kategori yang bisa diubah admin, dengan contoh data awal berikut:

- Oli dan Pelumas.
- Aki dan Kelistrikan.
- Rem dan Kaki-kaki.
- Rantai, Gear, dan CVT.
- Ban dan Velg.
- Lampu dan Aksesori Elektrik.
- Spion dan Handle.
- Body dan Cover.
- Aksesori Touring.
- Perawatan dan Perkakas.

Jangan mengunci kategori di dalam kode. Admin harus dapat menambah, mengubah, mengurutkan, dan menonaktifkan kategori.

## 7. Data Produk dan Kompatibilitas

Setiap produk sebaiknya memiliki kolom:

- id
- name
- slug
- sku (unik)
- category_id
- brand_id
- part_number (opsional)
- description
- specifications (opsional)
- condition (baru, bekas jika nantinya diizinkan)
- product_type (original, aftermarket, universal)
- purchase_price (hanya admin, opsional)
- selling_price
- sale_price (opsional)
- stock
- reserved_stock
- weight_gram
- length_cm, width_cm, height_cm (opsional tetapi dianjurkan untuk barang besar)
- warranty_information
- is_active / publication_status
- created_at dan updated_at

Foto produk disimpan sebagai file di storage yang aman dan hanya nama/path file yang dicatat di database. Validasi tipe dan ukuran file upload.

Kompatibilitas motor sebaiknya memakai tabel relasi, bukan hanya teks bebas, supaya bisa difilter. Contoh entitas:
- MotorcycleBrand: Honda, Yamaha, Suzuki, Kawasaki, dan merek lain.
- MotorcycleModel: model/tipe motor.
- MotorcycleYear: tahun atau rentang tahun yang didukung.
- ProductFitment: relasi produk dengan model/tahun motor.

Nama merek dan tipe motor di atas hanya contoh. Admin yang menentukan daftar final sesuai katalog sebenarnya.

## 8. Alur Bisnis Utama

### 8.1 Alur pembelian

1. Pengunjung membuka website.
2. Pengunjung mencari produk atau memilih kategori/tipe motor.
3. Pengunjung membuka detail produk dan memilih varian bila ada.
4. Pengunjung menambah produk ke keranjang.
5. Pengunjung membuka checkout dan memasukkan alamat penerima.
6. Backend menghitung ulang harga, stok, dan berat.
7. Backend meminta tarif pengiriman kepada Biteship.
8. Pelanggan memilih kurir/layanan.
9. Backend membuat order internal berstatus PENDING_PAYMENT serta reservasi stok sementara.
10. Backend meminta token/URL Snap kepada Midtrans.
11. Pelanggan menyelesaikan pembayaran di halaman Midtrans.
12. Midtrans mengirim notification ke webhook aplikasi.
13. Backend memverifikasi notifikasi, memperbarui payment dan order secara aman, serta mengonfirmasi stok hanya satu kali.
14. Pengiriman dibuat melalui Biteship sesuai alur integrasi akun.
15. Nomor resi dan status pengiriman disimpan.
16. Pelanggan melihat progres pesanan dari halaman akun/guest tracking.

### 8.2 Aturan stok dan pembayaran

- Gunakan database transaction dan row locking untuk operasi stok penting.
- Terapkan reservasi stok sementara untuk order yang menunggu pembayaran.
- Waktu kedaluwarsa reservasi harus konsisten dengan batas pembayaran yang diatur pada Midtrans.
- Ketika pembayaran kedaluwarsa/dibatalkan, lepaskan reserved stock satu kali.
- Ketika pembayaran sukses, konversi reservasi menjadi stok terjual satu kali.
- Buat proses aman untuk notifikasi webhook berulang dan notifikasi yang datang tidak berurutan.
- Jika stok tidak dapat dipenuhi karena kondisi tidak normal, jangan diam-diam mengonfirmasi pesanan. Catat insiden dan tampilkan tindakan yang diperlukan admin.

### 8.3 Kegagalan layanan eksternal

- Jika Biteship tidak tersedia saat pelanggan meminta ongkir, tampilkan pesan bahwa tarif belum dapat dimuat dan sediakan tombol coba lagi.
- Jangan membuat ongkir perkiraan yang seolah-olah merupakan tarif resmi.
- Jika Midtrans gagal membuat transaksi, pertahankan pesanan sebagai belum dibayar dan tampilkan langkah coba lagi.
- Jika Midtrans sudah mengonfirmasi pembayaran tetapi Biteship gagal, jangan batalkan pembayaran. Tampilkan pesanan pada antrean admin untuk dibuatkan pengiriman kembali.
- Catat pesan error teknis di log server tanpa menampilkan secret atau informasi sensitif kepada pelanggan.

## 9. Status Pesanan

Pisahkan status order, payment, dan shipment agar tidak saling membingungkan.

### Order status
- PENDING_PAYMENT
- PAID
- PROCESSING
- SHIPPED
- COMPLETED
- CANCELLED
- NEEDS_ADMIN_REVIEW

### Payment status
- PENDING
- SETTLEMENT / CAPTURE (sesuaikan mapping notifikasi Midtrans)
- FAILED
- EXPIRED
- CANCELLED
- REFUNDED

### Shipment status
- NOT_CREATED
- READY_TO_SHIP
- BOOKED
- PICKED_UP
- IN_TRANSIT
- DELIVERED
- FAILED
- RETURNED

Mapping status provider ke status internal harus dibuat dalam satu service/helper yang mudah diuji. Jangan mengandalkan teks status yang datang dari browser.

## 10. Rekomendasi Arsitektur dan Teknologi

Gunakan arsitektur monolith Laravel agar lebih mudah dikembangkan dan dipelihara oleh satu pemilik.

| Layer | Pilihan |
|---|---|
| Backend | Laravel versi stabil yang kompatibel dengan hosting dan paket terkait |
| UI | Laravel Blade |
| CSS | Tailwind CSS |
| Interaksi UI | Alpine.js seperlunya |
| Database | MySQL |
| Authentication | Laravel authentication starter kit yang masih terawat |
| Payment | Midtrans Snap SDK/API resmi |
| Shipping | Biteship REST API |
| Asset build | Vite |
| Version control | Git + GitHub |
| Testing | PHPUnit atau Pest, sesuai setup Laravel |

Jangan membuat backend terpisah dengan Node.js atau microservices untuk MVP. Jangan menggunakan localStorage sebagai sumber kebenaran harga, stok, pembayaran, dan total pesanan.

Gunakan service class terpisah agar integrasi mudah diuji dan diganti:
- `PaymentGatewayService` atau `MidtransService`.
- `ShippingService` atau `BiteshipService`.
- `CartService`.
- `InventoryService`.
- `OrderService`.

Gunakan interface/adaptor jika berguna, tetapi jangan membuat abstraksi berlebihan.

## 11. Struktur Halaman

### Halaman publik

- `/` — Beranda.
- `/products` — Katalog.
- `/products/{slug}` — Detail produk.
- `/categories/{slug}` — Produk per kategori.
- `/search` — Hasil pencarian.
- `/cart` — Keranjang.
- `/checkout` — Checkout.
- `/payment/finish` — Hasil/redirect pembayaran.
- `/orders/track` — Pencarian pesanan guest.
- `/orders/{order_code}` — Detail pesanan dengan otorisasi yang aman.
- `/about` — Tentang toko.
- `/contact` — Kontak.
- `/policies/*` — Halaman kebijakan.

### Halaman pelanggan

- `/account` — Profil.
- `/account/addresses` — Alamat.
- `/account/orders` — Riwayat pesanan.
- `/account/orders/{order_code}` — Detail dan tracking pesanan.

### Halaman admin

- `/admin/login`
- `/admin/dashboard`
- `/admin/products`
- `/admin/categories`
- `/admin/brands`
- `/admin/motorcycles`
- `/admin/inventory`
- `/admin/orders`
- `/admin/shipments`
- `/admin/settings`

Route admin harus dilindungi middleware authorization. Menyembunyikan menu admin dari pelanggan saja tidak cukup.

## 12. Rancangan Database Awal

Buat migration dan relasi minimal untuk tabel berikut. Nama tabel boleh mengikuti konvensi Laravel.

- users
- customer_addresses
- categories
- brands
- products
- product_images
- product_variants (jika dibutuhkan)
- motorcycle_brands
- motorcycle_models
- motorcycle_years atau rentang tahun pada relasi
- product_fitments
- carts
- cart_items
- orders
- order_items
- payments
- shipments
- inventory_movements
- coupons (jika fitur promo masuk MVP)
- reviews (tahap lanjutan)
- store_settings

Gunakan foreign key, index, unique constraint, decimal untuk nominal Rupiah (jangan float untuk uang), dan timestamp yang sesuai. Simpan snapshot nama produk, SKU, harga, varian, dan berat pada `order_items`, supaya riwayat order tidak berubah ketika data katalog diedit.

Jangan menyimpan nomor kartu, CVV, password payment gateway, atau API secret di database sebagai teks biasa. Data pembayaran sensitif ditangani provider.

## 13. Integrasi dan Konfigurasi Environment

Buat `.env.example` yang berisi nama variabel berikut tanpa nilai rahasia:

```env
APP_NAME="MotoParts Store"
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://localhost
APP_TIMEZONE=Asia/Jakarta

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=moto_parts_store
DB_USERNAME=root
DB_PASSWORD=

MIDTRANS_IS_PRODUCTION=false
MIDTRANS_SERVER_KEY=
MIDTRANS_CLIENT_KEY=

BITESHIP_API_KEY=
BITESHIP_BASE_URL=

STORE_NAME="MotoParts Store"
STORE_PHONE=
STORE_EMAIL=
STORE_ORIGIN_ADDRESS=
```

Sesuaikan nama variabel dan konfigurasi dengan SDK/API resmi yang benar-benar digunakan. Jangan commit file `.env` ke GitHub. Jangan menuliskan API key di JavaScript frontend, screenshot, log, README publik, atau source control.

Buat dokumentasi konfigurasi untuk:
- Pembuatan akun dan pengambilan Midtrans sandbox/live keys.
- Pengaturan URL notification/webhook Midtrans.
- Pembuatan akun dan API key Biteship.
- Pengaturan origin/pickup address dan kurir yang aktif.
- Pengaturan database lokal Laragon/XAMPP.
- Build asset dan deployment ke hosting.

## 14. Keamanan

Minimal harus diterapkan:
- Password di-hash dengan mekanisme Laravel.
- CSRF protection untuk form yang relevan.
- Server-side validation untuk semua input.
- Authorization untuk seluruh route admin dan data pelanggan.
- Proteksi IDOR: pelanggan tidak boleh melihat order milik orang lain hanya dengan mengganti ID/URL.
- Eloquent/query parameter binding; hindari raw SQL yang tidak aman.
- Escape output untuk mencegah XSS.
- Rate limit untuk login, pencarian berat, checkout, dan endpoint sensitif.
- Verifikasi signature webhook Midtrans.
- Idempotency pada pemrosesan pembayaran, stok, dan pembuatan order pengiriman.
- HTTPS untuk production.
- API key dan secret hanya berada di environment server.
- Validasi file upload, ukuran, dan ekstensi/MIME type.
- Backup database terjadwal dan prosedur restore yang diuji.
- Jangan tampilkan stack trace, SQL error, API secret, atau detail internal ketika production.
- Simpan log aktivitas penting admin dan perubahan stok.

## 15. Kualitas Tampilan dan UX

Arah visual:
- Nuansa otomotif modern, rapi, dan profesional.
- Palet awal: hitam/charcoal, putih/abu terang, dan aksen merah atau oranye. Warna dapat diubah setelah identitas brand ditentukan.
- Jangan meniru logo, layout persis, atau identitas visual Tokopedia/Shopee. Ambil inspirasi pola belanja yang familiar saja.
- Mobile-first: navigasi, pencarian, kartu produk, keranjang, dan checkout harus nyaman dipakai dengan satu tangan.
- Gunakan foto produk yang jelas dan konsisten.
- Tombol aksi, status stok, total pembayaran, dan status pesanan harus mudah terlihat.
- Sediakan skeleton/loading state, empty state, dan pesan error yang jelas.
- Jangan menggunakan alert browser untuk semua interaksi; gunakan toast, dialog konfirmasi, dan feedback UI yang konsisten.
- Pastikan kontras teks dan ukuran tombol cukup untuk aksesibilitas dasar.

## 16. SEO dan Performa

- URL produk dan kategori menggunakan slug yang mudah dibaca.
- Set title dan meta description pada halaman penting.
- Gunakan sitemap dan robots.txt.
- Optimalkan ukuran foto produk dan gunakan lazy loading pada gambar non-kritis.
- Gunakan pagination untuk katalog.
- Tambahkan canonical URL bila diperlukan.
- Pastikan halaman tidak mengirim query database berulang yang tidak perlu.
- Cache data katalog/kategori yang aman untuk di-cache; jangan cache status pembayaran/stock secara sembarangan.

## 17. Pengujian dan Acceptance Criteria

MVP belum boleh dianggap selesai hanya karena halaman dapat dibuka. Jalankan pengujian berikut.

### Storefront
- [ ] Beranda, kategori, pencarian, dan detail produk berfungsi.
- [ ] Filter kompatibilitas motor dan kategori menghasilkan data yang benar.
- [ ] Produk habis tidak bisa dibeli.
- [ ] Foto produk dapat diunggah admin dan tampil di halaman publik.
- [ ] Website berfungsi di layar desktop dan HP.

### Keranjang dan checkout
- [ ] Tambah, ubah jumlah, dan hapus produk berfungsi.
- [ ] Harga dan stok divalidasi di backend.
- [ ] Berat total dihitung dari item dan kuantitas.
- [ ] Ongkir berasal dari response Biteship, bukan angka hardcode.
- [ ] Total akhir dihitung ulang di backend.
- [ ] Form alamat menampilkan validasi yang jelas.

### Pembayaran
- [ ] Midtrans sandbox dapat membuat transaksi.
- [ ] Simulasi pembayaran sukses mengubah status dengan benar.
- [ ] Simulasi pending, gagal, batal, dan kedaluwarsa ditangani.
- [ ] Webhook dengan signature salah ditolak.
- [ ] Webhook duplikat tidak menggandakan pengurangan stok atau membuat shipment ganda.
- [ ] Redirect browser tanpa webhook sukses tidak membuat pesanan dianggap lunas.

### Pengiriman
- [ ] Biteship Rates API dapat memberikan pilihan tarif jika rute dan layanan tersedia.
- [ ] Berat dan alamat dikirim sesuai format API.
- [ ] Pengiriman dapat dibuat setelah pembayaran valid.
- [ ] Resi/nomor tracking disimpan dan dapat dilihat pelanggan.
- [ ] Kegagalan Biteship tidak menghapus status pembayaran yang sudah sukses.

### Admin dan keamanan
- [ ] Admin dapat CRUD produk, kategori, merek, kompatibilitas, dan stok.
- [ ] Admin dapat melihat pesanan dan mengelola pengiriman.
- [ ] Pelanggan tidak dapat membuka halaman admin.
- [ ] Pelanggan A tidak dapat melihat data pesanan pelanggan B.
- [ ] Tidak ada API key di repository atau browser bundle.
- [ ] Backup dan restore database diuji.

### Production readiness
- [ ] Semua konfigurasi live menggunakan HTTPS.
- [ ] `APP_DEBUG=false`.
- [ ] Database production telah dimigrasikan dengan aman.
- [ ] Midtrans production notification URL sudah benar.
- [ ] Biteship live API key dan alamat origin sudah benar.
- [ ] Transaksi uji end-to-end dilakukan dengan nominal yang disepakati dan dicatat.
- [ ] Pemilik toko menerima panduan singkat untuk tambah produk, mengubah stok, memproses order, dan mengecek pembayaran.

## 18. Tahapan Implementasi di Antigravity

Kerjakan secara bertahap. Jangan meminta agent membuat seluruh aplikasi dalam satu perubahan besar.

### Tahap 0 — Analisis dan rencana
- Baca seluruh PRD.
- Periksa folder/workspace yang sedang terbuka sebelum mengubah apa pun.
- Buat `docs/PRD.md` dan `docs/IMPLEMENTATION_PLAN.md`.
- Buat `AGENTS.md` berisi arsitektur, aturan coding, perintah test, dan batas keamanan proyek.
- Tentukan versi Laravel dan dependency berdasarkan versi PHP/hosting yang ditargetkan.
- Tampilkan rencana dan risiko integrasi sebelum implementasi.

### Tahap 1 — Fondasi aplikasi
- Setup Laravel, MySQL, Vite, Tailwind, dan Alpine.js.
- Setup authentication dan role admin/customer.
- Buat migrations, models, factories, dan seeders.
- Buat layout publik dan admin.
- Setup Git dan `.env.example`.
- Pastikan aplikasi berjalan lokal.

### Tahap 2 — Katalog dan admin produk
- CRUD produk, gambar, kategori, brand, varian, berat, stok, dan kompatibilitas motor.
- Halaman beranda, katalog, pencarian, filter, detail produk.
- Validasi dan pengujian.

### Tahap 3 — Keranjang dan checkout
- Cart guest dan customer.
- Alamat pelanggan.
- Perhitungan total dan berat.
- Integrasi Biteship Rates API dalam mode test/sandbox yang tersedia.
- Tampilan pilihan kurir dan biaya.

### Tahap 4 — Order dan Midtrans
- Pembuatan order dan reservasi stok.
- Integrasi Midtrans Snap sandbox.
- Webhook notification, signature validation, idempotency, dan status pembayaran.
- Pengujian skenario sukses, pending, gagal, duplikat, dan expired.

### Tahap 5 — Biteship shipment dan tracking
- Buat shipment/order setelah pembayaran terkonfirmasi.
- Simpan tracking number/resi.
- Tampilkan status pengiriman untuk pelanggan dan admin.
- Tangani retry dan error provider.

### Tahap 6 — Dashboard dan laporan
- Ringkasan penjualan/pesanan.
- Pengelolaan pesanan, stok, dan pengiriman.
- Pengaturan toko dan halaman kebijakan.

### Tahap 7 — Hardening, pengujian, dan deployment
- Jalankan semua automated tests.
- Lakukan pengujian manual end-to-end.
- Audit akses admin, validasi input, webhook, dan kebocoran secret.
- Optimalkan gambar dan performa.
- Deploy ke hosting staging/production.
- Tes Midtrans dan Biteship dengan kredensial sesuai lingkungan.
- Buat panduan penggunaan admin dan dokumentasi backup/restore.

Setelah setiap tahap, agent wajib melaporkan:
1. File yang dibuat/diubah.
2. Fitur yang sudah selesai.
3. Perintah dan hasil test yang benar-benar dijalankan.
4. Masalah yang belum selesai.
5. Hal yang perlu dilakukan pemilik toko (misalnya memberikan API key atau data produk).

Jangan mengklaim test berhasil jika test belum dijalankan.

## 19. Instruksi Teknis Tambahan untuk Antigravity

- Gunakan pendekatan test-driven untuk logika pembayaran, stok, order, dan ongkir.
- Baca dokumentasi resmi Midtrans dan Biteship sebelum menulis request/response integration. Jangan menebak endpoint, nama field, signature, atau format payload.
- Gunakan SDK/API resmi yang masih didukung. Catat versi package yang dipakai.
- Pisahkan konfigurasi sandbox dan production.
- Jangan memasukkan secret ke file source.
- Jangan memakai data pembayaran palsu sebagai bukti transaksi production.
- Jangan menghapus atau menimpa file proyek yang sudah ada tanpa memeriksa isinya dan menjelaskan alasannya.
- Jangan membuat fitur di luar PRD sebelum fitur MVP selesai.
- Jangan mengubah seluruh arsitektur hanya demi memperbaiki satu bug kecil.
- Bila ada keputusan bisnis yang belum ditentukan (nama toko, alamat gudang, metode kurir, kebijakan garansi), buat setting/placeholder yang dapat diisi admin dan dokumentasikan, bukan mengarang.
- Prioritaskan fungsi transaksi dan keamanan dibanding animasi atau efek visual.

## 20. Estimasi Biaya Operasional

Angka ini adalah anggaran awal perencanaan, bukan penawaran harga yang mengikat. Harga provider dapat berubah dan perlu diperiksa lagi sebelum pembelian.

| Komponen | Estimasi |
|---|---:|
| Antigravity paket individu | Rp0; ada batas kuota agent dasar |
| Domain `.com` | Anggarkan Rp250.000–350.000/tahun |
| PHP hosting yang mendukung Laravel | Anggarkan Rp600.000–1.200.000/tahun sebagai target budget; angka final bergantung durasi kontrak dan harga perpanjangan. Pastikan dukungan SSH/Composer, cron, document root, dan backup sebelum membeli |
| SSL | Rp0 bila termasuk hosting/Let's Encrypt |
| Midtrans Snap | Tidak ada biaya bulanan; biaya per transaksi sesuai metode dan ketentuan merchant |
| Biteship Starter | Rp0/bulan; Rates/Tracking/Maps API ditagih per request pada paket Starter |
| Email/SMTP tambahan | Bisa mulai dari layanan gratis/fitur hosting; siapkan anggaran tambahan bila volume meningkat |
| Cadangan | Rp150.000–250.000 |

**Target anggaran kas untuk mulai online: sekitar Rp1.000.000–1.800.000**, dengan asumsi memilih paket hosting ekonomis yang kompatibel dan belum membeli stok barang.

Perhitungan biaya transaksi perlu dipisahkan dari biaya pembuatan website. Contoh tarif yang ditampilkan Midtrans dapat mencakup VA Rp4.000/transaksi, QRIS 0,7%, e-wallet dengan persentase berbeda, dan kartu kredit 2,9% + Rp2.000; pajak/ketentuan merchant dapat berlaku. Periksa halaman harga terbaru sebelum mengaktifkan live payment.

Biteship Starter tercantum Rp0/bulan, dengan batas 100 pengiriman per bulan dan 3 kurir aktif. Pada paket Starter, tarif API Rates, Tracking, dan Maps tercantum masing-masing Rp5, Rp10, dan Rp2 per request. Perhatikan bahwa tabel paket menandai Shipping Label API sebagai fitur Grow ke atas; untuk Starter, siapkan opsi pencetakan label dari dashboard Biteship atau upgrade jika proses label langsung dari website diperlukan. Ongkir kurir yang dibayar untuk mengirim barang tetap merupakan biaya pengiriman terpisah dari biaya request API.

Antigravity versi individu tercantum Rp0/bulan tetapi kuota agent dasarnya terbatas dan diperbarui mingguan. Langganan AI Pro/Ultra bersifat opsional, bukan prasyarat proyek.

### Referensi resmi yang harus diperiksa ulang sebelum production

- Midtrans pricing: https://midtrans.com/id/biaya
- Midtrans Snap documentation: https://docs.midtrans.com/docs/snap
- Biteship pricing: https://biteship.com/id/harga
- Biteship API documentation: https://biteship.com/en/docs
- Antigravity pricing: https://antigravity.google/pricing
- Contoh referensi harga hosting: https://www.hostinger.com/id/shared-hosting

Harga dan dukungan fitur dapat berubah. Untuk keputusan final, gunakan dashboard akun merchant dan dokumentasi resmi yang berlaku saat integrasi dilakukan.

## 21. Data yang Harus Disiapkan Pemilik Toko

Aplikasi bisa mulai dibuat dengan data dummy, tetapi sebelum production pemilik harus menyediakan:

- Nama toko dan logo.
- Nomor WhatsApp, email, serta alamat toko/gudang asal pengiriman.
- Daftar kategori dan merek produk.
- Minimal 10–20 produk awal untuk uji katalog.
- Foto asli, nama, deskripsi, SKU, harga, berat, dimensi (bila diperlukan), dan stok setiap produk.
- Data motor yang didukung setiap sparepart.
- Kebijakan garansi, retur, dan penukaran.
- Akun merchant Midtrans dan kredensial sandbox/live.
- Akun Biteship, API key, alamat asal, dan kurir aktif.
- Domain dan akun hosting.

Jangan meminta atau menempelkan password akun pribadi ke chat agent. Masukkan secret langsung ke environment hosting atau pengelola secret yang aman.

## 22. Prompt Awal untuk Antigravity

Gunakan prompt berikut setelah menempatkan dokumen PRD ini di folder proyek atau memberikan akses file kepada Antigravity:

> Kamu bertindak sebagai Senior Full-Stack Engineer, Software Architect, UI/UX Designer, QA Engineer, dan DevOps Engineer untuk membangun MotoParts Store.
>
> Baca seluruh file `PRD_MotoParts_Store_Antigravity.md` terlebih dahulu. PRD tersebut adalah sumber kebutuhan utama proyek. Bangun aplikasi e-commerce single-vendor untuk sparepart dan aksesori motor, bukan marketplace multi-seller.
>
> Teknologi yang diprioritaskan: Laravel, MySQL, Blade, Tailwind CSS, Alpine.js, Midtrans Snap, dan Biteship API. Gunakan versi dependency yang stabil dan kompatibel dengan environment.
>
> Jangan langsung membuat seluruh aplikasi sekaligus. Mulai dari Tahap 0: periksa workspace, jelaskan arsitektur yang dipilih, buat rencana implementasi terperinci, catat risiko teknis, buat `AGENTS.md`, dan siapkan struktur dokumentasi. Setelah itu implementasikan satu tahap demi satu tahap sesuai PRD.
>
> Setiap fitur wajib benar-benar berfungsi, memiliki validasi server-side, dan diuji. Untuk payment, shipping, stok, dan order, gunakan dokumentasi resmi provider dan tulis automated tests untuk skenario sukses maupun gagal. Jangan pernah menganggap pembayaran sukses hanya berdasarkan redirect browser; verifikasi notification/webhook di server. Jangan expose API key, server key, atau secret ke frontend atau Git.
>
> Gunakan data dummy untuk development. Jangan mengarang kredensial API, hasil API, data produk, alamat toko, maupun kebijakan usaha. Buat placeholder dan dokumentasikan data yang harus saya isi.
>
> Prioritaskan keamanan, integritas transaksi, dan pengalaman mobile. Setelah menyelesaikan setiap tahap, laporkan file yang berubah, hasil test yang benar-benar dijalankan, bug yang masih ada, dan tindakan yang perlu saya lakukan. Jangan lanjut ke perubahan besar berikutnya sebelum tahap sebelumnya stabil.
>
> Target akhir adalah website yang dapat diuji end-to-end di sandbox dan siap dipasang di hosting production setelah saya memasukkan kredensial live dan data toko yang valid.

---

**Akhir PRD — MotoParts Store v1.0**
