import { inheritanceDepth } from './graph'
import type { ClassInfo, GraphEdge, HealthIssue } from './types'

const MAX_METHODS = 8
const MAX_PROPERTIES = 6
const MAX_DEPTH = 3

export function runHealthChecks(classes: ClassInfo[], edges: GraphEdge[]): HealthIssue[] {
  const issues: HealthIssue[] = []
  const push = (i: Omit<HealthIssue, 'id'>) => issues.push({ ...i, id: `${i.classId}:${issues.length}` })
  const incoming = (id: string) => edges.filter((e) => e.to === id)
  const known = new Set(classes.map((k) => k.name))

  for (const c of classes) {
    // 1. Encapsulation: public mutable state
    const publicVars = c.properties.filter((p) => p.visibility === 'public' && p.mutable)
    if (publicVars.length) {
      push({
        classId: c.id,
        severity: 'warning',
        title: `Properti publik yang bisa diubah: ${publicVars.map((p) => p.name).join(', ')}`,
        detail: `Kelas lain bisa langsung mengubah nilai ini tanpa aturan. Jadikan "private var" lalu sediakan method (atau "private set") supaya ${c.name} sendiri yang mengontrol perubahan datanya.`,
        principle: 'Enkapsulasi',
      })
    }

    // 2. Single responsibility: too many members
    if (c.methods.length > MAX_METHODS || c.properties.length > MAX_PROPERTIES) {
      push({
        classId: c.id,
        severity: 'warning',
        title: `${c.name} terlalu banyak tugas (${c.methods.length} method, ${c.properties.length} properti)`,
        detail: 'Kelas yang mengurus terlalu banyak hal sulit dipahami dan diubah. Coba kelompokkan method yang mirip, lalu pindahkan ke kelas baru yang lebih fokus.',
        principle: 'Single Responsibility',
      })
    }

    // 3. Deep inheritance chains
    const depth = inheritanceDepth(c.id, edges)
    if (depth >= MAX_DEPTH) {
      push({
        classId: c.id,
        severity: 'info',
        title: `Rantai pewarisan ${c.name} sangat dalam (${depth} tingkat)`,
        detail: 'Semakin dalam pewarisan, semakin sulit melacak asal sebuah method. Pertimbangkan komposisi ("memiliki") sebagai ganti pewarisan ("adalah").',
        principle: 'Komposisi di atas pewarisan',
      })
    }

    const children = incoming(c.id).filter((e) => e.kind === 'extends' || e.kind === 'implements')

    // 4. Interface nobody implements
    if (c.kind === 'interface' && children.length === 0) {
      push({
        classId: c.id,
        severity: 'info',
        title: `Interface ${c.name} belum diimplementasikan`,
        detail: 'Interface adalah kontrak. Kalau tidak ada kelas yang memakainya, kontrak ini belum berguna.',
        principle: 'Abstraksi',
      })
    }

    // 5. Abstract / sealed / open class nobody extends
    if ((c.kind === 'abstract' || c.kind === 'sealed') && children.length === 0) {
      push({
        classId: c.id,
        severity: 'info',
        title: `${c.name} bersifat ${c.kind} tapi tidak punya turunan`,
        detail: `Kelas ${c.kind} tidak bisa dibuat objeknya langsung, jadi butuh kelas turunan agar berguna.`,
        principle: 'Pewarisan',
      })
    }
    if (c.kind === 'open' && children.length === 0) {
      push({
        classId: c.id,
        severity: 'info',
        title: `${c.name} ditandai "open" tapi tidak diwarisi`,
        detail: 'Di Kotlin, kelas bersifat final secara default. Hapus "open" jika kelas ini memang tidak untuk diwarisi.',
        principle: 'Pewarisan',
      })
    }

    // 6. Data holder that could be a data class
    if (c.kind === 'class' && c.methods.length === 0 && c.properties.length > 0 && c.supertypes.length === 0) {
      push({
        classId: c.id,
        severity: 'info',
        title: `${c.name} hanya menyimpan data`,
        detail: 'Kelas tanpa method yang hanya berisi properti cocok dijadikan "data class". Kotlin otomatis membuatkan equals(), toString(), dan copy().',
        principle: 'Fitur Kotlin',
      })
    }

    // 7. Never used anywhere.
    // Skip: objects (usually called from main(), which isn't analysed yet)
    // and classes extending a library type (e.g. an Activity, started by Android itself).
    const extendsLibrary = c.supertypes.some((s) => s.viaConstructor && !known.has(s.name))
    if (incoming(c.id).length === 0 && c.kind !== 'object' && !extendsLibrary) {
      push({
        classId: c.id,
        severity: 'info',
        title: `${c.name} tidak dipakai kelas mana pun`,
        detail: 'Tidak ada kelas lain yang mewarisi, memiliki, atau memakai kelas ini. Mungkin belum selesai dipakai, atau bisa dihapus.',
        principle: 'Kode bersih',
      })
    }
  }
  return issues
}