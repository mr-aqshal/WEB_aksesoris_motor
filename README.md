# MotoParts Store — Pratinjau Front-End

Front-end aplikasi web responsif (mobile-first) untuk **MotoParts Store**, disusun berdasarkan dokumen kebutuhan [PRD_MotoParts_Store_Antigravity.md](./PRD_MotoParts_Store_Antigravity.md).

> **Catatan Status Pratinjau:**  
> Versi ini adalah **front-end statis** agar dapat langsung dipublikasikan sementara ke **GitHub Pages** dan diuji di HP. Seluruh proses ongkos kirim (Biteship), pembayaran (Midtrans Snap), data pesanan, serta mutasi stok berjalan sebagai **simulasi di sisi browser** (`sessionStorage`) tanpa backend server atau secret API apa pun. Pada tahap produksi berikutnya, seluruh validasi harga, stok, webhook Midtrans, dan Biteship dipindahkan ke backend Laravel + MySQL sesuai PRD.

## Fitur & Halaman yang Tersedia

- **Storefront Publik:** Beranda (`/`), Katalog + Filter & Kompatibilitas Motor (`/products`, `/categories/:slug`, `/search`), Detail Produk + Varian (`/products/:slug`), Keranjang (`/cart`), Checkout Guest/Akun + Simulasi Biteship & Midtrans Snap (`/checkout`), Status Pembayaran (`/payment/finish`), Pelacakan Pesanan Guest (`/orders/track`, `/orders/:orderCode`).
- **Akun Pelanggan Demo:** Login/Daftar (`/login`, `/register`), Profil (`/account`), Kelola Alamat (`/account/addresses`), Riwayat Pesanan (`/account/orders`).
- **Halaman Informasi:** Tentang Toko (`/about`), Kontak & Bantuan (`/contact`), Kebijakan (`/policies/cara-pemesanan`, `pengiriman`, `retur`, `syarat-ketentuan`, `privasi`).
- **Dashboard Admin Demo:** Login Admin (`/admin/login`), Ringkasan (`/admin/dashboard`), Produk (`/admin/products`), Kategori (`/admin/categories`), Merek (`/admin/brands`), Motor & Kompatibilitas (`/admin/motorcycles`), Stok & Mutasi (`/admin/inventory`), Pesanan (`/admin/orders`), Pengiriman Biteship Simulasi (`/admin/shipments`), Promo & Pengaturan Toko (`/admin/settings`).

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

## Publikasi Sementara ke GitHub Pages (untuk Dibuka di HP)

Proyek ini sudah dikonfigurasi dengan `base: './'`, `HashRouter`, dan workflow otomatis GitHub Actions di `.github/workflows/deploy-pages.yml`.

1. Buat repository baru di GitHub (misalnya `motoparts-store-preview`).
2. Hubungkan dan push branch `main`:
   ```bash
   git remote add origin https://github.com/<username-anda>/<nama-repo>.git
   git branch -M main
   git push -u origin main
   ```
3. Buka repository di GitHub &rarr; **Settings** &rarr; **Pages** &rarr; pada **Build and deployment** pilih **Source: GitHub Actions**.
4. Tunggu workflow selesai (~1 menit), lalu buka tautan `https://<username-anda>.github.io/<nama-repo>/` dari browser HP Anda.
