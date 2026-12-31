---
trigger: always_on
description: Aturan produksi episode civil-3d-diorama: VO CapCut + Auto-SRT Cloud (GitHub Actions), render 100% cloud tanpa instal AI lokal atau render lokal.
---

# ATURAN PRODUKSI `civil-3d-diorama` (`konten-3d-remotion`)

Aturan ini berlaku otomatis untuk setiap episode baru di repository `fadlylearn-alt/konten-3d-remotion`.

## 1. Aturan Keras Hardware & Cloud-Only
1. **DILARANG** menginstal atau menjalankan PyTorch, Chatterbox, `faster-whisper`, Docker, atau model AI apa pun secara lokal di laptop Windows.
2. **DILARANG** menjalankan `npm run dev`, Remotion Studio, browser preview 3D, `npx remotion still`, mengunduh Chromium, atau render MP4 lokal.
3. Pembuatan SRT otomatis WAJIB berjalan di GitHub Actions (**`Generate SRT Cloud`**), dan render video WAJIB di GitHub Actions **repo public** (**`Render 3D Video Remotion`**, `--gl=swangle`).
4. WAJIB menjalankan `git pull origin main` sebelum memulai pekerjaan dan wajib lulus `npx tsc --noEmit` (0 error) sebelum commit & push tahap render.

## 2. Alur Voiceover Default: VO CapCut + Auto-SRT Cloud
- File sumber VO diekspor dari CapCut ke folder `%USERPROFILE%\Downloads` dengan nama `vo-<N>.*` (ekstensi audio/video apa saja: `.mp3`, `.wav`, `.m4a`, `.aac`, `.mp4`, `.mov`, dll.).
- Impor VO & buat SRT otomatis di cloud dengan:
  ```bash
  python scripts/import_capcut_vo.py --episode <N>
  ```
  - Skrip ini mengekstrak & mengonversi audio ke `public/audio/video_<N>.mp3` (`44100 Hz`, `128k`, normalisasi `loudnorm`, trim hening panjang >0.4s di awal/akhir saja tanpa memotong huruf dan tanpa menghapus file asli di Downloads).
  - Melakukan `git commit` & `git push` file `public/audio/video_<N>.mp3` dan `scripts/naskah/video_<N>.txt` ke `main`.
  - Memicu workflow GitHub Actions **`Generate SRT Cloud`** (`faster-whisper`, `model="base"`, `cpu`, `int8`, `language="id"`, `word_timestamps=True`, `vad_filter=True`, non-overlap, 2–4 kata/cue — tanpa PyTorch & tanpa Chatterbox).
  - Menarik `public/audio/video_<N>.srt` kembali ke lokal dan mencetak durasi eksak MP3 via `ffprobe`.

## 3. Aturan UI V2/V4 Viral (WAJIB)
1. **DILARANG** memasang kotak Header/Eyebrow permanen di atas layar.
2. **DILARANG** memasang Stepper 4 tahap di atas/tengah layar.
3. **DILARANG** memasang layar End CTA gelap 3.5 detik, buffer panjang di akhir video, atau **kalimat penutup CTA lisan** (mulai `ep76+`, wajib pakai **Seamless Loop** + *watermark* tipis `@DikitLagiEngineer` dari `CinematicOverlay`).
4. **DILARANG** memasang kotak hitam tebal di belakang subtitle — gunakan teks putih tebal dengan stroke/drop-shadow gelap pekat + highlight kata aktif kuning (`#FACC15`), spasi bersih (`display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', columnGap: 20, rowGap: 10`, setiap `<span>` kata `display: 'inline-block', padding: '0 4px'`). Di atas latar outdoor/dunia nyata, gunakan latar *pill* gelap semi-transparan tipis (`rgba(9, 13, 22, 0.28)`–`0.45`) agar tetap kontras tinggi tanpa terasa seperti kotak hitam tebal.
5. **DILARANG** memasang kartu Affiliate / tombol keranjang.

