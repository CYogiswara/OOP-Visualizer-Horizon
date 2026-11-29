import { useState, useRef, type DragEvent } from 'react'
import { getKotlinParser } from './parser'
import { extractClasses } from './analysis/extract'
import { buildEdges } from './analysis/graph'
import { type HealthIssue, type ClassInfo, type GraphEdge } from './analysis/types'
import { ReactFlow } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { layoutClasses } from './layout'
import { ClassNode } from './components/ClassNode'
import { MarkerType } from '@xyflow/react'
import type { EdgeKind, SourceFile } from './analysis/types'
import { Background } from '@xyflow/react'
import { SidePanel } from './components/SidePanel'
import { Controls, Panel } from '@xyflow/react'
import { EDGE_INFO } from './analysis/explain'
import { runHealthChecks } from './analysis/health'

const EDGE_STYLE: Record<EdgeKind, { color: string, dash?: string, width: number }> = {
  extends: { color: '#534AB7', width: 2 },
  implements: { color: '#534AB7', width: 2, dash: '7 5' },
  has: { color: '#0F6E56', width: 1.8 },
  uses: { color: '#888780', width: 1.5, dash: '2 5' },
}

const EDGE_LABEL: Record<EdgeKind, string> = {
  extends: 'adalah',
  implements: 'bisa',
  has: 'punya',
  uses: 'pakai',
}

