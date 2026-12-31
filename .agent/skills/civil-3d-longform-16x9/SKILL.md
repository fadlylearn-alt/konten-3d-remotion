---
name: civil-3d-longform-16x9
description: Alur produksi permanen video panjang YouTube 16:9 (8–12 menit, berbasis bab / chapter-based) untuk channel "Dikit Lagi Engineer" di repo konten-3d-remotion menggunakan VO CapCut per bab, Auto-SRT Cloud (faster-whisper), Remotion 3D+2D Hybrid 16:9, dan Parallel Matrix Render di GitHub Actions.
---

# Skill: Produksi Video Panjang YouTube 16:9 (Chapter-Based Cloud Pipeline)

Gunakan skill ini setiap kali user meminta pembuatan infrastruktur atau produksi episode video panjang YouTube (`1920x1080`, 30fps, format *deep-dive* 8–12 menit) di workspace `konten-3d-remotion` (`fadlylearn-alt/konten-3d-remotion`).

## 1. Aturan Keras Hardware, Workspace & Penyimpanan (WAJIB)
1. **100% Cloud Processing:** DILARANG menginstal atau menjalankan PyTorch, Whisper, Chatterbox, Docker, atau inferensi AI lokal di laptop Windows. Pembuatan `.srt` WAJIB di GitHub Actions (`Generate Longform SRT`).
2. **100% Cloud Render (Repo Public):** DILARANG menjalankan `npm run dev`, Remotion Studio, preview browser 3D, `npx remotion still`, mengunduh Chromium, atau merender MP4 secara lokal. Seluruh render WAJIB lewat GitHub Actions **repo public** (`Render Longform 16x9 Matrix`, `--gl=swangle`).
3. **Isolasi Pipeline Shorts:** DILARANG mengubah, menimpa, atau merusak komponen, skrip, dan workflow Shorts 9:16 yang sudah aktif.
4. **Git Sync & Validasi:** WAJIB jalankan `git pull origin main` di awal setiap sesi dan WAJIB lulus `npx tsc --noEmit` (0 error) sebelum commit & push tahap render.
5. **ATURAN PERMANEN DELIVERY OUTPUT (Hemat Storage & Repo Public Aman):**
   - **DILARANG KERAS** menyimpan atau meninggalkan hasil video MP4 final di `%USERPROFILE%\Downloads` atau di dalam folder repo git.
   - Folder tujuan final WAJIB selalu **`Antigravity Project`** yang dibaca dari `.env` lokal (`FINAL_OUTPUT_DIR`, tanpa path/username Windows hardcoded di repo public; fallback dinamis berbasis `%USERPROFILE%`).
   - Setelah render selesai di GitHub Actions **repo public**, arahkan `gh run download` ke `%TEMP%\gh-render-<RUN_ID>` (atau jalankan `python scripts/deliver_final_artifact.py --run-id <RUN_ID> --artifact <bundle-name> --longform`), lalu pindahkan **HANYA** 3 file final (`<output_name>.mp4`, `<output_name>.srt`, dan `<output_name>-chapters.txt`) ke `FINAL_OUTPUT_DIR`.
   - Verifikasi seluruh file final benar-benar ada di folder **`Antigravity Project`**, lalu hapus bersih seluruh file `.zip`, part bab sementara, dan folder ekstrak di `%TEMP%`.
6. **File Mentah Downloads:** Jangan pernah menghapus atau memindahkan file asli VO CapCut milik user di `%USERPROFILE%\Downloads`.

