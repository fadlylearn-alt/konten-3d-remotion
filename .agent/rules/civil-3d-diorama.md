---
trigger: always_on
description: Aturan produksi episode civil-3d-diorama: Custom VO 100% di GitHub Actions Cloud, tanpa instal AI lokal atau render lokal.
---

# ATURAN PRODUKSI `civil-3d-diorama` (`konten-3d-remotion`)

Aturan ini berlaku otomatis untuk setiap episode baru di repository `fadlylearn-alt/konten-3d-remotion`.

## 1. Aturan Keras Hardware & Cloud-Only
1. **DILARANG** menginstal PyTorch, Chatterbox, `faster-whisper`, Docker, atau mengunduh model AI suara secara lokal di laptop Windows.
2. **DILARANG** menjalankan `npm run dev`, Remotion Studio, browser preview 3D, atau render video lokal. Seluruh inferensi suara dan render video berjalan 100% di **GitHub Actions Cloud**.
3. **TANPA** token/login Hugging Face — bobot model publik diunduh secara anonim di runner GitHub Actions.
4. `edge-tts` lokal (`id-ID-ArdiNeural`, `--rate=+15%`) **HANYA** boleh dipakai sebagai fallback darurat jika diminta eksplisit (`--fallback-edge`).

## 2. Generator Voiceover Default (Master Suara Permanen)
- Master suara tetap: `assets/voices/voice_template.wav` (mono, 24000 Hz, PCM 16-bit, trim hening awal/akhir, loudnorm).
  - Buat/perbarui master dari rekaman HP dengan:
    ```bash
    python scripts/prepare_voice_template.py "<path_rekaman.m4a>"
    ```
- Generator VO default setiap episode baru:
  ```bash
  python scripts/generate_vo_cloud.py --episode <N>
  ```
  - Default parameter stabil anti-dengung: `exaggeration=0.50`, `cfg_weight=0.50`, jeda antar kalimat `0.18s` (plus auto-trim ujung kalimat & fade-in `10ms` / fade-out `40ms` di cloud).
  - Skrip ini memicu workflow GitHub Actions **`Generate Custom VO`** (`Dzakiamriz22/Indonesian-TTS-Microservice` CPU-only + `faster-whisper` `base` `int8` `language="id"` `word_timestamps=True`), menunggu sampai selesai, lalu menjalankan `git pull origin main` sehingga `public/audio/video_<N>.mp3` dan `public/audio/video_<N>.srt` langsung siap di lokal.
  - Fallback darurat (hanya jika diminta eksplisit): `python scripts/generate_vo_cloud.py --episode <N> --fallback-edge`.

## 3. Urutan Wajib Produksi Setiap Episode
1. Simpan naskah episode ke `scripts/naskah/video_<N>.txt`.
2. Jalankan `python scripts/generate_vo_cloud.py --episode <N>` untuk membuat & menarik audio VO custom + SRT presisi dari GitHub Actions Cloud.
3. Audit & rapikan `public/audio/video_<N>.srt` hasil Whisper terhadap naskah TANPA mengubah timestamp, lalu cek durasi eksak via `ffprobe` (`public/audio/video_<N>.mp3`).
4. Bangun komponen Remotion 3D V2 + data subtitle karaoke (berdasarkan SRT/durasi baru, spasi `columnGap: 16`, `rowGap: 8`, tanpa kotak hitam), daftarkan composition di `src/Root.tsx`, lalu jalankan pengecekan tipe: `npx tsc --noEmit`.
5. `git commit` dan `git push` seluruh perubahan ke `main`.
6. Picu workflow GitHub Actions **`Render 3D Video Remotion`** (`gh workflow run "Render 3D Video Remotion" -f composition_id=<CompID> -f output_name=<slug>`).
7. Setelah render selesai, unduh dan simpan **HANYA file `.mp4` final** ke folder `"Antigravity Project"` (`C:\Users\hudsa\OneDrive\Documents\Fadly\Antigravity Project` atau resolve via Windows Known Folder `MyDocuments`). Jangan tinggalkan file sementara di folder tersebut.
