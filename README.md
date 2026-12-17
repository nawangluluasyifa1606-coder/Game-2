# Birthday Quest — Engine Starter

Fondasi awal berbasis Phaser 3 untuk pengembangan game RPG 2D mobile.

## Menjalankan

Karena memakai ES Modules dan fetch JSON, jalankan melalui local web server (bukan membuka file HTML langsung).

```bash
python -m http.server 8000
```

Buka `http://localhost:8000`.

Phaser dimuat dari CDN, jadi koneksi internet diperlukan saat pertama membuka.

## Isi

- `src/AssetManager.js`: manifest-driven loader untuk image, spritesheet, dan JSON.
- `src/CharacterController.js`: gerak 4 arah, normalisasi diagonal, dan state idle/walk.
- `src/CharacterLab.js`: scene uji dengan placeholder art orisinal.
- `data/assets.json`: contoh manifest aset.
- `data/character.json`: contoh skema karakter ber-layer.

## Menghubungkan aset

Letakkan aset yang kamu miliki hak penggunaannya di `assets/characters/` atau `assets/world/`, lalu sesuaikan `data/assets.json`. Jangan menaruh aset Stardew Valley dalam build yang akan dipublikasikan tanpa izin/lisensi yang sesuai. Paket referensi yang kamu berikan tetap bisa dipakai untuk analisis format dan perilaku.

## Status saat ini

Ini adalah starter engine, bukan game lengkap. AssetManager sudah disiapkan sebagai modul, tetapi pemetaan frame animasi spesifik dan decoder TBin belum diimplementasikan. CharacterLab saat ini memakai karakter placeholder orisinal.