## 2. Standar Visual & Audio 16:9 (`1920x1080`, 30fps)
- **Struktur Durasi:** Pecah setiap episode menjadi 6–8 bab (@ 1–1,5 menit) agar nyaman dicopas ke CapCut dan aman dirender paralel di GitHub Actions tanpa *timeout*.
- **Gaya Visual Hybrid — STANDAR V4 Permanen (Cinematic Architectural Realism + Viral Retention Engine, wajib mulai `long02+`):**
  - Meningkatkan V3.5 (`ep60`, `ep68`, dan `long01` yang **tetap utuh dan tidak diubah**) menjadi **STANDAR V4** untuk seluruh episode long-form baru mulai **`long02` ke atas** dengan mengimpor shared toolkit deterministik **`src/utils/v4Realism.ts`** dan **`src/components/v4/`** (selang-seling **Full 3D 16:9** dan **Split-Screen** 60% 3D kiri + 40% Panel Infografis kanan).
  - **A. PILAR VISUAL REALISME V4 (WAJIB):**
    1. **Pencahayaan & Fake AO:** Wajib gunakan `V4LightingRig` (`THREE.ACESFilmicToneMapping`, `exposure ~1.0–1.1`, `ambientLight` rendah `0.25–0.35`, `hemisphereLight`, `directionalLight` matahari miring `35°–45°` `castShadow` max `1024x1024`, `shadow-bias` anti-shadow-acne), tempel `FakeAoShadow` (`64x64`) di pertemuan kolom/pelat/mesin, dan gelapkan sisi bawah pelat (*soffit*) ~25% via `getSoffitColor`.
    2. **Material PBR + Refleksi Lingkungan:** Wajib gunakan `createPbrMaterialMaps` (`map` + `bumpMap` + `roughnessMap`, seamless tiling `<= 256x256`) dan pasang `scene.environment` mini (`256x128`) via `PMREMGenerator` (`V4MiniEnvMap`) tanpa `Reflector`.
    3. **Anti-Aset Kartun:** **DILARANG** memakai pohon bola *icosahedron* polos, gedung latar kotak datar tanpa detail atap, atau serpihan simetris seragam. Wajib gunakan `OrganicTreeV4`, `BackgroundBuildingV4` + *fog* atmosferik kuat, dan `DebrisAndDustV4` deterministik.
    4. **Micro-Detail Arsitektur & Kedalaman Cutaway:** Sisi potongan *true front-open cutaway* wajib tebal berbevel + tekstur agregat beton halus (`CutawaySectionFrameV4` / `cutaway-aggregate`, selisih bidang `>= 0.03`). Eksterior jalan wajib memuat kanstin trotoar, aspal berbutir, dan tiang lampu tipis jika relevan. Komponen teknik utama wajib mendekati bentuk nyatanya (ulir, mur hex, washer, kanal C/IWF, tulangan nyata).
    5. **Finishing Sinematik (0% Beban WebGL):** Wajib bungkus output setiap bab dengan `CinematicOverlay` (`layout="longform"`, CSS vignette 10–15% + warm/cool *color grading* tipis + watermark `@DikitLagiEngineer`).
  - **B. PILAR VIRAL RETENTION ENGINE V4 (Diadaptasi Proporsional untuk Long-form 16:9, 8–12 Menit):**
    1. **Cold-Open Action-First Hook (0–15 Detik Pembuka Bab 1):** Buka langsung dengan anomali/klimaks visual paling dramatis (*flash-forward* lalu *rewind* singkat) dilengkapi `CalloutArrowHUD` (2–3 kata besar) sebelum `ChapterTitleCard`.
    2. **Ritme Visual & Pattern Interrupt (Tiap 5–10 Detik pada Narasi Mendalam):** Hindari kamera statis >8–10 detik; variasikan *wide establishing shot* -> *snap zoom* detail mekanis -> *true front-open cutaway* -> `SplitStage16x9` / `SplitComparisonBadge` (Desain Asli Hijau vs Revisi Salah Merah). Gunakan `getHandheldCameraOffset(frame)` halus + `getCameraShakeOffset(...)` (`0.3–0.5 dtk`) di titik benturan.
    3. **Jangkar Skala Manusia & Rolling Counter:** Setiap membahas beban/dimensi ekstrem, hadirkan pembanding familiar (`HumanScaleSilhouetteV4` proporsional, bukan balok) + `RollingCounterHUD` / `formatRollingCounter` (mis. `45 TON ≈ 30 MOBIL`).
    4. **Tension Buildup & Bullet-Time Klimaks Bab Utama:** Bangun ketegangan 3–4 detik lewat *stress heatmap* progresif (`getStressHeatmapColor`) + getaran mikro; pada momen kegagalan puncak terapkan **bullet-time 5% kecepatan** (`getBulletTimeProgress`) sambil kamera memutar ~30° mengelilingi serpihan melayang.
    5. **Audio Design Sinematik (`public/audio/sfx_v2/`):** Manfaatkan `tension_riser.mp3` (2 dtk sebelum klimaks), **cut-to-silence BGM total 0,4 dtk** (`getV4BgmVolume`) sebelum hantaman `sub_bass_impact.mp3` + `crack.mp3` / `steel_creak.mp3`, serta `ui_tick.mp3` saat angka/callout muncul.
    6. **Retensi Bab & Diskusi Organik:** Buka setiap bab dengan pertanyaan rasa ingin tahu (*open loop*), tutup bab utama dengan transisi mulus ke bab berikutnya, dan selipkan dilema desain tajam (bukan pertanyaan basa-basi) untuk memancing diskusi komentar & *watch time*.
  - **C. Determinisme & Guardrail Cloud (`--gl=swangle`):**
    - **WAJIB 100% deterministik** (`frame` + `mulberry32`, DILARANG `Math.random()` atau akumulasi `delta`) agar konsisten lintas render bab paralel.
    - `CanvasTexture <= 256x256`, `shadow-mapSize <= 1024x1024`, utamakan `InstancedMesh`, **DILARANG** `Reflector`, `Bloom`, `SSAO`, atau aset *high-poly* berat.
    - Untuk 16:9 subtitle karaoke tetap dilarang di tengah layar karena memakai `.srt` CC YouTube.
    - Tetap bebas karakter manusia kartun balok.
