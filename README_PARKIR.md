# Parkir Tertib App

Aplikasi mobile untuk manajemen parkir yang dibuat dengan React Native dan Expo. Aplikasi ini menyediakan interface yang mudah digunakan untuk mencari lokasi parkir resmi, melihat ketersediaan tempat parkir, dan melakukan pemesanan.

## Fitur Utama

### 🏠 Dashboard
- **Header dengan notifikasi**: Menampilkan nama aplikasi "Parkir Tertib" dengan ikon notifikasi yang menunjukkan jumlah notifikasi yang belum dibaca
- **Alert Razia Parkir**: Notifikasi peringatan tentang razia parkir yang sedang berlangsung di area tertentu
- **Statistik Parkir**: 
  - Jumlah parkir hari ini
  - Rata-rata durasi parkir (dalam jam)
- **Lokasi Parkir Populer**: Daftar singkat lokasi parkir resmi dengan status ketersediaan

### 📍 Lokasi Parkir
- Daftar lengkap semua lokasi parkir resmi
- Informasi detail untuk setiap lokasi:
  - Nama lokasi
  - Tarif per jam
  - Jarak dari lokasi saat ini
  - Status ketersediaan (Tersedia/Penuh)
  - Kapasitas parkir (tersedia/total)
- Tombol "Pesan" untuk lokasi yang tersedia

### 💳 Pembayaran (Coming Soon)
- Fitur pembayaran parkir
- Riwayat transaksi
- Metode pembayaran

### 🚨 Tilang (Coming Soon)
- Informasi tilang parkir
- Status pelanggaran
- Riwayat tilang

## Teknologi yang Digunakan

- **React Native**: Framework untuk pengembangan aplikasi mobile
- **Expo**: Platform untuk mempermudah pengembangan React Native
- **TypeScript**: Untuk type safety dan development experience yang lebih baik
- **Expo Router**: Untuk navigasi berbasis file
- **React Native Safe Area Context**: Untuk handling safe area di berbagai device

## Struktur Aplikasi

```
app/
├── (tabs)/
│   ├── _layout.tsx          # Layout untuk tab navigation
│   ├── index.tsx            # Dashboard (Home screen)
│   ├── explore.tsx          # Lokasi Parkir
│   ├── payment.tsx          # Pembayaran (placeholder)
│   └── violations.tsx       # Tilang (placeholder)
├── _layout.tsx              # Root layout
└── +not-found.tsx           # 404 page

components/                   # Komponen reusable
constants/                   # Konstanta dan konfigurasi
hooks/                       # Custom hooks
```

## Cara Menjalankan

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Jalankan aplikasi**:
   ```bash
   npm start
   ```

3. **Pilih platform**:
   - Press `a` untuk Android
   - Press `i` untuk iOS simulator  
   - Press `w` untuk web browser
   - Scan QR code dengan Expo Go app untuk testing di device fisik

## Design System

### Warna
- **Primary Blue**: `#4285f4` - Untuk header dan aksen utama
- **Success Green**: `#22c55e` - Untuk indikator tersedia dan statistik positif
- **Warning Orange**: `#ff9500` - Untuk alert dan peringatan
- **Error Red**: `#dc2626` - Untuk status penuh dan error
- **Background**: `#f5f5f5` - Background utama aplikasi
- **White**: `#ffffff` - Background card dan komponen
- **Text Primary**: `#1f2937` - Text utama
- **Text Secondary**: `#6b7280` - Text sekunder

### Tipografi
- **Header**: 20px, bold
- **Card Title**: 16-18px, semibold
- **Body Text**: 14-16px, regular
- **Caption**: 12px, regular

### Komponen
- **Cards**: Rounded corners (12px), subtle shadow, white background
- **Buttons**: Rounded corners (8px untuk action buttons, 20px untuk status badges)
- **Stats Cards**: Centered content dengan icon, angka besar, dan label
- **Alert Box**: Background kuning dengan border kiri orange

## Status Development

✅ **Selesai**:
- Dashboard dengan semua komponen utama
- Halaman Lokasi Parkir dengan daftar lengkap
- Tab navigation yang berfungsi
- Responsive design untuk web dan mobile

🚧 **Dalam Pengembangan**:
- Fitur Pembayaran
- Fitur Tilang
- Integrasi dengan backend API
- Sistem notifikasi real-time
- Geolocation untuk jarak akurat

📋 **Rencana Kedepan**:
- Push notifications
- Booking system terintegrasi
- Payment gateway
- User authentication
- History dan analytics
- Dark mode support

## Kontribusi

Untuk berkontribusi pada project ini:
1. Fork repository
2. Buat feature branch
3. Commit perubahan
4. Push ke branch
5. Buat Pull Request

## Lisensi

Project ini dibuat untuk keperluan edukasi dan pengembangan aplikasi mobile dengan React Native.