const SAMPLE_FILES: SourceFile[] = Object.entries(
  import.meta.glob('./samples/KebunBinatang.kt', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
).map(([path, content]) => ({ name: path.split('/').pop()!, content }))

const nodeTypes = { classNode: ClassNode }

async function readKotlinFiles(list: FileList | File[]): Promise<SourceFile[]> {
  const files = [...list].filter((f) => {
    const path = f.webkitRelativePath || f.name
    return f.name.endsWith('.kt') && !path.includes('/build/')
  })
  return Promise.all(
    files.map(async (f) => ({
      name: f.webkitRelativePath || f.name,   // folder uploads include the path
      content: await f.text(),
    })),
  )
}

function App() {
  const [notice, setNotice] = useState<string | null>(null)
  const [classes, setClasses] = useState<ClassInfo[]>([])
  const [edges, setEdges] = useState<GraphEdge[]>([])
  const [runId, setRunId] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [visible, setVisible] = useState<Record<EdgeKind, boolean>>({
    extends: true, implements: true, has: true, uses: true
  })
  const [issues, setIssues] = useState<HealthIssue[]>([])
  const positions = layoutClasses(classes, edges)
  const [tab, setTab] = useState<'detail' | 'health'>('detail')

  const select = (id: string | null) => {
    setSelectedId(id)
    if (id) {
      setTab('detail')
    }
  }
  const connected = new Set<string>()
  const selected = classes.find((c) => c.id === selectedId) ?? null
  if (selectedId) {
    connected.add(selectedId)
    for (const e of edges) {
      if (!visible[e.kind]) continue
      if (e.from === selectedId) connected.add(e.to)
      if (e.to === selectedId) connected.add(e.from)
    }
  }

  // Recalculated every render, from the current state
  const flowNodes = classes.map((c) => ({
    id: c.id,
    type: 'classNode',
    position: positions.get(c.id) ?? { x: 0, y: 0 },
    selected: c.id === selectedId,
    data: {
      info: c,
      dimmed: selectedId !== null && !connected.has(c.id),
      highlighted: selectedId !== null && connected.has(c.id) && c.id !== selectedId,
      issueCount: issues.filter((i) => i.classId === c.id).length
    }
  }))

  const flowEdges = edges.filter((e) => visible[e.kind]).map((e) => {
    const inherit = e.kind === 'extends' || e.kind === 'implements'
    const st = EDGE_STYLE[e.kind]
    const active = selectedId !== null && (e.from === selectedId || e.to === selectedId)
    const faded = selectedId !== null && !active
    return {
      id: e.id,
      source: e.from,
      target: e.to,
      sourceHandle: inherit ? 't-out' : 'b-out',
      targetHandle: inherit ? 'b-in' : 't-in',
      type: 'smoothstep',
      label: active ? EDGE_LABEL[e.kind] : undefined,
      labelStyle: { fill: st.color, fontWeight: 600, fontSize: 12 },
      labelBgStyle: { fill: '#ffffff' },
      style: {
        stroke: st.color,
        strokeWidth: active ? st.width + 1 : st.width,
        strokeDasharray: st.dash,
        opacity: faded ? 0.12 : 1,
      },
      markerEnd: {
        type: inherit ? MarkerType.ArrowClosed : MarkerType.Arrow,
        color: st.color,
        width: 18,
        height: 18,
      }
    }
  })

  const fileInput = useRef<HTMLInputElement>(null)
  const folderInput = useRef<HTMLInputElement>(null)

  // const handleParse = async () => {
  //   const parser = await getKotlinParser()
  //   const tree = parser.parse(code)

  //   const found = extractClasses(tree.rootNode, 'Test.kt', code)
  //   const foundEdges = buildEdges(found)
  //   const foundIssues = runHealthChecks(found, foundEdges)
  //   console.table(foundIssues.map((i) => ({ class: i.classId, severity: i.severity, title: i.title })))
  //   setIssues(foundIssues)


  //   // Log the local values: these are the fresh results
  //   console.log('Extracted classes:', found)
  //   console.log(foundEdges.map((e) => `${e.from} -${e.kind}-> ${e.to} ${e.via.join(',')}`).join('\n'))

  //   // Save to state, which triggers a re-render, which redraws the graph
  //   setClasses(found)
  //   setEdges(foundEdges)
  //   setRunId((r) => r + 1)
  //   setSelectedId(null)
  // }

  const run = async (files: SourceFile[]) => {
    if (files.length === 0) {
      setNotice('Tidak ada file .kt  yang ditemukan. Gunakan file Kotlin (.kt) yang benar')
      return
    }
    const parser = getKotlinParser()

    const found: ClassInfo[] = []
    for (const f of files) {
      const tree = (await parser).parse(f.content)
      found.push(...extractClasses(tree.rootNode, f.name, f.content))
    }

    const foundEdges = buildEdges(found)
    setClasses(found)
    setEdges(foundEdges)
    setIssues(runHealthChecks(found, foundEdges))
    setNotice(found.length === 0 ? 'Tidak ada kelas yang ditemukan di file ini.' : null)
    setSelectedId(null)
    setTab('detail')
    setRunId((r) => r + 1)
  }

  return (
    <div id="app" className='flex min-h-dvh flex-col bg-stone-50 lg:h-dvh' onDragOver={(e) => e.preventDefault()} onDrop={async (e: DragEvent) => {
      e.preventDefault()
      run(await readKotlinFiles(e.dataTransfer.files))
    }}>
      {/* HEADER */}
      <header className='flex flex-wrap items-center gap-3 border-b border-stone-200 bg-white px-4 py-3'>
        <div className='flex flex-wrap gap-2'>
          <button onClick={() => fileInput.current?.click()} className='rounded bg-indigo-600 px-3 py-2 text-sm text-white hover:bg-indigo-700'>Upload file .kt</button>
          <button onClick={() => folderInput.current?.click()} className='rounded bg-indigo-600 px-3 py-2 text-sm text-white hover:bg-indigo-700'>Upload folder project</button>
          <button onClick={() => run(SAMPLE_FILES)} className='rounded bg-indigo-600 px-3 py-2 text-sm text-white hover:bg-indigo-700'>Coba dengan file dummy</button>

          <input ref={fileInput} type="file" accept='.kt' multiple hidden onChange={async (e) => { if (e.target.files) run(await readKotlinFiles(e.target.files)); e.target.value = '' }} />
          <input ref={folderInput} type="file" hidden {...({ webkitdirectory: '' } as Record<string, string>)} onChange={async (e) => { if (e.target.files) run(await readKotlinFiles(e.target.files)); e.target.value = '' }} />
        </div>
      </header>

      {notice && <div className="mx-4 mt-3 rounded bg-amber-50 px-3 py-2 text-sm text-amber-800">{notice}</div>}

      {/* Graph + panels */}
      {classes.length > 0 ? (
        <main className='flex flex-1 flex-col lg:min-h-0 lg:flex-row'>
          <div className='h-[60vh] lg:h-auto lg:flex-1'>
            <ReactFlow key={runId} nodes={flowNodes} edges={flowEdges} nodeTypes={nodeTypes} forceColorMode="light" onNodeClick={(_, node) => select(node.id)} onPaneClick={() => select(null)} fitView>
              <Background gap={20} />
              <Controls showInteractive={false} />
              <Panel position="top-left">
                <div className="flex max-w-[calc(100vw-2rem)] flex-wrap gap-1 rounded-lg border border-stone-200 bg-white/95 p-1.5 text-xs shadow-sm">
                  {(Object.keys(EDGE_INFO) as EdgeKind[]).map((k) => {
                    const st = EDGE_STYLE[k]
                    const count = edges.filter((e) => e.kind === k).length
                    return (
                      <label
                        key={k}
                        title={EDGE_INFO[k].explain}
                        className={`flex cursor-pointer select-none items-center gap-1.5 rounded px-1.5 py-0.5 hover:bg-stone-100 ${visible[k] ? '' : 'opacity-40'}`}
                      >
                        <input type="checkbox" checked={visible[k]} onChange={() => setVisible((v) => ({ ...v, [k]: !v[k] }))} />
                        <svg width="28" height="8" aria-hidden="true">
                          <line x1="0" y1="4" x2="28" y2="4" stroke={st.color} strokeWidth={st.width} strokeDasharray={st.dash} />
                        </svg>
                        {EDGE_INFO[k].label}
                        <span className="text-stone-400">({count})</span>
                      </label>
                    )
                  })}
                </div>
              </Panel>
            </ReactFlow>
          </div>

          <aside className="border-t border-stone-200 bg-white p-4 lg:w-[400px] lg:overflow-y-auto lg:border-l lg:border-t-0">
            <SidePanel
              classes={classes}
              edges={edges}
              issues={issues}
              selected={selected}
              tab={tab}
              onTab={setTab}
              onSelect={select} />
          </aside>
        </main>
      ) : (
        <main className='grid flex-1 place-items-center p-6'>
          <div className='max-w-md rounded-2x1 border-2 border-dashed border-stone-300 bg-white px-8 py-12 text-center'>
            <div className="text-4xl text-indigo-600" aria-hidden="true">⇪</div>
            <h2 mt-2 text-xl font-semibold>Drag and drop kotlin file here</h2>
            <button onClick={() => run(SAMPLE_FILES)}  className="mt-5 rounded bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700">Coba dengan file contoh</button>
          </div>
        </main>
      )}
    </div>
  )
}

export default App