- **Aturan UI Khusus Layar Lebar (Berbeda dari Shorts):**
  - DILARANG memasang subtitle karaoke besar di tengah layar (subtitle disediakan terpisah sebagai file `.srt` untuk CC YouTube Studio).
  - Gunakan 4 komponen standar di `src/longform/components/`:
    1. `ChapterTitleCard.tsx` — pembuka bab 2,5 detik (nomor bab, judul besar, indikator posisi bab).
    2. `SplitStage16x9.tsx` — wadah layout fleksibel (Full 3D / Split 60:40).
    3. `LowerThirdBadge.tsx` — badge istilah teknis/angka standar sipil di pojok kiri bawah.
    4. `ProgressChapterBar.tsx` — garis tipis progres bab di tepi paling bawah layar.
- **Standar Audio Mixing:**
  - VO CapCut per bab (`public/audio/longform/<slug>/chXX.mp3`, kecepatan normal `1.0x`): `volume={1.0}`.
  - BGM (`public/audio/longform/bgm_longform.mp3`, loop penuh sepanjang video): volume tipis `0.055`, dengan *fade-in* 1 detik (30 frame) di awal bab (tepat setelah transisi `ChapterTitleCard`), *fade-out* 1 detik (30 frame) di akhir bab agar sambungan antar bab mulus saat digabung `ffmpeg`, dan *ducking* singkat ke `0.02` selama ~1 detik (~30 frame) saat SFX `crack`/`impact` berbunyi.
  - SFX (`public/audio/sfx_v2/`): `volume={0.32}` s/d `0.40`.

## 3. Infrastruktur Sekali Pakai (Cek & Bangun Jika Belum Ada)
Pastikan struktur dan file berikut tersedia di repo sebelum produksi episode pertama:

### A. Struktur Direktori
- `scripts/naskah_long/<slug>/` — naskah per bab (`ch01.txt` s/d `ch0N.txt`, UTF-8).
- `public/audio/longform/<slug>/` — audio MP3 normalisasi & `.srt` per bab (`ch01.mp3`, `ch01.srt`, dst.) + `public/audio/longform/bgm_longform.mp3` (BGM loop tipis standar).
- `src/longform/components/` — komponen UI reusable 16:9 (`ChapterTitleCard.tsx`, `SplitStage16x9.tsx`, `LowerThirdBadge.tsx`, `ProgressChapterBar.tsx`).
- `src/longform/episodes/<slug>/` — komponen adegan tiap bab.