## 3B. STANDAR V4 PERMANEN — Cinematic Architectural Realism + Viral Retention Engine (WAJIB mulai `ep76+`)
Standar ini meningkatkan V3.5 (`ep60`, `ep68`–`ep75`, tetap dipertahankan utuh dan tidak diubah) menjadi **STANDAR V4** untuk seluruh episode baru (**`ep76` ke atas**). Rujukan lengkap ada di `SKILL.md` root repo dan shared toolkit deterministik `src/utils/v4Realism.ts` + `src/components/v4/`.

### A. Pilar Visual Realisme V4
1. **Pencahayaan & Fake AO:** Wajib gunakan `V4LightingRig` (`THREE.ACESFilmicToneMapping`, `exposure ~1.0–1.1`, `ambientLight` rendah `0.25–0.35`, `hemisphereLight`, `directionalLight` matahari miring `35°–45°` `castShadow` max `1024x1024`, `shadow-bias` rapi anti-shadow-acne), tempel `FakeAoShadow` di pangkal/puncak kolom/mesin/dinding-lantai, dan gelapkan *soffit* ~25% via `getSoffitColor`.
2. **Material PBR + Refleksi Lingkungan:** Wajib gunakan `createPbrMaterialMaps` (`map` + `bumpMap` + `roughnessMap`, seamless tiling `<= 256x256`) dan pasang `scene.environment` mini (`256x128`) lewat `PMREMGenerator` (`V4MiniEnvMap`) tanpa `Reflector`.
3. **Anti-Aset Kartun:** **DILARANG** memakai pohon bola *icosahedron* polos, gedung latar kotak datar tanpa detail atap, atau serpihan simetris seragam. Wajib gunakan `OrganicTreeV4`, `BackgroundBuildingV4` + *fog* atmosferik kuat, dan `DebrisAndDustV4` deterministik.
4. **Micro-Detail Arsitektur & Kedalaman Cutaway:** Sisi potongan *true front-open cutaway* wajib tebal berbevel + tekstur `cutaway-aggregate` (`CutawaySectionFrameV4`, selisih bidang `>= 0.03`). Eksterior jalan wajib memuat kanstin trotoar, aspal berbutir, dan tiang lampu tipis jika relevan.
5. **Finishing Sinematik (0% WebGL):** Wajib bungkus output video dengan `CinematicOverlay` (CSS vignette 10–15% + warm/cool *color grading* tipis + watermark `@DikitLagiEngineer`).

### B. Pilar Viral Retention Engine V4 (WAJIB Shorts 9:16)
1. **0–3 Detik Action-First Hook:** Frame pertama langsung menampilkan anomali/klimaks visual (*flash-forward* 1,5 dtk -> *rewind* cepat) + **`CalloutArrowHUD` (2–3 kata besar)** agar menghentikan *scroll* meski tanpa suara.
2. **Pattern Interrupt Tiap 3–5 Detik:** Dilarang kamera statis/orbit lambat >5 detik. Variasikan *wide shot* -> *snap zoom* mekanis -> *true front-open cutaway* -> perbandingan *split* Hijau vs Merah (`SplitComparisonBadge`). Wajib pakai `getHandheldCameraOffset(frame)` + `getCameraShakeOffset(...)` (`0.3–0.5 dtk`) di titik benturan.
3. **Jangkar Skala Manusia & Rolling Counter:** Setiap menyebut beban/dimensi ekstrem, tampilkan pembanding familiar (`HumanScaleSilhouetteV4` proporsional, bukan balok) + `RollingCounterHUD` / `formatRollingCounter` (mis. `45 TON ≈ 30 MOBIL`).
4. **Tension Buildup & Bullet-Time Klimaks:** Bangun ketegangan 3–4 dtk lewat *stress heatmap* progresif (`getStressHeatmapColor`: abu -> kuning -> oranye -> merah + getaran mikro). Di detik klimaks jalankan **bullet-time 5% kecepatan** (`getBulletTimeProgress`) sambil kamera memutar ~30° mengelilingi serpihan melayang.
5. **Audio Design Sinematik (`public/audio/sfx_v2/`):** `tension_riser.mp3` 2 dtk sebelum klimaks -> **cut-to-silence BGM total 0,4 dtk** (`getV4BgmVolume`) -> hantam `sub_bass_impact.mp3` + `crack.mp3` / `steel_creak.mp3`, serta `ui_tick.mp3` saat angka/callout muncul.
6. **Durasi Sweet-Spot & Seamless Loop:** Target ideal **`45–58 detik`** (~115–140 kata padat). **DILARANG** CTA lisan penutup. Kalimat akhir wajib menyambung gramatikal & ritmis ke kalimat pertama (*Seamless Loop*).
7. **Pemicu Komentar Debat Organik:** Tutup/sisipkan dilema tajam yang membelah opini penonton (bukan pertanyaan basa-basi "iya/tidak").

