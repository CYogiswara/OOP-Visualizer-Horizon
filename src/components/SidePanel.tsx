import { EDGE_INFO, KIND_INFO, VISIBILITY_INFO, describeRelations, librarySupertypes } from '../analysis/explain'
import type { ClassInfo, EdgeKind, GraphEdge, HealthIssue } from '../analysis/types'
import type { ReactNode } from 'react'
import { SpeakButton } from './SpeakButton'

interface Props {
  classes: ClassInfo[]
  edges: GraphEdge[]
  issues: HealthIssue[]
  selected: ClassInfo | null
  tab: 'detail' | 'health'
  onTab: (t: 'detail' | 'health') => void
  onSelect: (id: string) => void
}

// Left-border and label color per relationship kind (matches the arrow colors)
const REL_STYLE: Record<EdgeKind, string> = {
  extends: 'border-indigo-600 text-indigo-700',
  implements: 'border-indigo-400 border-dashed text-indigo-700',
  has: 'border-emerald-700 text-emerald-800',
  uses: 'border-stone-400 border-dotted text-stone-600',
}

const VIS_COLOR = { public: 'text-green-700', private: 'text-red-700', protected: 'text-amber-700', internal: 'text-blue-700' }

export function SidePanel({ classes, edges, issues, selected, tab, onTab, onSelect }: Props) {
  if (classes.length === 0) {
    return <p className="text-sm text-stone-500">Tempel kode Kotlin lalu klik "Analisis".</p>
  }
  const warnings = issues.filter((i) => i.severity === 'warning').length
  const tabClass = (active: boolean) =>
    `flex-1 border-b-2 py-2 text-sm ${active ? 'border-blue-600 font-semibold text-blue-700' : 'border-transparent text-stone-500'}`

  return (
    <div>
      <div className="-mx-4 -mt-4 mb-4 flex border-b border-stone-200" role="tablist">
        <button role="tab" aria-selected={tab === 'detail'} className={tabClass(tab === 'detail')} onClick={() => onTab('detail')}>
          Detail kelas
        </button>
        <button role="tab" aria-selected={tab === 'health'} className={tabClass(tab === 'health')} onClick={() => onTab('health')}>
          Cek aturan OOP{' '}
          <span className={`rounded-full px-1.5 text-xs ${warnings ? 'bg-amber-100 text-amber-800' : 'bg-sky-100 text-sky-800'}`}>
            {issues.length}
          </span>
        </button>
      </div>

      {tab === 'health' ? (
        <HealthList issues={issues} classes={classes} onSelect={onSelect} />
      ) : selected ? (
        <ClassDetail c={selected} classes={classes} edges={edges} issues={issues} onSelect={onSelect} />
      ) : (
        <Overview classes={classes} edges={edges} />
      )}
    </div>
  )
}

function SectionTitle({ children }: { children: ReactNode }) {
  return <h3 className="mb-2 mt-5 text-xs font-semibold uppercase tracking-wide text-stone-500">{children}</h3>
}

function Overview({ classes, edges }: { classes: ClassInfo[]; edges: GraphEdge[] }) {
  const files = new Set(classes.map((c) => c.file)).size
  return (
    <div>
      <p className="text-sm text-stone-600">Klik sebuah kelas di graf untuk melihat penjelasan, hubungan, dan kodenya.</p>

      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        {[[files, 'file'], [classes.length, 'kelas'], [edges.length, 'hubungan']].map(([n, label]) => (
          <div key={label} className="rounded-lg border border-stone-200 p-2">
            <div className="text-2xl font-semibold">{n}</div>
            <div className="text-xs text-stone-500">{label}</div>
          </div>
        ))}
      </div>

      <SectionTitle>Cara membaca panah</SectionTitle>
      <ul className="space-y-2">
        {(Object.keys(EDGE_INFO) as EdgeKind[]).map((k) => (
          <li key={k} className={`border-l-[3px] pl-2.5 text-sm ${REL_STYLE[k]}`}>
            <span className="font-semibold">{EDGE_INFO[k].label}</span>
            <span className="block text-stone-700">{EDGE_INFO[k].explain}</span>
          </li>
        ))}
      </ul>

      <SectionTitle>Jenis Access Modifiers</SectionTitle>
      <ul className="space-y-1 text-sm">
        {Object.entries(VISIBILITY_INFO).map(([v, info]) => (
          <li key={v}>
            <span className={`mr-2 font-mono font-bold ${VIS_COLOR[v as keyof typeof VIS_COLOR]}`}>{info.symbol}</span>
            {info.explain}
          </li>
        ))}
      </ul>
    </div>
  )
}

