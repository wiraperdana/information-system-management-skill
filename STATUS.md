---
schema: personal-os/status@1
level: project
project: information-system-management
title: "Information System Management"
area: Business
entity: InnovationKit
stage: active
started: 2026-10-11
owner: wira
last_updated: 2026-10-11
next_action: "Tambahkan materi kuliah MSI berikutnya ke inventaris sumber dan perbarui skill serta bank soal."
blockers: []
tags: [msi, skill, simulasi-ujian]
tasks:
  - id: T1
    title: "Salin dan inventaris sumber kuliah Topik 1 sampai 6"
    status: done
  - id: T2
    title: "Buat dan pasang skill information-system-management"
    status: done
  - id: T3
    title: "Buat simulator UTS dan bank soal 80 pilihan ganda serta 5 esai"
    status: done
  - id: T4
    title: "Verifikasi sumber, soal, perhitungan, dan tampilan awal aplikasi"
    status: done
  - id: T5
    title: "Tambahkan materi kuliah MSI berikutnya saat tersedia"
    status: backlog
---
# Catatan

## Dari mana status ini disimpulkan

| Task | Bukti di disk |
|---|---|
| T1 | `sources/manifest.json` memuat 19 berkas dan hash; `scripts/sync_sources.py` menyalinnya. |
| T2 | `skills/information-system-management/SKILL.md` lolos `quick_validate.py`; tautan skill ada di `~/.codex/skills/information-system-management`. |
| T3 | `_output/uts-simulator/` berisi aplikasi dan set JSON dengan 80 pilihan ganda serta 5 esai. |
| T4 | `scripts/verify_course.py` dan `scripts/test_core.mjs` lulus pada 2026-10-11; halaman lokal membuka 85 soal, navigasi dan penyimpanan jawaban berhasil dicoba. |
| T5 | Materi lanjutan belum tersedia di folder kuliah pada 2026-10-11. |

## Yang belum pasti

- Buku penuh Laudon & Laudon (2020) belum terdapat di sumber yang diberikan. Hubungan ke buku didasarkan pada atribusi dalam slide kuliah.
- Durasi 120 menit adalah pengaturan simulasi, bukan durasi UTS terverifikasi.
- Skor esai baru dapat dihitung setelah Wira mengirim berkas jawaban untuk dianalisis.