### C. Determinisme & Guardrail `--gl=swangle`
- **WAJIB 100% deterministik** (`frame` + `mulberry32`, DILARANG `Math.random()` / akumulasi `delta`).
- `CanvasTexture <= 256x256`, `shadow-mapSize <= 1024x1024`, **DILARANG** `Reflector`, `Bloom`, `SSAO`, atau aset *high-poly* berat.

## 4. Urutan Wajib Produksi Setiap Episode
1. Simpan naskah `scripts/naskah/video_<N>.txt`.
2. Jalankan `python scripts/import_capcut_vo.py --episode <N>` (ambil VO CapCut dari Downloads + generate SRT via **`Generate SRT Cloud`**).
3. Audit & rapikan typo `public/audio/video_<N>.srt` terhadap naskah **TANPA mengubah timestamp**, lalu cek durasi eksak via `ffprobe` (`public/audio/video_<N>.mp3`).
4. Build komponen Remotion 3D V2 + data subtitle karaoke (berdasarkan SRT/durasi baru), daftarkan composition di `src/Root.tsx`, lalu lulus `npx tsc --noEmit` (0 error).
5. `git commit` dan `git push` seluruh perubahan ke `main`.
6. Picu workflow **`Render 3D Video Remotion`** (`gh workflow run "Render 3D Video Remotion" -f composition_id=<CompID> -f output_name=<slug> -f chunks=6`, default **6 runner paralel + cache + `--for-seamless-aac-concatenation` & re-encode AAC di `merge`**).
7. **ATURAN PERMANEN DELIVERY OUTPUT (WAJIB):**
   - **DILARANG KERAS** menyimpan atau meninggalkan hasil video MP4 final di `%USERPROFILE%\Downloads` atau di dalam folder repo git.
   - Folder tujuan final WAJIB selalu **`Antigravity Project`** yang dibaca dari `.env` lokal (`FINAL_OUTPUT_DIR`, tanpa menulis username Windows secara hardcoded di repo public; gunakan resolusi dinamis berbasis `%USERPROFILE%` bila fallback diperlukan).
   - Semua proses `gh run download` WAJIB diarahkan ke direktori sementara (`%TEMP%\gh-render-<RUN_ID>`), lalu **HANYA 1 file `.mp4` final** yang dipindahkan ke `FINAL_OUTPUT_DIR` (jangan mengunduh artifact `chunk-*` sementara). Direkomendasikan memakai:
     ```bash
     python scripts/deliver_final_artifact.py --run-id <RUN_ID> --artifact <slug>-final
     ```
   - Setelah dipindahkan, **verifikasi** file `.mp4` final benar-benar ada dan tidak kosong di folder **`Antigravity Project`**, lalu hapus bersih seluruh file `.zip`/chunk/folder ekstrak sementara di `%TEMP%`.
   - File sumber VO CapCut di `%USERPROFILE%\Downloads` tetap tidak boleh dipindahkan atau dihapus.
