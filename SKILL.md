---
name: civil-3d-shorts-v4
description: Standar produksi permanen Shorts 9:16 (1080x1920, 30fps) channel "Dikit Lagi Engineer" di repo konten-3d-remotion — STANDAR V4: Cinematic Architectural Realism + Viral Retention Engine (wajib mulai ep76 ke atas).
---

# SKILL: Produksi Shorts 9:16 — STANDAR V4 (Mulai `ep76+`)

Aturan ini mengunci **STANDAR V4: CINEMATIC ARCHITECTURAL REALISM + VIRAL RETENTION ENGINE** untuk seluruh episode Shorts 9:16 baru (**mulai `ep76` ke atas**) di repository public `fadlylearn-alt/konten-3d-remotion`.
Episode lama (`ep57`–`ep75`, `long01`) **DILARANG** diubah atau dirusak.

---

## 1. Aturan Keras Cloud, Determinisme & Keamanan Repo Public (WAJIB)
1. **Git Sync Wajib:** Jalankan `git pull origin main` sebelum menyentuh file apa pun.
2. **100% Cloud-Only:**
   - **DILARANG** menjalankan `npm run dev`, Remotion Studio, preview browser 3D, `npx remotion still`, mengunduh Chromium, atau render MP4 lokal.
   - **DILARANG** menginstal atau menjalankan PyTorch, Chatterbox, `faster-whisper`, Docker, atau inferensi AI lokal di laptop Windows.
   - Pembuatan `.srt` WAJIB lewat GitHub Actions (**`Generate SRT Cloud`**).
   - Render video final WAJIB lewat GitHub Actions (**`Render 3D Video Remotion`**, default **6x Parallel Matrix + trek audio WAV utuh**, `--gl=swangle`).
3. **100% Deterministik (Anti-Loncatan 6x Matrix):**
   - Seluruh animasi (kamera *handheld micro-drift*, *camera shake*, serpihan beton, partikel debu, pohon multi-klaster, *rolling counter*, *bullet-time*) **WAJIB** dihitung murni dari `frame` dan seeded PRNG (`mulberry32` di `src/utils/v4Realism.ts`).
   - **DILARANG KERAS** memakai `Math.random()` mentah atau akumulasi `delta`.
4. **Guardrail Performa `--gl=swangle`:**
   - Seluruh `CanvasTexture <= 256x256`.
   - Seluruh `shadow-mapSize <= 1024x1024`.
   - **DILARANG** memakai `Reflector`, `Bloom`, `SSAO`, atau aset *high-poly* berat.
5. **Keamanan Repo Public:**
   - **DILARANG** menaruh Spreadsheet ID, Folder ID, URL spreadsheet, token, email, atau path lokal berisi username Windows di kode, commit, maupun `SKILL.md`.
6. **Validasi Wajib:** Lulus `npx tsc --noEmit` (0 error) sebelum commit & push tahap render.

---

## 2. Shared Toolkit V4 Deterministik (Wajib Dipakai di `ep76+`)
Seluruh episode baru wajib mengimpor helper reusable tanpa menulis ulang dari nol:
- **`src/utils/v4Realism.ts`:**
  - `V4_GL_CONFIG` & `V4_TONE_MAPPING_CONFIG` (`THREE.ACESFilmicToneMapping`, `toneMappingExposure: 1.06`)
  - `mulberry32(seed)` (seeded PRNG deterministik)
  - `createMiniEnvMap(preset)` (`256x128` equirectangular sky + warm horizon + city silhouette)
  - `createPbrMaterialMaps(type, options)` (`map`, `bumpMap`, `roughnessMap` seamless tiling `<= 256x256` untuk `concrete-formwork`, `cutaway-aggregate`, `asphalt`, `architectural-wall`, `rebar-ribbed`)
  - `createAoTexture(mode, strength)` (`64x64` radial/linear Fake AO)
  - `getSoffitColor(hexColor, 0.25)` (sisi bawah pelat lantai 25% lebih gelap)
  - `getStressHeatmapColor(stress01)` (abu -> kuning -> oranye -> merah kritis)
  - `getHandheldCameraOffset(frame)` (*micro-drift* sinus halus)
  - `getCameraShakeOffset(frame, impactFrame, durationFrames, intensity)` (getaran deterministik `0.3–0.5 dtk`)
  - `getBulletTimeProgress(frame, slowStartFrame, slowEndFrame, 0.05)` (slow-mo 5% kecepatan)
  - `formatRollingCounter(frame, startFrame, endFrame, fromVal, toVal, options)` (termasuk konversi skala manusia `45 TON ≈ 30 MOBIL`)
  - `getV4BgmVolume(frame, totalFrames, options)` (fade + **cut-to-silence BGM 0,4 detik**)
  - `V4_SFX_PATHS` (katalog jalur SFX sinematik)
