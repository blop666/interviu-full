# Fixture audio untuk gate Batch 3

## `sample-speech.webm`

| Atribut | Nilai |
|---|---|
| Format | WebM / Opus, 24 kHz |
| Ukuran | 278 387 byte |
| Durasi | ~24 detik |
| Bahasa | Inggris (Swami Vivekananda, pidato "Chicago") |
| Sumber | Wikimedia Commons - `d/dd/Vivekananda1_edited_0.webm` |
| Lisensi | Public domain |
| SHA-256 | `2858D658BC17746630DB758621EA68FCB4728451901D99BFC89FFD43169F6ED9` |

## Kenapa fixture ini dipakai

Gate Batch 3 harus menguji jalur STT sungguhan (bukan mock): file
rekaman harus benar-benar bisa dibaca Groq Whisper dan menghasilkan
transkrip yang bisa diperiksa.

Syarat yang harus dipenuhi fixture:

1. **WebM/Opus** - format yang sama dengan rekaman `MediaRecorder` di
   browser (VR-SPCH-001).
2. **Berbahasa Inggris** - supaya `targetLang=en-US` menghasilkan
   transkrip bermakna.
3. **Public domain** - aman dipakai di repo dan di demo PRESENTASI.
4. **Durasi pendek** - supaya gerbang punya biaya dan waktu wajar.

## Peringatan

Fixture ini **hanya untuk pengujian**. File audio tidak pernah masuk ke
database aplikasi dan tidak pernah disimpan di server - `POST
/api/speech/transcribe` memprosesnya di memori lalu membuangnya
(BR-SPCH-004).
