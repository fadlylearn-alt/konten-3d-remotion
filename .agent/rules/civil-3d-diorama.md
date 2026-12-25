---
trigger: always_on
description: Aturan produksi episode civil-3d-diorama: VO CapCut + Auto-SRT Cloud (GitHub Actions), render 100% cloud tanpa instal AI lokal atau render lokal.
---

# ATURAN PRODUKSI `civil-3d-diorama` (`konten-3d-remotion`)

Aturan ini berlaku otomatis untuk setiap episode baru di repository `fadlylearn-alt/konten-3d-remotion`.

## 1. Aturan Keras Hardware & Cloud-Only
1. **DILARANG** menginstal atau menjalankan PyTorch, Chatterbox, `faster-whisper`, Docker, atau model AI apa pun secara lokal di laptop Windows.
2. **DILARANG** menjalankan `npm run dev`, Remotion Studio, browser preview 3D, `npx remotion still`, mengunduh Chromium, atau render MP4 lokal.
3. Pembuatan SRT otomatis WAJIB berjalan di GitHub Actions (**`Generate SRT Cloud`**), dan render video WAJIB di GitHub Actions (**`Render 3D Video Remotion`**, `--gl=swangle`).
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

## 3. Aturan UI V2 Viral (WAJIB)
1. **DILARANG** memasang kotak Header/Eyebrow permanen di atas layar.
2. **DILARANG** memasang Stepper 4 tahap di atas/tengah layar.
3. **DILARANG** memasang layar End CTA gelap 3.5 detik atau buffer panjang di akhir video.
4. **DILARANG** memasang kotak hitam tebal di belakang subtitle — gunakan teks putih tebal dengan stroke/drop-shadow gelap pekat + highlight kata aktif kuning (`#FACC15`), spasi bersih (`display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', columnGap: 20, rowGap: 10`, setiap `<span>` kata `display: 'inline-block', padding: '0 4px'`). Di atas latar outdoor/dunia nyata, gunakan latar *pill* gelap semi-transparan tipis (`rgba(9, 13, 22, 0.28)`–`0.45`) agar tetap kontras tinggi tanpa terasa seperti kotak hitam tebal.
5. **DILARANG** memasang kartu Affiliate / tombol keranjang.

## 3B. Standar Visual V3 Permanen — World-First Stylized 3D (WAJIB)
Standar ini menggantikan latar studio putih / lantai grid polos (referensi resmi: `ep60` Menara Miring Pisa):
1. **Lingkungan Dunia Nyata Kontekstual (WAJIB):**
   - **DILARANG** memakai lantai grid studio putih polos atau kotak diorama kecil yang mengambang.
   - Setiap episode WAJIB punya **SkyDome / langit gradien atmosferik**, **kabut cakrawala (`fog`)** yang menyatu mulus ke horizon, serta **lingkungan *low-poly* kontekstual** sesuai topik:
     - **Sejarah / outdoor / jembatan / bendungan:** hamparan rumput/lautan luas sampai horizon, bukit/tebing *low-poly*, awan bergerak pelan, pepohonan sederhana, dan transisi pencahayaan dramatis (misalnya *golden hour* atau malam) saat klimaks/closing bila relevan.
     - **Pencakar langit / perkotaan:** siluet deretan gedung kota *low-poly* di sekeliling objek utama + jalan raya/taman kota.
     - **Konstruksi rumah / interior / struktur detail:** halaman proyek nyata (tanah, rumput, langit, bangunan tetangga samar) atau ruang interior berarsitektur bersih (dinding, lantai, pencahayaan jendela) — bukan ruang hampa putih.
2. **Aturan Cutaway / X-Ray Anti-Tertutup (Belajar dari `ep60`):**
   - Setiap kali kamera menyorot **potongan bawah tanah, fondasi, atau penampang dalam struktur**, bidang tanah/rumput/jalan di sisi depan kamera WAJIB dipotong terbuka (*true front-open cutaway*) atau dibuat semi-transparan agar lapisan tanah, tulangan besi, pipa, dan fondasi terlihat 100% jelas tanpa terhalang permukaan tanah depan.
   - Jaga jarak selisih bidang `>= 0.03` untuk mencegah Z-fighting.
3. **Guardrail Performa Render Cloud (`--gl=swangle`):**
   - Tetap ramah CPU runner GitHub Actions: `CanvasTexture <= 256x256`, aset *low-poly* bersih (utamakan `InstancedMesh` untuk elemen berulang), **DILARANG** memakai `Reflector` air real-time, *post-processing* berat (`Bloom`/`SSAO`), atau ribuan mesh *high-poly*.
4. **Keterbacaan UI, Subtitle & Audio:**
   - Subtitle karaoke dinamis dan *badge* info teknis WAJIB memakai latar *pill* gelap/berwarna kontras tinggi agar tetap tajam terbaca di atas langit cerah, rumput hijau, maupun cahaya *golden hour*.
   - Tetap bebas karakter kartun balok, VO `volume={1.0}`, serta BGM & SFX dari `public/audio/sfx_v2/`.

## 4. Urutan Wajib Produksi Setiap Episode
1. Simpan naskah `scripts/naskah/video_<N>.txt`.
2. Jalankan `python scripts/import_capcut_vo.py --episode <N>` (ambil VO CapCut dari Downloads + generate SRT via **`Generate SRT Cloud`**).
3. Audit & rapikan typo `public/audio/video_<N>.srt` terhadap naskah **TANPA mengubah timestamp**, lalu cek durasi eksak via `ffprobe` (`public/audio/video_<N>.mp3`).
4. Build komponen Remotion 3D V2 + data subtitle karaoke (berdasarkan SRT/durasi baru), daftarkan composition di `src/Root.tsx`, lalu lulus `npx tsc --noEmit` (0 error).
5. `git commit` dan `git push` seluruh perubahan ke `main`.
6. Picu workflow **`Render 3D Video Remotion`** (`gh workflow run "Render 3D Video Remotion" -f composition_id=<CompID> -f output_name=<slug> -f chunks=6`, default **6 runner paralel + cache + `--for-seamless-aac-concatenation` & re-encode AAC di `merge`**).
7. Setelah render selesai, unduh **HANYA artifact MP4 final** (`gh run download <RUN_ID> -n <slug>-final -D "$env:TEMP\gh-render-<RUN_ID>"` — jangan mengunduh artifact `chunk-*` sementara), pindahkan **HANYA file `.mp4` final** ke folder `"Antigravity Project"` (`C:\Users\hudsa\OneDrive\Documents\Fadly\Antigravity Project`), lalu hapus semua folder ekstrak sementara.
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
