import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from "react"
import {
  ACOES,
  DONA,
  EVENTOS,
  HOJE,
  PESSOAS,
  type Acao,
  type Comprovante,
  type Evento,
  type Idioma,
  type Revisao,
  type Texto,
} from "./dados"
import { TEXTOS, type Textos } from "./textos"

/* ---------- datas (sempre AAAA-MM-DD, sem fuso) ---------- */

const utc = (iso: string) => new Date(`${iso}T12:00:00Z`)
export const maisDias = (iso: string, n: number) => {
  const d = utc(iso)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}
export const diasAte = (iso: string) =>
  Math.round((utc(iso).getTime() - utc(HOJE).getTime()) / 86_400_000)

/* ---------- regras ---------- */

export const aberta = (a: Acao) =>
  a.situacao === "fazer" || a.situacao === "andamento"
export const atrasada = (a: Acao) => aberta(a) && a.prazo < HOJE
export const paraRevisar = (a: Acao) =>
  a.situacao === "pratica" && !!a.revisarEm && a.revisarEm <= HOJE
export const porPrazo = (a: Acao, b: Acao) => a.prazo.localeCompare(b.prazo)

/* ---------- estado ---------- */

export interface Estado {
  acoes: Acao[]
  eventos: Evento[]
}
type NovaAcao = Pick<
  Acao,
  | "titulo"
  | "motivo"
  | "origem"
  | "prioridade"
  | "quem"
  | "prazo"
  | "acompanhamento"
>
type Comando =
  | { tipo: "incluir"; acao: NovaAcao }
  | { tipo: "comecar"; id: string }
  | {
      tipo: "feita"
      id: string
      comprovante: Omit<Comprovante, "dia" | "quem">
    }
  | { tipo: "revisar"; id: string; revisao: Omit<Revisao, "dia"> }
  | { tipo: "prazo"; id: string; para: string }
  | { tipo: "responsavel"; id: string; para: string }
  | { tipo: "recomecar" }

const inicial = (): Estado => ({ acoes: ACOES, eventos: EVENTOS })

function mudar(
  e: Estado,
  id: string,
  campos: Partial<Acao>,
  evento: Evento
): Estado {
  return {
    acoes: e.acoes.map((a) => (a.id === id ? { ...a, ...campos } : a)),
    eventos: [...e.eventos, evento],
  }
}

function redutor(e: Estado, c: Comando): Estado {
  if (c.tipo === "recomecar") return inicial()
  if (c.tipo === "incluir") {
    const id = `nova-${e.acoes.length + 1}`
    const acao: Acao = {
      ...c.acao,
      id,
      situacao: "fazer",
      comprovantes: [],
      revisoes: [],
    }
    return {
      acoes: [...e.acoes, acao],
      eventos: [...e.eventos, { dia: HOJE, tipo: "incluida", acao: id }],
    }
  }
  const a = e.acoes.find((x) => x.id === c.id)
  if (!a) return e
  const base = { dia: HOJE, acao: a.id }
  switch (c.tipo) {
    case "comecar":
      return mudar(
        e,
        a.id,
        { situacao: "andamento" },
        { ...base, tipo: "comecou" }
      )
    case "prazo":
      return c.para === a.prazo
        ? e
        : mudar(
            e,
            a.id,
            { prazo: c.para },
            { ...base, tipo: "prazo", para: c.para }
          )
    case "responsavel":
      return c.para === a.quem
        ? e
        : mudar(
            e,
            a.id,
            { quem: c.para },
            { ...base, tipo: "responsavel", para: c.para }
          )
    case "feita": {
      const comprovante = { ...c.comprovante, dia: HOJE, quem: a.quem }
      return mudar(
        e,
        a.id,
        {
          situacao: "pratica",
          revisarEm: maisDias(HOJE, 28),
          comprovantes: [...a.comprovantes, comprovante],
        },
        { ...base, tipo: "feita", comprovante }
      )
    }
    case "revisar": {
      const revisao = { ...c.revisao, dia: HOJE }
      const revisoes = [...a.revisoes, revisao]
      return mudar(
        e,
        a.id,
        revisao.resultado === "melhorou"
          ? { situacao: "revisada", revisarEm: undefined, revisoes }
          : {
              situacao: "andamento",
              revisarEm: undefined,
              prazo: maisDias(HOJE, 14),
              revisoes,
            },
        { ...base, tipo: "revisada", revisao }
      )
    }
  }
}

/* ---------- guardado só neste navegador ---------- */

const CHAVE = "demonstracao-dono-v1"
function ler(): { estado: Estado; idioma: Idioma } {
  const daUrl = new URLSearchParams(location.search).get("lang")
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE) ?? "")
    if (Array.isArray(s.estado?.acoes) && Array.isArray(s.estado?.eventos))
      return {
        estado: s.estado,
        idioma: daUrl === "en" || (!daUrl && s.idioma === "en") ? "en" : "pt",
      }
  } catch {
    // sem dados guardados, ou armazenamento bloqueado: começa do zero
  }
  return { estado: inicial(), idioma: daUrl === "en" ? "en" : "pt" }
}

interface Contexto extends Estado {
  idioma: Idioma
  setIdioma: (i: Idioma) => void
  enviar: (c: Comando) => void
  t: Textos
  tx: (x: Texto) => string
  data: (iso: string, formato?: "curta" | "longa" | "completa") => string
  pessoa: (id: string) => string
}
const Ctx = createContext<Contexto | null>(null)

const FORMATOS = {
  curta: { day: "numeric", month: "short" },
  longa: { weekday: "long", day: "numeric", month: "long" },
  completa: { day: "numeric", month: "long", year: "numeric" },
} as const

export function Provedor({ children }: { children: ReactNode }) {
  const [guardado] = useState(ler)
  const [estado, enviar] = useReducer(redutor, guardado.estado)
  const [idioma, setIdioma] = useState<Idioma>(guardado.idioma)
  const t = TEXTOS[idioma]

  useEffect(() => {
    document.documentElement.lang = t.locale
    try {
      localStorage.setItem(CHAVE, JSON.stringify({ estado, idioma }))
    } catch {
      // armazenamento bloqueado: a demonstração segue só na memória
    }
  }, [estado, idioma, t])

  const valor = useMemo<Contexto>(() => {
    const tx = (x: Texto) => (typeof x === "string" ? x : x[idioma])
    return {
      ...estado,
      idioma,
      setIdioma,
      enviar,
      t,
      tx,
      data: (iso, f = "curta") =>
        new Intl.DateTimeFormat(t.locale, { timeZone: "UTC", ...FORMATOS[f] })
          .format(utc(iso))
          .replace(".", ""),
      pessoa: (id) => `${PESSOAS[id].nome}, ${tx(PESSOAS[id].papel)}`,
    }
  }, [estado, idioma, t])

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}

export function useApp() {
  const c = useContext(Ctx)
  if (!c) throw new Error("useApp fora do Provedor")
  return c
}
export { DONA }
