import type { ReactNode } from "react"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Acao, Comprovante as DadosComprovante } from "@/lib/dados"
import { atrasada, useApp } from "@/lib/estado"
import { cn } from "@/lib/utils"

export function Pagina({
  titulo,
  intro,
  acao,
  children,
}: {
  titulo: string
  intro?: string
  acao?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-8 print:p-0">
      <header className="nao-imprime mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1
            tabIndex={-1}
            className="text-2xl font-semibold tracking-tight text-balance first-letter:uppercase"
          >
            {titulo}
          </h1>
          {intro && (
            <p className="mt-1 max-w-[65ch] text-muted-foreground first-letter:uppercase">
              {intro}
            </p>
          )}
        </div>
        {acao}
      </header>
      {children}
    </div>
  )
}

const CORES = {
  fazer: "bg-[#e7eaf2] text-foreground",
  andamento: "bg-[#cfdbf7] text-primary",
  pratica: "bg-[#e2f2ea] text-feito",
  revisada: "bg-feito text-white",
}
export function Situacao({ acao }: { acao: Acao }) {
  const { t } = useApp()
  return (
    <span className="inline-flex flex-wrap gap-1">
      <Badge className={CORES[acao.situacao]}>
        {t.situacao[acao.situacao]}
      </Badge>
      {atrasada(acao) && (
        <Badge className="bg-[#fbe6e2] text-destructive">{t.atrasada}</Badge>
      )}
    </span>
  )
}

export function Comprovante({
  acao,
  dados,
  novo,
}: {
  acao: Acao
  dados: DadosComprovante
  novo?: boolean
}) {
  const { t, tx, data, pessoa } = useApp()
  const c = t.comprovante
  const linhas: [string, string | undefined][] = [
    [c.acao, tx(acao.titulo)],
    [c.quem, pessoa(dados.quem)],
    [c.dia, data(dados.dia, "completa")],
    [c.mudou, tx(dados.mudou)],
    [c.participacao, dados.participacao && tx(dados.participacao)],
    [c.arquivo, dados.arquivo],
  ]
  return (
    <article
      className={cn(
        "comprovante bg-via px-5 pt-4 pb-6 text-primary",
        novo && "comprovante-novo"
      )}
    >
      <h3 className="border-b-2 border-dashed border-current pb-2.5 text-lg font-bold">
        {c.titulo}
      </h3>
      <dl className="mt-3 grid gap-2">
        {linhas.map(
          ([rotulo, valor]) =>
            valor && (
              <div key={rotulo}>
                <dt className="text-xs">{rotulo}</dt>
                <dd className="font-semibold wrap-anywhere">{valor}</dd>
              </div>
            )
        )}
      </dl>
    </article>
  )
}

export interface Opcao {
  valor: string
  texto: string
}
export function Escolha({
  id,
  valor,
  opcoes,
  aoMudar,
  rotulo,
  className,
}: {
  id?: string
  valor: string
  opcoes: Opcao[]
  aoMudar: (v: string) => void
  /** Obrigatório quando não há um <label> visível. */
  rotulo?: string
  className?: string
}) {
  return (
    <Select
      value={valor}
      onValueChange={(v) => v !== null && aoMudar(v)}
      items={opcoes.map((o) => ({ value: o.valor, label: o.texto }))}
    >
      <SelectTrigger
        id={id}
        aria-label={rotulo}
        className={cn("h-9! w-full bg-background", className)}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} align="start">
        {opcoes.map((o) => (
          <SelectItem key={o.valor} value={o.valor}>
            {o.texto}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export function Bloco({
  titulo,
  children,
  className,
}: {
  titulo: string
  children: ReactNode
  className?: string
}) {
  return (
    <section className={className}>
      <h2 className="mb-3 text-lg font-semibold">{titulo}</h2>
      {children}
    </section>
  )
}
