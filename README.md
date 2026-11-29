# V-OOP

**Belajar OOP secara visual dari kode Kotlin-mu sendiri.**

V-OOP adalah website yang mengubah proyek Kotlin menjadi graf interaktif. Unggah file `.kt` atau satu folder proyek, lalu lihat bagaimana kelas-kelasnya saling terhubung: siapa mewarisi siapa, siapa memiliki siapa, dan di mana sebuah objek dipakai. Setiap kelas dilengkapi penjelasan berbahasa Indonesia dan catatan aturan OOP beserta contoh perbaikannya.

 **Live demo:** https://oop-visualizer-horizon.vercel.app/
 **Tim:** Tes | Christopher Yogiswara Leandro Sandyajati
 Dibuat untuk **HORIZON 2026 – Web Development** ("Crack the Egg"), sub-tema 2: platform pembelajaran digital interaktif melalui visualisasi dan simulasi.

---

## Latar Belakang


Inti dari pemrograman berorientasi objek (OOP) bukan hanya menulis kelas, tetapi memahami **bagaimana kelas-kelas itu saling berhubungan**. Sebuah kelas mewarisi kelas lain, mengimplementasikan interface, menyimpan objek kelas lain sebagai propertinya, atau memakainya di dalam method. Relasi inilah yang membentuk struktur sebuah program. Konsep seperti pewarisan, polimorfisme, dan komposisi baru benar-benar bermakna ketika kita bisa melihat bagaimana setiap kelas terhubung dengan yang lain.

Masalahnya, sebagian besar proses belajar OOP hanya dilakukan dengan **menulis kode**. Relasi antarkelas tersebar di banyak file dan hanya terlihat sebagai potongan teks kecil, seperti tanda `:` setelah nama kelas atau sebuah tipe di dalam properti. Untuk memahami gambaran utuhnya, siswa harus membayangkan sendiri struktur tersebut di kepala sambil berpindah dari satu file ke file lain. Semakin banyak kelas, semakin sulit gambaran itu dibentuk.

Akibatnya, banyak siswa bisa membuat program yang berjalan tanpa benar-benar memahami desain di baliknya. Kode berhasil di-*compile* dan tugas selesai, tetapi struktur OOP-nya tidak pernah terlihat. Kesalahan desain seperti properti yang bisa diubah dari mana saja atau god-class pun terus terbawa tanpa disadari. 

V-OOP dapat digunakan untuk menyelesaikan masalah tersebut dengan mengubah kode Kotlin milik siswa sendiri menjadi gambar relasi yang bisa dilihat, diklik, dan dipahami untuk mempermudah siswa dalam mempelajari konsep OOP.

## Tujuan

- Membuat struktur OOP **terlihat**: menampilkan proyek Kotlin pengguna sebagai graf hubungan antarkelas.
- Menjelaskan setiap konsep dalam **Bahasa Indonesia** yang sederhana, langsung pada kode milik pengguna sendiri.
- Membantu pengguna **menemukan dan memperbaiki** masalah desain OOP lewat catatan kesehatan dan contoh perbaikan.
- Mendukung **SDG 4 (Quality Education)** dengan alat belajar yang gratis, bisa diakses dari laptop maupun HP, dan tidak memerlukan instalasi.
- Membantu pelajar untuk memahami konsep OOP dengan cara yang lebih mudah.

## Fitur

### Input fleksibel
- **Unggah file `.kt`** (satu atau beberapa sekaligus)
- **Unggah satu folder proyek**: file `.kt` di semua subfolder ikut dianalisis, folder `build/` hasil generate dilewati
- **Seret dan lepas** file ke halaman

### Graf hubungan kelas
- Setiap kelas, interface, `object`, `data class`, `enum`, `sealed`, dan `abstract class` tampil sebagai kartu berwarna sesuai jenisnya, lengkap dengan properti, method, dan simbol akses (`+` public, `−` private, `#` protected, `~` internal).
- Empat jenis panah, dibedakan dengan warna **dan** pola garis:

  | Panah | Arti | Contoh Kotlin |
  |---|---|---|
  | Ungu, garis penuh | **Mewarisi** ("adalah") | `class Kucing : Hewan()` |
  | Ungu, putus-putus | **Mengimplementasikan** ("bisa") | `class Kucing : Bersuara` |
  | Hijau, garis penuh | **Memiliki** / komposisi ("punya") | `val penghuni: List<Hewan>` |
  | Abu-abu, titik-titik | **Memakai** / ketergantungan ("pakai") | `fun jaga(kandang: Kandang)` |

