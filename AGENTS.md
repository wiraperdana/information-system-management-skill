---
schema: personal-os/agents@1
level: project
name: "information-system-management"
area: Business
title: "Information System Management"
---

# Project: Information System Management

Posisi: `Business` / `InnovationKit` / `Products` / `information-system-management`.

Slug kanonik project ini `information-system-management`. Ikuti aturan Entity `InnovationKit`, Area `Business`, dan root.

## Tujuan

Menyimpan sumber kuliah MSI, skill `$information-system-management`, dan simulator ujian lokal. Kuliah masih berjalan. Materi baru ditambahkan melalui `scripts/sync_sources.py`, lalu dibaca sebelum peta materi atau bank soal diperbarui.

## Struktur

- `sources/`: salinan PDF dan catatan kuliah, dengan inventaris dan hash di `manifest.json`.
- `skills/information-system-management/`: skill, peta materi, dan kontrak set soal.
- `_output/uts-simulator/`: aplikasi web statis dan set soal JSON.
- `scripts/`: sinkronisasi dan verifikasi sumber serta set soal.

## Konvensi lokal

Project ini mempunyai repo Git sendiri. Repo luar mengabaikan seluruh isinya. Jangan menyajikan slide yang mengutip Laudon & Laudon (2020) sebagai kutipan langsung dari halaman buku, karena buku lengkap belum tersedia di `sources/`. Untuk kunci ujian, utamakan slide; catatan kelas memberi konteks dosen.

## Status

Lihat `STATUS.md`. Perbarui bila cakupan sumber, skill, atau simulator berubah.