8. **ATURAN PERMANEN SPREADSHEET KONTEN (WAJIB):**
   - **Spreadsheet tujuan:** `Database Konten - Dikit Lagi Engineer` (tab `Konten`, berada di folder Google Drive `SIPIL HEBAT`; Spreadsheet ID dibaca HANYA dari `.env` lokal sebagai `CONTENT_SHEET_ID`).
   - **Struktur baku 4 kolom (`A:D`):** `Tanggal` | `Episode` | `Caption/Deskripsi` | `Judul (untuk video youtube)`
     - Kolom C (`Caption/Deskripsi`): 1 caption universal untuk IG, TikTok, dan YouTube (hook + isi ringkas + 1 baris kosong + hashtag di bagian bawah dalam sel yang sama).
     - Kolom D (`Judul (untuk video youtube)`): judul YouTube yang sinkron, singkat, jelas, dan akurat terhadap isi video (tanpa clickbait berlebihan).
     - **DILARANG** memisah kolom caption per platform, menambah kolom baru, atau menulis rentang parsial `A2:C` (WAJIB selalu baca/tulis/urutkan penuh **`A2:D`** agar Kolom D tidak pernah bergeser!).
   - **Standar gaya caption Shorts (WAJIB):** Singkat & biasa saja (**2–4 kalimat padat, ±25–55 kata**): 1 kalimat hook singkat → 1–2 kalimat inti teknis sesuai video → opsional 1 pertanyaan ringan di akhir. **WAJIB maksimal 5 hashtag** (4–5 hashtag paling relevan termasuk `#DikitLagiEngineer`), dipisah 1 baris kosong di bagian bawah dalam sel yang sama.
   - **Format baku:** Header `A1:D1` bold + `MIDDLE` + freeze baris 1 + latar biru lembut; seluruh baris data `A2:D1000` wajib rata atas (**`verticalAlignment = TOP`**) dan **`wrapStrategy = WRAP`** (`CENTER` untuk kolom `A` & `B`, `LEFT` untuk kolom `C` & `D`).
   - **Urutan & auto-sort wajib:** Seluruh pengisian/pembaruan spreadsheet **WAJIB** melalui `scripts/sync_caption_gsheets.py` (**DILARANG** append manual lewat CLI mentah yang melewati mekanisme auto-sort). Urutan baris tab `Konten` WAJIB selalu terurut numerik menaik terpadu:
     - Blok Shorts: baik format `ep<N>` maupun angka polos `<N>` (mis. `040`/`ep40`, `041`/`ep41`, ..., `ep56`, `ep57`, `ep58`, `ep59`, `ep60`, dst.) diurutkan berdasarkan nilai numerik `int(N)` dan dideduplikasi dengan kunci angka yang sama.
     - Blok Long-form: `long<N>` / `L<N>` (mis. `long01`, `L001`, `long02`, ...) diurutkan numerik menaik di bawah blok Shorts.
     - Gunakan `--sort-only` bila perlu merapikan urutan seluruh `A2:D` tanpa mengubah caption/judul.
   - **Default murni edukasi TANPA affiliate**, kecuali jika prompt episode secara eksplisit meminta `konten+affiliate`.
   - **Eksekusi otomatis di akhir setiap episode (WAJIB menyertakan `--judul`):**
     ```bash
     python scripts/sync_caption_gsheets.py --episode ep<N> --caption "<caption universal + baris kosong + hashtag>" --judul "<judul video YouTube>"
     ```
     (bisa juga memisahkan hashtag dengan `--hashtags "<hashtag>"` dan opsional `--tanggal YYYY-MM-DD`; saat update tanpa `--judul`, judul lama dipertahankan otomatis).
   - **Keamanan repo public:** DILARANG menaruh Spreadsheet ID, Folder ID, URL spreadsheet, token, atau email pribadi di kode, log, commit, maupun file aturan/`SKILL.md`.