- Tata letak otomatis: kelas induk di atas, kelas turunan di bawah.
- **Klik sebuah kelas**: kelas tersebut dan semua kelas yang terhubung menyala, panahnya diberi label, dan sisanya memudar.
- **Legenda dengan checkbox** untuk menyembunyikan jenis panah tertentu, misalnya hanya melihat pohon pewarisan.

### Panel penjelasan
- Arti jenis kelas (misalnya *apa itu abstract class*) dalam Bahasa Indonesia.
- Setiap hubungan dijelaskan dalam kalimat, misalnya: *"Kucing adalah Hewan, jadi Kucing mewarisi semua properti dan method Hewan yang tidak private."*
- Daftar properti dan method, penanda `override` beserta penjelasan **polimorfisme**, dan potongan kode asli dengan nomor baris.
- Superclass dari library luar (misalnya `AppCompatActivity`) tetap disebutkan.

### Cek aturan OOP
Mendeteksi masalah desain yang umum, menjelaskan prinsip OOP di baliknya, dan menampilkan **contoh perbaikan (sebelum/sesudah) yang diambil dari kode pengguna sendiri**:

| Pemeriksaan | Prinsip |
|---|---|
| Properti publik yang bisa diubah (`var` tanpa pembatasan) | Enkapsulasi |
| Kelas dengan terlalu banyak method/properti | Single Responsibility |
| Rantai pewarisan terlalu dalam | Komposisi di atas pewarisan |
| Interface yang belum diimplementasikan | Abstraksi |
| `abstract`/`sealed`/`open` class tanpa turunan | Pewarisan |
| Kelas yang hanya menyimpan data | Fitur Kotlin (`data class`) |
| Kelas yang tidak dipakai di mana pun | Kode bersih |

### Responsif dan privat
- Bisa dipakai di laptop maupun HP: graf dan panel bersebelahan di layar lebar, bertumpuk di layar kecil.
- **100% berjalan di browser.** Kode yang diunggah tidak pernah dikirim ke server mana pun.
- Animasi menyala pada kelas terpilih otomatis berhenti bagi pengguna yang mengaktifkan pengaturan *reduce motion*.

### Penjelasan berbasis suara
- Penjelasan dapat didengarkan menggunakan tombol "Voice"

## Tech Stack

| Bagian | Teknologi |
|---|---|
| Framework | [React](https://react.dev) + [TypeScript](https://www.typescriptlang.org), dibangun dengan [Vite](https://vite.dev) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com) |
| Parsing Kotlin | [web-tree-sitter](https://github.com/tree-sitter/tree-sitter) 0.22.6 + grammar [tree-sitter-kotlin](https://github.com/fwcd/tree-sitter-kotlin) (file WASM dari paket `tree-sitter-wasms`) |
| Visualisasi graf | [React Flow](https://reactflow.dev) (`@xyflow/react`) |
| Tata letak graf | [dagre](https://github.com/dagrejs/dagre) |
| Suara | [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API) (`speechSynthesis`), bawaan browser |
| Hosting | [Vercel](https://vercel.com) |

>  `web-tree-sitter` sengaja dikunci di versi **0.22.6**. File `tree-sitter-kotlin.wasm` yang tersedia tidak bisa dimuat oleh versi yang lebih baru.

### Cara kerja

```
File .kt  →  Parser (tree-sitter)  →  Syntax tree  →  Ekstraksi kelas  →  Graf hubungan
                                                                          ├─ Tampilan graf
                                                                          ├─ Panel penjelasan
                                                                          └─ Cek aturan OOP
```

1. **Parsing**: setiap file Kotlin diubah menjadi *syntax tree* oleh tree-sitter, langsung di browser lewat WebAssembly.
2. **Ekstraksi** (`src/analysis/extract.ts`): dari tree tersebut diambil daftar kelas, jenisnya, properti, method, dan supertype.
3. **Graf** (`src/analysis/graph.ts`): hubungan antarkelas dari semua file digabung. Antara dua kelas hanya disimpan satu hubungan, yaitu yang paling kuat (mewarisi > memiliki > memakai).
4. **Cek aturan OOP** (`src/analysis/health.ts`): aturan-aturan sederhana dijalankan pada kelas dan hubungan tersebut.
5. **Tampilan**: React Flow menggambar graf, dagre mengatur posisinya.

Semua proses di atas berjalan di browser pengguna. Tidak ada server atau database, sehingga kode yang diunggah tidak pernah meninggalkan perangkat pengguna.