function ClassDetail({ c, classes, edges, issues, onSelect }: { c: ClassInfo; classes: ClassInfo[]; edges: GraphEdge[]; issues: HealthIssue[]; onSelect: (id: string) => void }) {
  const { outgoing, incoming } = describeRelations(c, classes, edges)
  const libs = librarySupertypes(c, classes)
  const lines = c.code.split('\n')

  const spoken = [
  `${c.name}, ${KIND_INFO[c.kind].label}.`,
  KIND_INFO[c.kind].explain,
  ...outgoing.map((r) => r.sentence),
  ...incoming.map((r) => r.sentence),
].join(' ')

  return (
    <div>
      {/* Header */}
      <div className="rounded-lg border border-stone-200 bg-stone-50 p-3">
        <span className="rounded-full border border-blue-300 bg-white px-2 text-[11px] text-blue-800">{KIND_INFO[c.kind].label}</span>
        <h2 className="mt-1 text-2xl font-semibold">{c.name}</h2>
        <p className="text-xs text-stone-500">{c.file} · baris {c.startLine}–{c.endLine}</p>
        <div className="mt-2"><SpeakButton text={spoken} label="Bacakan penjelasan kelas ini" /></div>
      </div>

      <p className="mt-3 text-sm leading-relaxed">{KIND_INFO[c.kind].explain}</p>

      {/* Relationships */}
      {(outgoing.length > 0 || incoming.length > 0 || libs.length > 0) && (
        <>
          <SectionTitle>Hubungan</SectionTitle>
          <ul className="space-y-2">
            {libs.map((l) => (
              <li key={l} className="border-l-[3px] border-stone-300 pl-2.5 text-sm">
                <span className="block text-[11px] font-semibold uppercase text-stone-500">library</span>
                {c.name} mewarisi {l} dari library luar (misalnya Android). Kodenya tidak ada di file yang diunggah.
              </li>
            ))}
            {outgoing.map((r) => (
              <li key={r.edge.id} className={`border-l-[3px] pl-2.5 text-sm ${REL_STYLE[r.edge.kind]}`}>
                <span className="block text-[11px] font-semibold uppercase">{EDGE_INFO[r.edge.kind].label}</span>
                <button onClick={() => onSelect(r.otherId)} className="text-left text-stone-800 hover:text-blue-700 hover:underline">
                  {r.sentence}
                </button>
              </li>
            ))}
            {incoming.map((r) => (
              <li key={r.edge.id} className="border-l-[3px] border-dotted border-stone-300 pl-2.5 text-sm">
                <span className="block text-[11px] font-semibold uppercase text-stone-500">Dipakai oleh</span>
                <button onClick={() => onSelect(r.otherId)} className="text-left text-stone-800 hover:text-blue-700 hover:underline">
                  {r.sentence}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {/* Properties */}
      {c.properties.length > 0 && (
        <>
          <SectionTitle>Properti ({c.properties.length})</SectionTitle>
          <ul className="divide-y divide-stone-100">
            {c.properties.map((p) => (
              <li key={p.name} title={VISIBILITY_INFO[p.visibility].explain} className="flex flex-wrap items-center gap-x-2 py-1.5 text-sm">
                <span className={`font-mono font-bold ${VIS_COLOR[p.visibility]}`}>{VISIBILITY_INFO[p.visibility].symbol}</span>
                <code className="font-mono text-[13px]">
                  {p.visibility !== 'public' && `${p.visibility} `}{p.mutable ? 'var' : 'val'} {p.name}{p.type && `: ${p.type}`}
                </code>
                {p.fromConstructor && <span className="rounded-full bg-stone-100 px-2 text-[11px] text-stone-600">konstruktor</span>}
                {p.mutable && <span className="rounded-full bg-amber-50 px-2 text-[11px] text-amber-800">bisa diubah</span>}
              </li>
            ))}
          </ul>
        </>
      )}

      {/* Methods */}
      {c.methods.length > 0 && (
        <>
          <SectionTitle>Method ({c.methods.length})</SectionTitle>
          <ul className="divide-y divide-stone-100">
            {c.methods.map((m, i) => (
              <li key={`${m.name}-${i}`} title={VISIBILITY_INFO[m.visibility].explain} className="flex flex-wrap items-center gap-x-2 py-1.5 text-sm">
                <span className={`font-mono font-bold ${VIS_COLOR[m.visibility]}`}>{VISIBILITY_INFO[m.visibility].symbol}</span>
                <code className="font-mono text-[13px]">
                  {m.name}({m.params.map((p) => `${p.name}: ${p.type}`).join(', ')}){m.returnType && `: ${m.returnType}`}
                </code>
                {m.isOverride && <span className="rounded-full bg-blue-50 px-2 text-[11px] text-blue-800">override</span>}
                {m.isAbstract && <span className="rounded-full bg-pink-50 px-2 text-[11px] text-pink-800">abstract</span>}
                {m.isOpen && <span className="rounded-full bg-sky-50 px-2 text-[11px] text-sky-800">open</span>}
              </li>
            ))}
          </ul>
          {c.methods.some((m) => m.isOverride) && (
            <p className="mt-2 rounded-lg bg-indigo-50 p-2.5 text-[13px] leading-relaxed">
              Method bertanda <b>override</b> adalah contoh <b>polimorfisme</b>: namanya sama dengan milik induk/interface,
              tetapi perilakunya khusus untuk {c.name}.
            </p>
          )}
        </>
      )}

      {issues.some((i) => i.classId === c.id) && (
        <>
          <SectionTitle>Catatan kesehatan OOP</SectionTitle>
          {issues.filter((i) => i.classId === c.id).map((i) => <IssueCard key={i.id} issue={i} />)}
        </>
      )}

      {/* Source code */}
      <SectionTitle>Kode</SectionTitle>
      <pre className="overflow-x-auto rounded-lg bg-[#1f1e2e] py-2.5 font-mono text-xs leading-relaxed text-[#e8e6f5]">
        {lines.map((l, i) => (
          <div key={i} className="flex whitespace-pre pr-3">
            <span className="w-10 shrink-0 select-none pr-3 text-right text-[#6f6c8c]">{c.startLine + i}</span>
            <span>{l || ' '}</span>
          </div>
        ))}
      </pre>
    </div>
  )
}

function IssueCard({ issue, onClick }: { issue: HealthIssue; onClick?: () => void }) {
  const warn = issue.severity === 'warning'
  const body = (
    <>
      <div className="flex justify-between gap-2 text-[11px]">
        <span className={`font-semibold ${warn ? 'text-amber-800' : 'text-sky-800'}`}>
          {warn ? 'Perlu diperbaiki' : 'Saran'}
        </span>
        <span className="text-stone-500">{issue.principle}</span>
      </div>
      <div className="my-1 text-sm font-semibold">{issue.title}</div>
      <p className="text-[13px] leading-relaxed text-stone-700">{issue.detail}</p>
      {issue.fix && !onClick && (
        <details className="mt-2">
          <summary className="cursor-pointer text-[13px] font-medium text-blue-700">Lihat contoh perbaikan</summary>
          <div className="mt-2 space-y-2">
            <div>
              <div className="mb-1 text-[11px] font-semibold uppercase text-red-700">Sebelum</div>
              <pre className="overflow-x-auto rounded-md border border-red-200 bg-red-50 p-2 font-mono text-xs text-red-900">{issue.fix.before}</pre>
            </div>
            <div>
              <div className="mb-1 text-[11px] font-semibold uppercase text-green-700">Sesudah</div>
              <pre className="overflow-x-auto rounded-md border border-green-200 bg-green-50 p-2 font-mono text-xs text-green-900">{issue.fix.after}</pre>
            </div>
          </div>
        </details>
      )}
    </>
  )
  const cls = `mb-2.5 block w-full rounded-r-lg border border-l-4 border-stone-200 bg-white p-3 text-left
    ${warn ? 'border-l-amber-400' : 'border-l-sky-500'}`
  return onClick
    ? <button onClick={onClick} className={`${cls} hover:border-blue-400`}>{body}</button>
    : <div className={cls}>{body}</div>
}

function HealthList({ issues, classes, onSelect }: { issues: HealthIssue[]; classes: ClassInfo[]; onSelect: (id: string) => void }) {
  if (issues.length === 0) {
    return <p className="text-sm text-stone-600">Tidak ada masalah yang terdeteksi. Struktur OOP-mu sudah rapi! 🎉</p>
  }
  // Warnings first, then suggestions
  const sorted = [...issues].sort((a, b) => (a.severity === b.severity ? 0 : a.severity === 'warning' ? -1 : 1))
  const nameOf = (id: string) => classes.find((c) => c.id === id)?.name ?? id
  const warnCount = issues.filter((i) => i.severity === 'warning').length

  return (
    <div>
      <p className="mb-2 text-sm text-stone-600">
        {warnCount} perlu diperbaiki · {issues.length - warnCount} saran. Klik catatan untuk melihat kelasnya.
      </p>
      {sorted.map((i) => (
        <div key={i.id}>
          <div className="mb-1 mt-3 font-mono text-xs text-stone-500">{nameOf(i.classId)}</div>
          <IssueCard issue={i} onClick={() => onSelect(i.classId)} />
        </div>
      ))}
    </div>
  )
}