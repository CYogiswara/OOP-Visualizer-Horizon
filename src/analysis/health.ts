import { inheritanceDepth } from './graph'
import type { ClassInfo, GraphEdge, HealthIssue, MethodInfo } from './types'

const MAX_METHODS = 8
const MAX_PROPERTIES = 6
const MAX_DEPTH = 3

// The original source line for a given (1-based) file line number, trimmed
const sourceLine = (c: ClassInfo, line: number) =>
  c.code.split('\n')[line - c.startLine]?.trim() ?? ''

// The class's first line without a trailing "{", e.g. "class Kawanan(val namaKawanan: String)"
const headerLine = (c: ClassInfo) => c.code.split('\n')[0].trim().replace(/\s*\{$/, '')

// "suara(): String" or "makan(makanan: Makanan)"
const signature = (m: MethodInfo) =>
  `${m.name}(${m.params.map((p) => `${p.name}: ${p.type}`).join(', ')})${m.returnType ? `: ${m.returnType}` : ''}`

export function runHealthChecks(classes: ClassInfo[], edges: GraphEdge[]): HealthIssue[] {
  const issues: HealthIssue[] = []
  const push = (i: Omit<HealthIssue, 'id'>) => issues.push({ ...i, id: `${i.classId}:${issues.length}` })
  const incoming = (id: string) => edges.filter((e) => e.to === id)
  const known = new Set(classes.map((k) => k.name))

  for (const c of classes) {
    // 1. Encapsulation: public mutable state
    const publicVars = c.properties.filter((p) => p.visibility === 'public' && p.mutable)
    if (publicVars.length) {
      const shown = publicVars.slice(0, 3)
      push({
        classId: c.id,
        severity: 'warning',
        title: `Properti bisa diubah langsung dari luar: ${publicVars.map((p) => p.name).join(', ')}`,
        detail: `Class lain bisa mengubah nilai properti ini secara langsung tanpa pengecekan aturan (misalnya nilai bisa jadi tidak valid). Gunakan "private set" agar tetap bisa dibaca dari luar tapi hanya bisa diubah oleh ${c.name}, atau ubah jadi "private var" dan atur perubahannya lewat method di dalam ${c.name}.`,
        principle: 'Enkapsulasi',
        fix: {
          before: shown.map((p) => sourceLine(c, p.line)).join('\n'),
          after: shown
            .map((p) =>
              p.fromConstructor
                ? `${sourceLine(c, p.line).replace(/\bvar\b/, 'private var')}   // diubah jadi private var karena ada di constructor`
                : `${sourceLine(c, p.line)}\n    private set   // tetap bisa dibaca dari luar, hanya ${c.name} yang boleh mengubah`,
            )
            .join('\n'),
        },
      })
    }

    // 2. Single responsibility: too many members
    if (c.methods.length > MAX_METHODS || c.properties.length > MAX_PROPERTIES) {
      push({
        classId: c.id,
        severity: 'warning',
        title: `${c.name} terlalu banyak tugas (${c.methods.length} method, ${c.properties.length} properti)`,
        detail: 'Kelas yang mengurus terlalu banyak hal sulit dipahami dan diubah. Coba kelompokkan method yang mirip, lalu pindahkan ke kelas baru yang lebih terfokus.',
        principle: 'Single Responsibility',
        fix: {
          before: [`class ${c.name} {`, ...c.methods.map((m) => `    fun ${m.name}()`), `}`].join('\n'),
          after: [
            `class ${c.name} {`,
            ...c.methods.slice(0, 5).map((m) => `    fun ${m.name}()`),
            `}`,
            ``,
            `// Pindahkan tugas yang berbeda ke kelas yang lebih fokus.`,
            `// Kelompokkan sendiri method mana yang saling berkaitan:`,
            `class ${c.name}Tambahan {`,
            ...c.methods.slice(5).map((m) => `    fun ${m.name}()`),
            `}`,
          ].join('\n'),
        },
      })
    }

    // 3. Deep inheritance chains (design decision, no code fix)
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
        fix: {
          before: `${headerLine(c)}   // belum ada kelas yang memakainya`,
          after: [
            `class Contoh${c.name} : ${c.name} {`,
            ...c.methods.map((m) => `    override fun ${signature(m)} { TODO() }`),
            `}`,
          ].join('\n'),
        },
      })
    }

    // 5a. Abstract / sealed class nobody extends
    if ((c.kind === 'abstract' || c.kind === 'sealed') && children.length === 0) {
      const abstractMethods = c.methods.filter((m) => m.isAbstract)
      push({
        classId: c.id,
        severity: 'info',
        title: `${c.name} bersifat ${c.kind} tapi tidak punya turunan`,
        detail: `Kelas ${c.kind} tidak bisa dibuat objeknya langsung, jadi butuh kelas turunan agar berguna.`,
        principle: 'Pewarisan',
        fix: {
          before: `${headerLine(c)}   // belum punya turunan`,
          after: [
            `class Contoh${c.name} : ${c.name}(...) {`,
            ...(abstractMethods.length
              ? abstractMethods.map((m) => `    override fun ${signature(m)} { TODO() }`)
              : [`    // isi perilaku khusus di sini`]),
            `}`,
          ].join('\n'),
        },
      })
    }

    // 5b. Open class nobody extends
    if (c.kind === 'open' && children.length === 0) {
      push({
        classId: c.id,
        severity: 'info',
        title: `${c.name} ditandai "open" tapi tidak diwarisi`,
        detail: 'Di Kotlin, kelas bersifat final secara default. Hapus "open" jika kelas ini memang tidak untuk diwarisi.',
        principle: 'Pewarisan',
        fix: {
          before: headerLine(c),
          after: headerLine(c).replace(/\bopen\s+/, ''),
        },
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
        fix: {
          before: headerLine(c),
          after: headerLine(c).replace(/^class\b/, 'data class'),
        },
      })
    }

    // 7. Never used anywhere (design decision, no code fix).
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