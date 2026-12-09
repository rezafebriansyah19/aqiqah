# Panduan Folder Gambar — Let's Klik Aqiqah.id

Letakkan gambar yang ingin ditampilkan di website ke dalam subfolder sesuai peruntukannya di `apps/web/public/images/`:

| Folder | Kegunaan | Contoh Path di Website |
|---|---|---|
| `brand/` | Logo resmi, ikon, favicon | `/images/brand/logo.png` |
| `hero/` | Foto utama di Hero Section | `/images/hero/hero-aqiqah.webp` |
| `paket/` | Foto makanan untuk Paket Sederhana, Hemat, Standart, Puas | `/images/paket/paket-sederhana.webp` |
| `tentang/` | Foto gerai, dapur, dan dokumentasi bagian Tentang Kami | `/images/tentang/gerai.webp` |
| `galeri/` | Foto dokumentasi nasi box, menu, pengemasan, proses | `/images/galeri/nasi-box-1.webp` |
| `hewan/` | Foto domba/kambing aqiqah | `/images/hewan/domba-1.webp` |
| `testimoni/` | Foto profil pelanggan (hanya yang memiliki izin publikasi) | `/images/testimoni/pelanggan-1.webp` |
| `qris/` | Gambar QRIS pembayaran | `/images/qris/qris-resmi.png` |
| `real/` | Foto dokumentasi asli yang saat ini aktif terpasang di website | `/images/real/nasi-box-1.webp` |

## Tips Penggunaan

1. **Format yang disarankan:** `.webp`, `.jpg`, atau `.png` (hindari spasi pada nama file, gunakan tanda hubung `-`).
2. **Untuk Galeri & QRIS dinamis:** Anda juga bisa langsung mengunggah foto melalui **Admin Dashboard** (`/admin` → *Manajemen Galeri* atau *Rekening / QRIS*). Foto yang diunggah lewat Admin otomatis dioptimasi ke WebP dan disimpan di `apps/api/uploads/`.
3. **Untuk mengubah foto Paket:** letakkan foto di `paket/`, lalu masukkan path-nya (misal `/images/paket/nama-file.webp`) di database/Admin pada kolom `imageUrl` paket.
4. **Untuk mengganti Logo atau Hero langsung:** ganti file `apps/web/public/images/logo.png` atau `apps/web/public/images/hero-aqiqah.webp` dengan nama file yang sama.
