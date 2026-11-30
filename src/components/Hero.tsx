import type { ReactNode } from 'react'
import SamplePreview from '../assets/SamplePreview.png'

type Feature = { title: string; desc: string; icon: ReactNode }

const icon = (path: ReactNode) => (
  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {path}
  </svg>
)

const FEATURES: Feature[] = [
  {
    title: 'Gambarkan relasi antar class',
    desc: 'Visualisasikan inheritance, interface, komposisi, dan dependensi dalam satu graf interaktif.',
    icon: icon(<><rect x="9" y="3" width="6" height="5" rx="1" /><rect x="3" y="16" width="6" height="5" rx="1" /><rect x="15" y="16" width="6" height="5" rx="1" /><path d="M12 8v4M6 16v-2h12v2" /></>),
  },
  {
    title: 'Penjelasan mudah dipahami',
    desc: 'Klik kelas untuk memahami hubungan dan potongan kodenya, lengkap dengan penjelasan suara.',
    icon: icon(<><path d="M9 11V5a2 2 0 1 1 4 0v6" /><path d="M13 9a2 2 0 1 1 4 0v4a7 7 0 0 1-7 7h-.5A5.5 5.5 0 0 1 4 14.5V13a2 2 0 1 1 4 0" /></>),
  },
  {
    title: 'Cek kesehatan OOP',
    desc: 'Deteksi dini masalah enkapsulasi, God Class, dan lainnya, lengkap dengan contoh perbaikan.',
    icon: icon(<><path d="M20.8 6.6a5 5 0 0 0-8.8-2.2 5 5 0 0 0-8.8 2.2c-.6 4.1 3.4 8 8.8 12.4 5.4-4.4 9.4-8.3 8.8-12.4Z" /><path d="M4 11h4l2-3 3 6 2-3h5" /></>),
  },
  {
    title: '100% di browser',
    desc: 'Tanpa unggah ke server. Kode proyekmu diproses langsung di browser dengan aman.',
    icon: icon(<><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18M7 6.5h.01M10 6.5h.01" /></>),
  },
]

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-stone-50">
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-blue-200/40 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 right-0 h-[28rem] w-[28rem] rounded-full bg-purple-200/40 blur-3xl" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 bg-[radial-gradient(#d6d3d1_1px,transparent_1px)] [background-size:22px_22px] lg:block"
      />

      <div className="relative mx-auto grid min-h-dvh max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:gap-16">
        <div>
          <h1 className="mt-6 bg-linear-to-r from-blue-600 to-blue-500 bg-clip-text text-6xl font-extrabold tracking-tight text-transparent sm:text-7xl">
            V-OOP
          </h1>
          <p className="mt-4 text-2xl font-bold leading-snug text-stone-900 sm:text-3xl">
            Visualisasikan Struktur &amp; Hubungan Class Kotlin Secara Instan
          </p>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg">
            Lihat bagaimana kelas-kelas di proyek Kotlin-mu saling terhubung: siapa mewarisi siapa,
            siapa memiliki siapa, dan di mana sebuah objek dipakai. Langsung dari browser, 100% privat dan aman.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href="#app"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-medium text-white shadow-lg shadow-blue-600/25 hover:bg-blue-700"
            >
              Coba Sekarang <span aria-hidden="true">↓</span>
            </a>
            <span className="text-center text-sm text-stone-500 sm:ml-2 sm:text-left">Tanpa instalasi • 100% di browser</span>
          </div>

          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {FEATURES.map((f) => (
              <li key={f.title} className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
                <div className="text-blue-600">{f.icon}</div>
                <div className="mt-3 text-sm font-semibold text-stone-900">{f.title}</div>
                <div className="mt-1 text-sm leading-relaxed text-stone-600">{f.desc}</div>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-2xl shadow-indigo-900/10">
            {/* Browser bar */}
            <div className="flex items-center gap-2 border-b border-stone-200 bg-stone-100 px-3 py-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
              <span className="ml-3 flex-1 truncate rounded-md bg-white px-3 py-1 text-center text-[11px] text-stone-500">
                oop-visualizer-horizon.vercel.app
              </span>
            </div>
            <img src={SamplePreview} alt="Tampilan V-OOP: graf hubungan kelas proyek contoh Kebun Binatang" className="block w-full" />
          </div>

          <div className="absolute -bottom-6 -left-4 hidden w-56 rounded-xl border border-stone-200 bg-white p-4 shadow-xl sm:block">
            <div className="text-sm font-semibold text-stone-900">Cek aturan OOP</div>
            <div className="mt-2 h-1.5 rounded-full bg-stone-100">
              <div className="h-1.5 w-1/2 rounded-full bg-amber-400" />
            </div>
            <ul className="mt-3 space-y-1.5 text-xs text-stone-600">
              <li className="flex justify-between"><span>Perlu diperbaiki</span><span className="font-semibold text-amber-700">3</span></li>
              <li className="flex justify-between"><span>Saran</span><span className="font-semibold text-sky-700">3</span></li>
            </ul>
          </div>
          <div className="absolute -bottom-4 right-4 hidden items-center gap-2 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs text-stone-700 shadow-lg sm:flex">
            <span className="h-2 w-2 rounded-full bg-green-500" aria-hidden="true" />
            100% client-side • aman &amp; lokal
          </div>
        </div>
      </div>
    </section>
  )
}