const FEATURES = [
  ['Graf hubungan kelas', 'Pewarisan, interface, komposisi, dan ketergantungan dalam satu gambar.'],
  ['Penjelasan berbahasa Indonesia', 'Klik kelas untuk melihat arti setiap hubungan dan kodenya.'],
  ['Cek kesehatan OOP', 'Temukan masalah enkapsulasi, kelas terlalu besar, dan lainnya.'],
  ['100% di browser', 'Kodemu tidak pernah dikirim ke server mana pun.'],
]

export function Hero() {
  return (
    <section className="grid min-h-dvh place-items-center bg-white px-4 py-16">
      <div className="w-full max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Belajar OOP secara visual</p>
        <h1 className="mt-2 text-4xl font-bold sm:text-5xl">OOP Visualizer</h1>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg">
          Lihat bagaimana kelas-kelas di proyek Kotlin-mu saling terhubung: siapa mewarisi siapa,
          siapa memiliki siapa, dan di mana sebuah objek dipakai.
        </p>

        <ul className="mx-auto mt-10 grid max-w-xl gap-3 text-left sm:grid-cols-2">
          {FEATURES.map(([title, desc]) => (
            <li key={title} className="rounded-xl border border-stone-200 bg-stone-50 p-4">
              <div className="text-sm font-semibold">{title}</div>
              <div className="mt-1 text-sm text-stone-600">{desc}</div>
            </li>
          ))}
        </ul>

        <a href="#app" className="mt-10 inline-block rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white hover:bg-indigo-700">
          Coba sekarang ↓
        </a>
      </div>
    </section>
  )
}