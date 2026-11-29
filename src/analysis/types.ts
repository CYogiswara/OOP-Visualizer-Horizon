export interface TSNode{
    type: string
    text:string
    isNamed: boolean
    hasError: boolean
    children: TSNode[]
    startPosition: {row:number, column:number}
    endPosition: {row:number, column:number}
}



export type ClassKind = 'class' | 'open' | 'abstract' | 'interface' | 'data' | 'enum' | 'sealed' | 'object'

export type Visibility = 'public' | 'private' | 'protected' | 'internal'

export interface PropertyInfo {
  name: string
  type: string | null
  typeRefs: string[]
  visibility: Visibility
  mutable: boolean
  fromConstructor: boolean
  isStatic: boolean 
  line: number
}

export interface MethodInfo {
  name: string
  visibility: Visibility
  isOverride: boolean
  isAbstract: boolean
  isOpen: boolean
  isStatic: boolean
  params: { name: string; type: string }[]
  returnType: string | null
  line: number
}

export interface SupertypeRef{
    name: string
    viaConstructor: boolean
}

export interface ClassInfo {
     id: string
  name: string
  kind: ClassKind
  file: string
  startLine: number // 1-based
  endLine: number
  code: string
  properties: PropertyInfo[]
  methods: MethodInfo[]
  supertypes: SupertypeRef[]
  mentionedNames: string[]
  hasMain: boolean
  outer: string | null
}

export type EdgeKind = 'extends' | 'implements' | 'has' | 'uses'

export interface GraphEdge{
  id: string
  from: string
  to: string
  kind: EdgeKind
  via: String[]
}

export type severity = 'warning' | 'info'

export interface HealthIssue{ 
  id: string
  classId: string
  severity: string
  title: string
  detail: string
  principle: string
  fix?: {before: string; after: string}
}

export interface SourceFile{
  name: string
  content: string
}