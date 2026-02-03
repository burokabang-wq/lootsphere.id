# Lootsphere ID - Deployment Guide

## 🚀 Deploy ke Akun Manus Lain

Panduan lengkap untuk mendeploy project Lootsphere ID ke akun Manus yang berbeda dengan 100% fungsionalitas yang sama.

---

## 📋 Prerequisites

Sebelum memulai, pastikan Anda memiliki:
- Akun Manus aktif
- Akses ke repository GitHub ini
- (Opsional) Domain custom jika ingin menggunakan domain sendiri

---

## 🔧 Langkah Deployment

### 1. Import Project dari GitHub

1. Login ke akun Manus Anda
2. Klik tombol **"New Project"** atau **"Create"**
3. Pilih **"Import from GitHub"**
4. Masukkan URL repository: `https://github.com/burokabang-wq/lootsphere-id-backup`
5. Pilih template: **"Web App (tRPC + Manus Auth + Database)"**
6. Klik **"Import"**

### 2. Tunggu Setup Otomatis

Manus akan otomatis:
- ✅ Clone repository
- ✅ Install dependencies (`pnpm install`)
- ✅ Setup database (MySQL/TiDB)
- ✅ Generate environment variables
- ✅ Start development server

Proses ini biasanya memakan waktu 2-3 menit.

### 3. Konfigurasi Awal (Opsional)

Setelah project berhasil di-import, Anda bisa:

**A. Ubah Nama Website**
- Buka Management UI → Settings → General
- Ubah "Website Name" sesuai keinginan
- Upload logo baru jika diperlukan

**B. Setup Domain Custom**
- Buka Management UI → Settings → Domains
- Pilih opsi:
  - Modify auto-generated domain (xxx.manus.space)
  - Purchase new domain directly in Manus
  - Bind existing custom domain

**C. Konfigurasi Database (Jika Diperlukan)**
- Buka Management UI → Database
- Lihat connection info di bottom-left settings
- Enable SSL untuk koneksi yang lebih aman

---

## 🗄️ Database Setup

### Automatic Schema Migration

Database schema akan otomatis ter-setup saat pertama kali project di-import. Namun jika Anda perlu manual migration:

1. Buka Management UI → Database
2. Atau gunakan SQL tool dengan connection info dari Settings
3. Run migration files di folder `drizzle/migrations/`

### Seed Data (Opsional)

Jika Anda ingin mengisi data awal (brands, products, categories):

1. Login sebagai admin
2. Buka halaman Admin Panel (`/admin`)
3. Gunakan fitur import atau tambahkan data manual

---

## 🔐 Environment Variables

Environment variables berikut **otomatis di-generate** oleh Manus:

### System Variables (Auto-generated)
```
DATABASE_URL              # MySQL/TiDB connection string
JWT_SECRET                # Session cookie signing secret
VITE_APP_ID              # Manus OAuth application ID
OAUTH_SERVER_URL         # Manus OAuth backend base URL
VITE_OAUTH_PORTAL_URL    # Manus login portal URL
OWNER_OPEN_ID            # Owner's OpenID
OWNER_NAME               # Owner's name
BUILT_IN_FORGE_API_URL   # Manus built-in APIs URL
BUILT_IN_FORGE_API_KEY   # Server-side API key
VITE_FRONTEND_FORGE_API_KEY    # Frontend API key
VITE_FRONTEND_FORGE_API_URL    # Frontend API URL
VITE_APP_TITLE           # Website title
VITE_APP_LOGO            # Website logo URL
```

### Custom Variables (Jika Diperlukan)

Jika Anda menggunakan external services:

1. Buka Management UI → Settings → Secrets
2. Tambahkan environment variables custom
3. Restart server untuk apply changes

---

## 🎨 Customization

### Mengubah Branding

**1. Logo & Favicon**
- Upload di Management UI → Settings → General
- Atau edit `client/public/favicon.ico`

**2. Warna & Theme**
- Edit `client/src/index.css` untuk global theming
- Ubah CSS variables di `:root` dan `.dark`

