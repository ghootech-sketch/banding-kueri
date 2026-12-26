# Banding Kueri

Bandingkan dua ekspor CSV kueri Google Search Console di browser. Temukan kueri yang kehilangan klik, turun posisi, atau berada di sekitar batas 10 besar. Antarmuka berbahasa Indonesia. Tidak perlu akun tambahan, API key, atau instalasi paket.

**[Buka alat dan coba data fiktif](https://ghootech-sketch.github.io/banding-kueri/)**

## Mulai dari dua periode

1. Di laporan Performa, gunakan dua periode yang sama panjang, misalnya 28 hari terakhir yang lengkap dan 28 hari sebelumnya. Samakan negara, jenis penelusuran, perangkat, dan filter lainnya.
2. Ekspor setiap periode secara terpisah dalam format CSV. Jika mendapat ZIP, ekstrak dan pilih tabel Kueri atau Queries. Jangan gunakan tabel Halaman atau tanggal.
3. Pilih kedua file, lalu tekan **Bandingkan CSV**. Gunakan filter untuk memisahkan penurunan klik dari perubahan posisi. Unduhan mencakup semua baris yang cocok dengan filter.
4. Periksa halaman tujuan kueri di Search Console sebelum memutuskan perubahan. Posisi rata-rata dapat bergeser karena perangkat dan wilayah pencari berbeda.

## Contoh yang bisa diperiksa

Gunakan [awal.csv](contoh/awal.csv) dan [akhir.csv](contoh/akhir.csv). Empat kueri ada di kedua file dengan kenaikan bersih 3 klik. Kueri “harga meja kayu” turun dari 12 ke 6 klik walaupun tayangannya bertambah dari 400 menjadi 480. Posisi rata-rata memburuk dari 8,4 menjadi 12,1.

Untuk menghitung dua periode tanpa file CSV, gunakan [kalkulator CTR dan contoh laporan GHO TECH](https://www.ghotech.web.id/layanan/seo#bandingkan-ctr).

## Format dan batasan

- Gunakan UTF-8, maksimal 5 MB dan 10.000 baris per file. Pemisah kolom dapat berupa koma, titik koma, atau tab.
- Kolom yang diperlukan adalah Kueri, Klik, Tayangan, Posisi atau Top queries, Clicks, Impressions, Position. Urutan bebas. Gunakan bilangan bulat tanpa pemisah ribuan untuk klik dan tayangan. Posisi mendukung titik atau koma desimal.
- Satu baris per kueri. Spasi tepi dan kapitalisasi diabaikan saat mencocokkan. Duplikat ditolak.
- Selisih klik = akhir dikurangi awal. Perbaikan posisi = awal dikurangi akhir. Angka perbaikan positif berarti posisi membaik. CTR dihitung ulang dari klik dibagi tayangan.
- Kueri yang hanya muncul di satu file tidak masuk perhitungan selisih. [Batas ekspor Search Console](https://support.google.com/webmasters/answer/12919797?hl=id) dapat membuat sebagian kueri tidak tersedia. Hasil bukan estimasi trafik ataupun jaminan peringkat.

## Privasi dan penggunaan lokal

Data diolah di memori tab. Tidak ada analitik, pustaka pihak ketiga, atau unggahan CSV. Menutup tab mengakhiri pemrosesan. File unduhan tetap ada di perangkat Anda. Jangan mengirim ekspor asli pelanggan ke repositori atau laporan bug.

Untuk menjalankan salinan lokal, unduh dan ekstrak repositori. Dari folder tersebut jalankan `python3 -m http.server 8000 --bind 127.0.0.1` lalu buka http://127.0.0.1:8000/. Jalankan `node test.js` untuk memeriksa pembacaan CSV dan perhitungan tanpa koneksi internet.

Proyek independen dari GHO TECH. Tidak berafiliasi dengan Google. Lisensi [MIT](LICENSE).