### B. Skrip Lokal Ringan (`scripts/import_longform_vo.py`)
- Hanya memakai Python stdlib + `ffmpeg`/`ffprobe` + `git` + `gh` CLI.
- Argumen: `--episode <slug>` (contoh: `long01`) dan `--chapters <N>` (contoh: `7`).
- Tugas:
  1. Cari file `<slug>-ch01.*` s/d `<slug>-ch0N.*` di `%USERPROFILE%\Downloads` (mendukung `.mp3`, `.wav`, `.m4a`, `.aac`, `.mp4`, `.mov`).
  2. Ekstrak & konversi ke `public/audio/longform/<slug>/ch01.mp3` s/d `ch0N.mp3` (`44100 Hz`, `128k`, filter `loudnorm`, tanpa memotong huruf awal/akhir).
  3. Jika ada `bgm-longform.*` di `%USERPROFILE%\Downloads` dan `public/audio/longform/bgm_longform.mp3` belum ada, konversi otomatis (`44100 Hz`, `128k`, `loudnorm`) ke `public/audio/longform/bgm_longform.mp3`.
  4. Commit & push file audio ke `main`.
  5. Picu workflow `Generate Longform SRT`, pantau sampai `completed`, jalankan `git pull origin main`, lalu cetak durasi eksak setiap bab dan total durasi via `ffprobe`.

### C. Workflow Cloud 1: `.github/workflows/generate-longform-srt.yml` (`Generate Longform SRT`)
- Trigger: `workflow_dispatch` (`episode_slug`, `chapter_count`).
- Permissions: `contents: write`, Runner: `ubuntu-latest`, Python 3.10.
- Cache `pip` & `~/.cache/huggingface` (`actions/cache@v4`).
- Menjalankan `faster-whisper` (`model="base"`, `device="cpu"`, `compute_type="int8"`, `language="id"`, `word_timestamps=True`, `vad_filter=True`) untuk menghasilkan `ch01.srt` s/d `ch0N.srt`, lalu auto-commit & push ke `main` dengan `[skip ci]`.

### D. Workflow Cloud 2: `.github/workflows/render-longform-matrix.yml` (`Render Longform 16x9 Matrix`)
- Trigger: `workflow_dispatch`:
  - `episode_slug` (contoh: `long01`)
  - `compositions_json` (JSON array urutan Composition ID tiap bab, contoh: `["Long01Ch01","Long01Ch02",...]`)
  - `output_name` (contoh: `long01-5-kesalahan-fatal-bangun-rumah`)
- **Job 1 (`render-chapters`):**
  - `strategy.matrix` paralel membaca `fromJson(inputs.compositions_json)` (pakai index urut `01`, `02`, dst.).
  - Cache `node_modules` & Chromium, render `1920x1080` dengan `--gl=swangle`, upload masing-masing `part_<index>.mp4` sebagai artifact sementara.
- **Job 2 (`merge-final`, `needs: render-chapters`):**
  - Unduh seluruh `part_*.mp4` sesuai urutan bab.
  - Gabungkan mulus dengan `ffmpeg` concat menjadi `<output_name>.mp4`.
  - Hitung durasi aktual tiap `part_*.mp4` via `ffprobe` untuk menghasilkan:
    1. `<output_name>.srt` — gabungan seluruh `chXX.srt` dengan offset timestamp eksak sesuai durasi tiap part.
    2. `<output_name>-chapters.txt` — daftar timestamp YouTube (`00:00`, `00:48`, dst.) siap tempel di deskripsi video.
  - Upload 1 bundle artifact final berisi `<output_name>.mp4`, `<output_name>.srt`, dan `<output_name>-chapters.txt`.

## 4. SOP Eksekusi Setiap Episode Baru
1. **Sync & Prasyarat:** Jalankan `git pull origin main`. Pastikan infrastruktur Tahap 3 sudah lengkap.
2. **Simpan Naskah:** Tulis naskah per bab ke `scripts/naskah_long/<slug>/ch01.txt` s/d `ch0N.txt` (UTF-8).
3. **Impor VO CapCut & Generate SRT Cloud:**
   ```bash
   python scripts/import_longform_vo.py --episode <slug> --chapters <N>
   ```