- **`src/components/v4/`** (barrel `src/components/v4/index.ts`):
  - `V4LightingRig`, `V4MiniEnvMap`, `V4ToneMappingController`
  - `FakeAoShadow`
  - `OrganicTreeV4`, `BackgroundBuildingV4`, `DebrisAndDustV4`
  - `CutawaySectionFrameV4`, `HumanScaleSilhouetteV4`
  - `CinematicOverlay` (0% beban WebGL: CSS vignette 10–15% + warm/cool grading + watermark tipis `@DikitLagiEngineer`)
  - `CalloutArrowHUD`, `SplitComparisonBadge`, `RollingCounterHUD`

---

## 3. Pilar Visual Realisme V4 (WAJIB)
1. **Pencahayaan & Fake AO:**
   - Wajib pakai `V4LightingRig` (`ACESFilmicToneMapping`, `exposure ~1.0–1.1`, `ambientLight` rendah `0.25–0.35`, `hemisphereLight` langit sejuk + tanah hangat, `directionalLight` matahari miring `35°–45°` `castShadow` max `1024x1024` dengan `shadow-bias` rapi anti-shadow-acne).
   - Tempel `FakeAoShadow` di pangkal & puncak kolom, bawah mesin/unit atap, serta pertemuan dinding–lantai.
   - Gelapkan sisi bawah pelat (*soffit*) sekitar ~25% via `getSoffitColor`.
2. **Material PBR + Refleksi Lingkungan:**
   - Wajib pakai `map` + `bumpMap` + `roughnessMap` (`<= 256x256`, seamless tiling) via `createPbrMaterialMaps`.
   - Wajib pasang `scene.environment` mini (`256x128`) lewat `PMREMGenerator` (`V4MiniEnvMap` / `V4LightingRig`) agar kaca gedung & logam baja memiliki pantulan langit/cakrawala realistis tanpa `Reflector`.
3. **Anti-Aset Kartun:**
   - **DILARANG** memakai pohon bola *icosahedron* polos, gedung latar kotak datar tanpa detail atap, atau serpihan simetris seragam.
   - Wajib pakai `OrganicTreeV4` (batang bercabang + 5–7 klaster dedaunan beda ukuran & gradasi hijau), `BackgroundBuildingV4` (parapet + kotak utilitas atap + menyatu *fog* atmosferik kuat), dan `DebrisAndDustV4` deterministik.
