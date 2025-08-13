
# Dokumentasi StreamDeck Admin Panel

Selamat datang di dokumentasi resmi untuk StreamDeck Admin Panel. Dokumen ini bertujuan untuk memberikan panduan lengkap mengenai arsitektur proyek, fitur-fitur yang tersedia, serta cara pengoperasian dan pemeliharaannya.

## 1. Ikhtisar Proyek

StreamDeck Admin Panel adalah aplikasi web yang dibangun untuk mengelola konten sebuah platform streaming. Aplikasi ini memungkinkan administrator untuk dengan mudah menambah, mengedit, dan mengatur film, serial, episode, kategori, dan pengguna. Panel ini juga terintegrasi dengan AI untuk mempercepat alur kerja, seperti pembuatan tag otomatis dan pencarian trailer.

## 2. Tumpukan Teknologi (Tech Stack)

Aplikasi ini dibangun menggunakan tumpukan teknologi modern yang berbasis JavaScript/TypeScript:

- **Framework**: [Next.js](https://nextjs.org/) (dengan App Router)
- **Bahasa**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Komponen UI**: [ShadCN/UI](https://ui.shadcn.com/)
- **Manajemen Form**: [React Hook Form](https://react-hook-form.com/) & [Zod](https://zod.dev/)
- **Database & Otentikasi**: [Firebase](https://firebase.google.com/) (Firestore & Authentication)
- **Fitur AI**: [Genkit (Google AI)](https://firebase.google.com/docs/genkit)
- **Ikon**: [Lucide React](https://lucide.dev/)

## 3. Fitur Utama

Berikut adalah rincian fitur yang tersedia di panel admin:

- **Dashboard**: Halaman utama yang menampilkan statistik ringkas seperti total konten, pengguna, dan kategori, serta grafik penambahan konten bulanan.
- **Manajemen Konten**:
  - Menambah, mengedit, dan menghapus film atau serial.
  - Mengimpor data konten secara otomatis dari [The Movie Database (TMDB)](https://www.themoviedb.org/).
  - Menandai konten sebagai "Unggulan" (`isFeatured`) untuk ditampilkan di bagian utama (misalnya, hero banner) pada aplikasi klien.
- **Manajemen Episode**: Antarmuka khusus untuk menambah dan mengelola episode untuk konten berjenis "Series".
- **Manajemen Kategori**: Membuat dan mengatur kategori konten, seperti "Genre" atau "Tag".
- **Manajemen Pengguna**:
  - Melihat semua pengguna yang terdaftar di aplikasi.
  - Mengubah peran pengguna (Admin, Editor, Viewer).
- **Fitur Berbasis AI**:
  - **Pembuatan Tag Otomatis**: AI menganalisis deskripsi konten untuk menyarankan tag yang relevan.
  - **Pencarian Trailer**: AI secara otomatis menemukan URL trailer YouTube berdasarkan judul konten, dengan memprioritaskan yang memiliki subtitle Bahasa Indonesia.

## 4. Pengaturan & Konfigurasi

### 4.1. Firebase

Aplikasi ini sangat bergantung pada Firebase untuk backend.

- **Otentikasi**:
  - Untuk mendaftar dan login, Anda harus mengaktifkan metode **Email/Password** di Firebase Console.
  - Buka **Firebase Console > Authentication > Sign-in method > Email/Password** dan aktifkan.
- **Firestore (Database)**:
  - Data disimpan dalam koleksi-koleksi berikut:
    - `content`: Menyimpan semua data film dan serial.
    - `episodes`: Menyimpan data episode yang terhubung dengan `content` melalui `seriesId`.
    - `categories`: Menyimpan genre dan tag.
    - `users`: Menyimpan data pengguna dan perannya.
- **Konfigurasi**:
  - File `src/lib/firebase.ts` berisi konfigurasi untuk terhubung ke proyek Firebase Anda.

### 4.2. Variabel Lingkungan (.env)

Aplikasi ini memerlukan kunci API dari TMDB untuk fitur impor.

Buat file `.env.local` di root proyek dan tambahkan variabel berikut:

```
TMDB_API_KEY=kunci_api_tmdb_anda
```

Anda bisa mendapatkan kunci API secara gratis dengan mendaftar di [situs TMDB](https://www.themoviedb.org/signup).

## 5. Pengoperasian dan Pemeliharaan

### 5.1. Menjalankan Proyek Secara Lokal

1.  Pastikan Anda memiliki [Node.js](https://nodejs.org/) versi 18 atau lebih tinggi.
2.  Install semua dependensi: `npm install`
3.  Jalankan server pengembangan: `npm run dev`
4.  Aplikasi akan berjalan di `http://localhost:9002`.

### 5.2. Akun Admin Pertama

Sistem ini dirancang agar akun pertama yang dibuat secara otomatis mendapatkan peran "Admin". Atau, setiap pengguna yang mendaftar dengan email `admin@nontonix.site` akan secara otomatis ditetapkan sebagai Admin.

### 5.3. Menambahkan Konten

- **Manual**: Buka halaman **Content > Add Content**. Isi semua detail yang diperlukan.
- **Impor dari TMDB**:
  1.  Buka halaman **Content > Import from TMDB**.
  2.  Cari judul film atau serial yang diinginkan.
  3.  Klik tombol "Import" pada hasil yang sesuai.
  4.  Sebagian besar data akan terisi otomatis. Anda mungkin perlu menambahkan **Video Sources** dan **Download Links** secara manual.

### 5.4. Konten Unggulan (Featured Content)

Untuk menampilkan konten di hero banner atau area sorotan lainnya di situs web klien Anda:

1.  Edit konten yang diinginkan.
2.  Aktifkan sakelar "Featured Content".
3.  Simpan perubahan.

Di sisi klien, Anda dapat mengambil data dari Firestore dengan memfilter `where("isFeatured", "==", true)`.