4. **Build Komponen & Render Cloud:** Lengkapi adegan bab di `src/longform/episodes/<slug>/`, daftarkan ke `src/Root.tsx`, lulus `npx tsc --noEmit` (0 error), commit & push, lalu jalankan workflow **`Render Longform 16x9 Matrix`**.
5. **ATURAN PERMANEN DELIVERY OUTPUT:** Unduh bundle final dari GitHub Actions **repo public** ke `%TEMP%`, lalu pindahkan **HANYA** 3 file (`<output_name>.mp4`, `<output_name>.srt`, dan `<output_name>-chapters.txt`) ke folder **`Antigravity Project`** (`FINAL_OUTPUT_DIR` di `.env` lokal). **DILARANG KERAS** menyimpan atau meninggalkan file MP4 final di `%USERPROFILE%\Downloads` atau di dalam repo git. Verifikasi file final ada di `FINAL_OUTPUT_DIR`, lalu hapus bersih seluruh file zip/chunk/folder sementara di `%TEMP%`. (Direkomendasikan: `python scripts/deliver_final_artifact.py --run-id <RUN_ID> --artifact <bundle-name> --longform`).
6. **ATURAN PERMANEN SPREADSHEET KONTEN (WAJIB):**
   - **Spreadsheet tujuan:** `Database Konten - Dikit Lagi Engineer` (tab `Konten`, berada di folder Google Drive `SIPIL HEBAT`; Spreadsheet ID dibaca HANYA dari `.env` lokal sebagai `CONTENT_SHEET_ID`).
   - **Struktur baku 4 kolom (`A:D`):** `Tanggal` | `Episode` | `Caption/Deskripsi` | `Judul (untuk video youtube)`
     - Kolom C (`Caption/Deskripsi`): 1 caption universal untuk IG, TikTok, dan YouTube (judul/hook + ringkasan + daftar timestamp chapter dari `<output_name>-chapters.txt` + 1 baris kosong + hashtag di bagian bawah dalam sel yang sama).
     - Kolom D (`Judul (untuk video youtube)`): judul YouTube yang sinkron, jelas, dan akurat terhadap isi video (tanpa clickbait berlebihan).
     - **DILARANG** memisah kolom caption per platform, menambah kolom baru, atau menulis rentang parsial `A2:C` (WAJIB selalu baca/tulis/urutkan penuh **`A2:D`** agar Kolom D tidak pernah bergeser!).
   - **Format baku:** Header `A1:D1` bold + `MIDDLE` + freeze baris 1 + latar biru lembut; seluruh baris data `A2:D1000` wajib rata atas (**`verticalAlignment = TOP`**) dan **`wrapStrategy = WRAP`** (`CENTER` untuk kolom `A` & `B`, `LEFT` untuk kolom `C` & `D`).
   - **Urutan & auto-sort wajib:** Seluruh pengisian/pembaruan spreadsheet **WAJIB** melalui `scripts/sync_caption_gsheets.py` (**DILARANG** append manual lewat CLI mentah yang melewati mekanisme auto-sort). Urutan baris tab `Konten` WAJIB selalu terurut numerik menaik terpadu:
     - Blok Shorts: baik format `ep<N>` maupun angka polos `<N>` (mis. `040`/`ep40`, ..., `ep56`, `ep57`, `ep60`, dst.) diurutkan berdasarkan nilai numerik `int(N)` dan dideduplikasi dengan kunci angka yang sama.
     - Blok Long-form: `long<N>` / `L<N>` (mis. `long01`, `L001`, `long02`, ...) diurutkan numerik menaik di bawah blok Shorts.
     - Gunakan `--sort-only` bila perlu merapikan urutan seluruh `A2:D` tanpa mengubah caption/judul.
   - **Default murni edukasi TANPA affiliate**, kecuali jika prompt episode secara eksplisit meminta `konten+affiliate`.
   - **Eksekusi otomatis di akhir setiap episode (setelah `-chapters.txt` tersedia, WAJIB menyertakan `--judul`):**
     ```bash
     python scripts/sync_caption_gsheets.py --episode <slug> --caption "<judul/hook + ringkasan + chapters + baris kosong + hashtag>" --judul "<judul video YouTube>"
     ```
     (bisa juga memisahkan hashtag dengan `--hashtags "<hashtag>"` dan opsional `--tanggal YYYY-MM-DD`; saat update tanpa `--judul`, judul lama dipertahankan otomatis).
   - **Keamanan repo public:** DILARANG menaruh Spreadsheet ID, Folder ID, URL spreadsheet, token, atau email pribadi di kode, log, commit, maupun `SKILL.md`.