4. **Micro-Detail Arsitektur & Kedalaman Cutaway:**
   - Sisi potongan *true front-open cutaway* wajib diberi ketebalan dinding/*bevel* + tekstur agregat beton halus (`CutawaySectionFrameV4` / `cutaway-aggregate`, bukan bidang tipis seperti kardus). Selisih bidang `>= 0.03` anti Z-fighting.
   - Eksterior jalan wajib memuat kanstin trotoar, aspal berbutir (`asphalt`), dan tiang lampu tipis jika relevan.
   - Komponen teknik utama wajib mendekati bentuk mekanis nyatanya (batang ulir, mur hex, washer, kanal C/IWF, tulangan nyata).
5. **Finishing Sinematik (0% Beban WebGL):**
   - Wajib bungkus output video dengan `CinematicOverlay` (CSS vignette 10–15% + subtle warm-highlight/cool-shadow *color grading* + watermark tipis `@DikitLagiEngineer` di pojok aman).
6. **Subtitle Karaoke Kontras Tinggi (Khusus Shorts 9:16):**
   - Dilarang kotak Header/Eyebrow permanen, Stepper 4 tahap, layar End CTA gelap, atau kartu affiliate.
   - Subtitle karaoke wajib spasi flex bersih (`columnGap: 20, rowGap: 10`), kata aktif kuning `#FACC15` + stroke/drop-shadow gelap pekat, latar *pill* gelap semi-transparan tipis (`rgba(9, 13, 22, 0.28)`–`0.45`).

---

## 4. Pilar Viral Retention Engine V4 (WAJIB Shorts 9:16)
1. **0–3 Detik Action-First Hook:**
   - Frame pertama WAJIB langsung memperlihatkan anomali/klimaks visual (retakan memerah, struktur melintir, atau *flash-forward* 1,5 detik momen fatal lalu *rewind* cepat).
   - Wajib dilengkapi **`CalloutArrowHUD` + 2–3 kata besar** agar langsung menghentikan *scroll* meski ditonton tanpa suara (*muted*).
2. **Pattern Interrupt Tiap 3–5 Detik:**
   - Dilarang membiarkan 1 sudut kamera statis/orbit lambat lebih dari 5 detik.
   - Variasikan ritme: *wide shot* -> *snap zoom* detail mekanis -> *true front-open cutaway* -> perbandingan *split* Hijau vs Merah (`SplitComparisonBadge`).
   - Seluruh kamera wajib memakai *handheld micro-drift* halus (`getHandheldCameraOffset`) + *camera shake* `0.3–0.5 detik` (`getCameraShakeOffset`) di titik benturan.
3. **Jangkar Skala Manusia & Rolling Counter:**
   - Setiap menyebut beban/dimensi ekstrem, wajib tampilkan objek pembanding familiar di dekat struktur (mobil/bus/siluet figur manusia proporsional via `HumanScaleSilhouetteV4`, **BUKAN** kartun balok).
   - Wajib sertakan `RollingCounterHUD` / `formatRollingCounter` dengan konversi skala manusia instan (mis. `45 TON ≈ 30 MOBIL`).
4. **Tension Buildup & Bullet-Time Klimaks:**
   - Bangun ketegangan 3–4 detik sebelum kegagalan/momen puncak lewat *stress heatmap* progresif (`getStressHeatmapColor`: abu -> kuning -> oranye -> merah) + getaran mikro.
   - Di detik klimaks, jalankan **bullet-time / slow-mo (5% kecepatan)** via `getBulletTimeProgress` sambil kamera memutar ~30° mengelilingi serpihan melayang + memunculkan garis ukur teknis.
5. **Audio Design Sinematik (`public/audio/sfx_v2/`):**
   - Daftar aset SFX tersedia (termasuk generator `scripts/generate_sfx_v4.py`):
     - `tension_riser.mp3` (2.00s) — putar 2 detik menjelang klimaks.
     - `sub_bass_impact.mp3` (0.95s) — hantam tepat sesudah *cut-to-silence*.
     - `steel_creak.mp3` (1.20s) — derit baja / regangan struktur.
     - `ui_tick.mp3` (0.06s) — tick lembut saat *rolling counter* / *callout* muncul.
     - SFX eksisting: `crack.mp3`, `impact.mp3`, `whoosh.mp3`, `pop.mp3`, `vine_boom.mp3`, `bgm_pulse.mp3`.
   - **Pola wajib klimaks:** *Tension Riser* 2 detik sebelum klimaks -> **Cut-to-Silence BGM total selama 0,4 detik (12 frame @ 30fps)** via `getV4BgmVolume` tepat sebelum momen paling fatal -> hantam `sub_bass_impact.mp3` + SFX retakan/mekanis spesifik (`crack.mp3` / `steel_creak.mp3`).
6. **Durasi Sweet-Spot & Seamless Loop (Khusus Shorts 9:16):**
   - Target durasi Shorts ideal **`45–58 detik`** (~115–140 kata padat langsung ke inti cerita, hindari bertele-tele >75 detik).
   - **DILARANG** memakai kalimat penutup CTA lisan seperti `"Tulis di komentar dan follow Dikit Lagi Engineer!"` yang memicu penonton langsung *swipe* di 4 detik terakhir.
   - Wajib gunakan **Seamless Loop** (kalimat penutup menyambung gramatikal & ritmis langsung ke kalimat pertama saat video berulang). Identitas `@DikitLagiEngineer` tampil bersih sebagai *watermark* halus di `CinematicOverlay`.
7. **Pemicu Komentar Debat Organik:**
   - Sisipkan/tutup dengan dilema tajam yang membelah opini penonton (visualisasi singkat di HUD/narasi) untuk memicu diskusi komentar & *rewatch* gratis — bukan pertanyaan basa-basi `"iya/tidak"`.

---

## 5. Urutan Produksi, Delivery & Google Sheets (TETAP PERMANEN)
1. `git pull origin main`
2. Simpan naskah `scripts/naskah/video_<N>.txt` (45–58 dtk, ~115–140 kata, Seamless Loop, tanpa CTA lisan penutup).
3. Jalankan `python scripts/import_capcut_vo.py --episode <N>` (VO CapCut dari Downloads + **`Generate SRT Cloud`**).
4. Audit typo `public/audio/video_<N>.srt` tanpa mengubah timestamp, cek durasi eksak via `ffprobe`.
5. Bangun episode dengan Shared Toolkit V4 (`src/utils/v4Realism.ts` + `src/components/v4/`), daftarkan di `src/Root.tsx`, lulus `npx tsc --noEmit` (0 error).
6. Commit & push ke `main`, lalu jalankan **`Render 3D Video Remotion`** (`chunks=6`, 6x Parallel Matrix + uncut WAV, `--gl=swangle`).
7. **ATURAN PERMANEN DELIVERY OUTPUT:**
   - **DILARANG KERAS** menyimpan/meninggalkan MP4 final di `%USERPROFILE%\Downloads` atau di dalam repo git.
   - Tujuan final WAJIB folder **`Antigravity Project`** (`FINAL_OUTPUT_DIR` di `.env` lokal). Gunakan:
     ```bash
     python scripts/deliver_final_artifact.py --run-id <RUN_ID> --artifact <slug>-final
     ```
   - Verifikasi file MP4 final ada dan tidak kosong di `FINAL_OUTPUT_DIR`, lalu bersihkan `%TEMP%\gh-render-<RUN_ID>`.
   - Jangan pernah menghapus atau memindahkan file VO mentah CapCut di `%USERPROFILE%\Downloads`.
8. **ATURAN PERMANEN SPREADSHEET KONTEN (4 KOLOM `A:D`):**
   - Struktur baku: `Tanggal` | `Episode` | `Caption/Deskripsi` | `Judul (untuk video youtube)`.
   - WAJIB lewat `python scripts/sync_caption_gsheets.py --episode ep<N> --caption "<caption + baris kosong + max 5 hashtag>" --judul "<judul YouTube>"` (baca/tulis/urutkan penuh `A2:D`, Spreadsheet ID hanya dari `.env` lokal sebagai `CONTENT_SHEET_ID`).
   - Default murni edukasi tanpa affiliate kecuali diminta eksplisit `konten+affiliate`.
