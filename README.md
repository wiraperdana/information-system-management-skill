# Information System Management

Repositori lokal untuk materi kuliah MSI, skill `$information-system-management`, dan simulator UTS. Sumber awal mencakup Topik 1 sampai 6: 11 PDF slide dan 8 catatan Markdown. Inventaris, asal nama berkas, ukuran, dan SHA-256 ada di [`sources/manifest.json`](sources/manifest.json).

## Jalankan simulasi

Di Terminal:

```sh
cd '/Users/wira/Documents/WiraOS/Business/InnovationKit/Products/information-system-management/_output/uts-simulator'
python3 -m http.server 8765
```

Buka `http://localhost:8765` pada browser. Aplikasi berjalan lokal, tanpa database atau koneksi internet. Jawaban tersimpan otomatis di browser yang sama. Set MSI berisi 80 pilihan ganda dan 5 esai, total 100 poin. Waktu 120 menit adalah pengaturan latihan yang dapat diubah di JSON, bukan klaim durasi UTS sebenarnya.

Setelah menekan **Submit jawaban**, aplikasi langsung menghitung pilihan ganda. Unduh jawaban JSON dan unggah di percakapan dengan Codex. Skill ini menilai tiap esai berdasarkan empat kriteria, 0, 0,5, atau 1 per kriteria, dengan melihat alasan dan kecocokan terhadap materi. Setelah penilaian, laporan JSON dapat diimpor ke aplikasi untuk melihat nilai akhir. Jawaban tidak dikirim secara otomatis dari browser.

## Ubah set atau tambah mata kuliah

Bank soal ada di [`_output/uts-simulator/sets/msi-uts-topik-1-6-2026.json`](_output/uts-simulator/sets/msi-uts-topik-1-6-2026.json). Formatnya dijelaskan di [`exam-set-schema.md`](skills/information-system-management/references/exam-set-schema.md). Untuk mata kuliah lain, simpan JSON baru di folder `sets/` lalu buka `http://localhost:8765/?set=nama-berkas-tanpa-json`. Pilihan lain: gunakan tombol **Ganti set soal** dan pilih berkas JSON dari komputer. Topik, jumlah soal, durasi, dan bobot dibaca dari JSON. Simpan revisi soal sebagai set dengan `id` baru agar jawaban lama tetap dapat dinilai dengan kunci semula.

Set awal mempunyai pola posisi jawaban A–B–C–D–E yang berulang. Untuk latihan ulang, buka `http://localhost:8765/?set=msi-uts-topik-1-6-2026-v2`. Variasi kedua mempertahankan 85 pertanyaan dan mengacak posisi opsi pilihan ganda. Percobaan pada set awal tetap dibuka melalui URL tanpa parameter agar laporan nilainya cocok.

## Tambah materi kuliah MSI

```sh
cd '/Users/wira/Documents/WiraOS/Business/InnovationKit/Products/information-system-management'
python3 scripts/sync_sources.py --course-dir '/Users/wira/Documents/WiraOS/Study/FasilkomUI/MIK DIK/Courses/msi-agu-2026'
python3 scripts/verify_course.py
```

Sinkronisasi membaca folder `Topik N`, menyalin PDF dan Markdown baru, dan mempertahankan versi lama jika isi berubah. Setelah itu, baca materi baru dan perbarui peta materi skill serta set soal yang relevan. Repo ini menyimpan materi kuliah dan catatan yang disediakan. Buku penuh Laudon & Laudon (2020) belum tersedia dalam sumber yang diberikan; atribusi langsung ke buku memerlukan berkas bukunya.

## Validasi

`python3 scripts/verify_course.py` memeriksa integritas sumber, asal soal, jumlah soal, dan bobot. `node scripts/test_core.mjs` memeriksa hitungan skor serta validasi laporan nilai esai. Keduanya berjalan tanpa dependensi tambahan.

## Repo publik

Repo ini publik di `github.com/wiraperdana/information-system-management-skill` dan **tidak memuat materi kuliah**. Slide dosen dan catatan kelas di `sources/topik-*/` diabaikan `.gitignore`. Yang terbit hanya skill, referensi, skrip, dan simulator UTS beserta set soalnya. `sources/manifest.json` tetap ikut sebagai inventaris nama berkas dan hash, supaya korpus lokal bisa dicocokkan. Pemakai lain membangun korpusnya sendiri dari materi kuliahnya dengan `scripts/sync_sources.py`.