**3. Content**
- Homepage: `client/src/pages/Home.tsx`
- Footer: `client/src/components/Footer.tsx`
- Navigation: `client/src/components/Navigation.tsx`

### Menambah Fitur Baru

1. Update database schema di `drizzle/schema.ts`
2. Generate migration: `pnpm drizzle-kit generate`
3. Apply via Management UI → Database atau `webdev_execute_sql`
4. Tambah query helpers di `server/db.ts`
5. Buat tRPC procedures di `server/routers.ts`
6. Implementasi UI di `client/src/pages/`

---

## 🚢 Publishing ke Production

### 1. Create Checkpoint

Sebelum publish, pastikan semua perubahan sudah di-save:
- Buka Management UI
- Klik **"Save Checkpoint"** di header
- Tunggu hingga checkpoint selesai dibuat

### 2. Publish

1. Klik tombol **"Publish"** di Management UI header
2. Pilih checkpoint yang ingin di-publish
3. Konfirmasi deployment
4. Tunggu 2-3 menit untuk deployment selesai

### 3. Verifikasi

Setelah publish:
- ✅ Akses website via domain yang sudah di-setup
- ✅ Test semua fitur utama (login, order, payment)
- ✅ Cek Management UI → Dashboard untuk analytics

---

## 🔄 Sync dengan Repository Ini

Jika ada update di repository ini dan Anda ingin sync:

### Opsi 1: Via Management UI (Recommended)
1. Buka Management UI → Settings → GitHub
2. Klik **"Sync from GitHub"**
3. Konfirmasi merge jika ada conflicts

### Opsi 2: Via Git Command
```bash
git remote add upstream https://github.com/burokabang-wq/lootsphere-id-backup.git
git fetch upstream
git merge upstream/main
```

---

## 📊 Monitoring & Analytics

### Built-in Analytics

Manus menyediakan analytics otomatis:
- Buka Management UI → Dashboard
- Lihat UV (Unique Visitors) dan PV (Page Views)
- Track conversion dan user behavior

### Database Monitoring

- Buka Management UI → Database
- Monitor query performance
- Check table sizes dan indexes

---

## 🐛 Troubleshooting

### Issue: Database Connection Failed

**Solution:**
1. Check DATABASE_URL di Settings → Secrets
2. Pastikan SSL enabled jika menggunakan external connection
3. Restart server via Management UI

### Issue: OAuth Login Tidak Bekerja

**Solution:**
1. Verify VITE_APP_ID dan OAUTH_SERVER_URL
2. Check callback URL di OAuth settings
3. Clear browser cookies dan try again

### Issue: Payment Gateway Error

**Solution:**
1. Check payment gateway credentials di admin panel
2. Verify webhook URL sudah di-setup
3. Test dengan sandbox/test mode dulu

### Issue: Products Tidak Muncul di Homepage

**Solution:**
1. Pastikan brands dan products sudah di-import
2. Check `isActive` flag di database
3. Verify category relationships

---

## 📞 Support

Jika mengalami kendala:

1. **Manus Support**: https://help.manus.im
2. **GitHub Issues**: https://github.com/burokabang-wq/lootsphere-id-backup/issues
3. **Documentation**: Baca README.md di root project

---

## 📝 Notes

- **Database**: Setiap akun Manus mendapat database terpisah, data tidak akan ter-share
- **Domain**: Domain auto-generated berbeda untuk setiap deployment
- **Secrets**: Environment variables otomatis di-generate ulang untuk keamanan
- **Storage**: File uploads menggunakan S3 bucket terpisah per project

---

## ✅ Checklist Post-Deployment

Setelah deploy, pastikan:

- [ ] Website bisa diakses via domain
- [ ] Login/Register berfungsi
- [ ] Products dan brands tampil di homepage
- [ ] Payment flow bisa dijalankan end-to-end
- [ ] Admin panel accessible
- [ ] Database connection stable
- [ ] Analytics tracking aktif
- [ ] Custom domain (jika ada) sudah ter-setup

---

**Selamat! Project Lootsphere ID sudah berhasil di-deploy! 🎉**
