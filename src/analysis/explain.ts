import type { ClassInfo, ClassKind, EdgeKind, GraphEdge, Visibility } from './types'

export const KIND_INFO: Record<ClassKind, { label: string; explain: string }> = {
  class: {
    label: 'class',
    explain:
      'Cetakan dasar untuk membuat objek (misal: cetakan "Kucing" untuk membuat banyak objek kucing). Di Kotlin, class tertutup secara bawaan—tidak bisa diwarisi kecuali diberi tanda "open".',
  },
  open: {
    label: 'open class',
    explain:
      'Class yang sengaja dibuka agar bisa diwarisi oleh class lain. Kotlin mewajibkan kata kunci "open" supaya pewarisan tidak terjadi secara tidak sengaja.',
  },
  abstract: {
    label: 'abstract class',
    explain:
      'Class "setengah jadi" yang tidak bisa dibuat objeknya secara langsung. Ia berfungsi sebagai kerangka dasar, dan method abstract di dalamnya wajib diisi oleh class turunannya.',
  },
  interface: {
    label: 'interface',
    explain:
      'Kontrak berisi daftar kemampuan atau perilaku (misal: "BisaTerbang") tanpa isi kode lengkap. Class yang memakai interface ini wajib mewujudkan semua kemampuannya, dan satu class boleh memakai banyak interface.',
  },
  data: {
    label: 'data class',
    explain:
      'Class khusus untuk menyimpan data (seperti profil user atau produk). Kotlin otomatis membuatkan fitur praktis untuk mencetak isi data, membandingkan, dan menyalinnya tanpa perlu mengetik kode berulang.',
  },
  enum: {
    label: 'enum class',
    explain:
      'Class yang berisi daftar pilihan tetap yang sudah pasti, misalnya status pesanan (DIPROSES, DIKIRIM, SELESAI) atau nama hari.',
  },
  sealed: {
    label: 'sealed class',
    explain:
      'Class induk yang membatasi siapa saja turunannya (harus di file/package yang sama). Sangat berguna saat memakai "when" karena Kotlin tahu semua kemungkinan yang ada tanpa perlu cabang "else".',
  },
  object: {
    label: 'object',
    explain:
      'Class yang otomatis hanya punya satu objek tunggal (singleton) selama aplikasi berjalan. Cocok untuk menyimpan pengaturan global atau fungsi bantuan, dan bisa dipanggil langsung lewat namanya tanpa tanda "()".',
  },
}

export const EDGE_INFO: Record<EdgeKind, { label: string; explain: string }> = {
  extends: {
    label: 'Mewarisi (Inherits)',
    explain:
      'Hubungan "adalah" (Pewarisan): class anak mewarisi sifat dan kemampuan dari class induknya (misal: Kucing adalah Hewan).',
  },
  implements: {
    label: 'Mengimplementasikan (Implements)',
    explain:
      'Hubungan "bisa melakukan" (Interface): class berjanji untuk menyediakan semua method yang diminta oleh interface.',
  },
  has: {
    label: 'Memiliki (Has)',
    explain:
      'Hubungan "punya" (Komposisi): satu class menyimpan objek dari class lain sebagai bagian dari dirinya (misal: Mobil punya Mesin).',
  },
  uses: {
    label: 'Memakai (Uses)',
    explain:
      'Hubungan "memakai sementara" (Ketergantungan): class ini membutuhkan bantuan class lain di dalam method atau parameternya, tapi tidak menyimpannya sebagai properti tetap.',
  },
}

export const VISIBILITY_INFO: Record<Visibility, { symbol: string; explain: string }> = {
  public: {
    symbol: '+',
    explain:
      'public (Terbuka): Bisa diakses dan dipakai oleh class mana pun di seluruh proyekmu. Ini adalah pengaturan bawaan di Kotlin.',
  },
  private: {
    symbol: '−',
    explain:
      'private (Rahasia): Hanya bisa diakses di dalam class ini saja. Class lain tidak bisa melihat atau mengubahnya—bagus untuk menjaga keamanan data.',
  },
  protected: {
    symbol: '#',
    explain:
      'protected (Keluarga): Hanya bisa diakses oleh class ini sendiri dan class turunannya (anaknya). Class diluar class ini tidak bisa mengaksesnya.',
  },
  internal: {
    symbol: '~',
    explain:
      'internal (Satu Modul): Bisa diakses oleh semua class selama masih berada di dalam satu modul proyek yang sama.',
  },
}

export interface Relation {
  edge: GraphEdge
  otherId: string
  sentence: string
}

/** Plain-language sentences describing how a class relates to the others. */
export function describeRelations(c: ClassInfo, classes: ClassInfo[], edges: GraphEdge[]) {
  const byId = new Map(classes.map((k) => [k.id, k]))
  const nameOf = (id: string) => byId.get(id)?.name ?? id

  // Arrows leaving this class: what it extends, implements, has, uses
  const outgoing: Relation[] = edges
    .filter((e) => e.from === c.id)
    .map((e) => {
      const o = nameOf(e.to)
      let sentence = ''
      if (e.kind === 'extends') sentence = `${c.name} adalah ${o}, jadi ${c.name} mewarisi semua properti dan method ${o} yang tidak private.`
      if (e.kind === 'implements') {
        const fns = byId.get(e.to)?.methods.map((m) => `${m.name}()`).join(', ')
        sentence = `${c.name} bisa ${o}: ia berjanji menyediakan ${fns || 'method dari interface ini'}.`
      }
      if (e.kind === 'has') sentence = `${c.name} memiliki ${o} lewat properti ${e.via.join(', ')}.`
      if (e.kind === 'uses') sentence = `${c.name} memakai ${o} di dalam kodenya (parameter, nilai kembali, atau membuat objek).`
      return { edge: e, otherId: e.to, sentence }
    })

  // Arrows arriving at this class: who extends, has or uses it
  const incoming: Relation[] = edges
    .filter((e) => e.to === c.id)
    .map((e) => {
      const o = nameOf(e.from)
      const sentences: Record<EdgeKind, string> = {
        extends: `${o} mewarisi ${c.name}.`,
        implements: `${o} mengimplementasikan ${c.name}.`,
        has: `${o} memiliki ${c.name} (properti ${e.via.join(', ')}).`,
        uses: `${o} memakai ${c.name}.`,
      }
      return { edge: e, otherId: e.from, sentence: sentences[e.kind] }
    })

  return { outgoing, incoming }
}

/** Supertypes that aren't in the uploaded code, e.g. AppCompatActivity. */
export function librarySupertypes(c: ClassInfo, classes: ClassInfo[]): string[] {
  const known = new Set(classes.map((k) => k.name))
  return c.supertypes.filter((s) => !known.has(s.name)).map((s) => s.name)
}