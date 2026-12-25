import {
  ArrowRight,
  CalendarClock,
  MessageCircleQuestion,
  TriangleAlert,
} from "lucide-react"
import { Bloco, Comprovante, Pagina, Situacao } from "@/components/comuns"
import { buttonVariants } from "@/components/ui/button"
import { GUIA_GERAL, HOJE, type Acao } from "@/lib/dados"
import {
  aberta,
  atrasada,
  diasAte,
  paraRevisar,
  porPrazo,
  useApp,
} from "@/lib/estado"
import { cn } from "@/lib/utils"

const COR_BARRA = {
  revisada: "bg-feito",
  pratica: "bg-[#6bb492]",
  andamento: "bg-primary",
  fazer: "bg-[#c9d2e8]",
}

export function Inicio() {
  const { acoes, t, tx, data, pessoa } = useApp()
  const i = t.inicio
  const [proxima, ...resto] = acoes.filter(aberta).sort(porPrazo)
  const avisos: {
    acao: Acao
    texto: string
    tipo: "atraso" | "prazo" | "revisao"
  }[] = [
    ...acoes
      .filter(paraRevisar)
      .map((acao) => ({ acao, texto: i.perguntar, tipo: "revisao" as const })),
    ...resto
      .filter((a) => diasAte(a.prazo) <= 7)
      .map((acao) =>
        atrasada(acao)
          ? {
              acao,
              texto: i.atrasadaDesde(data(acao.prazo)),
              tipo: "atraso" as const,
            }
          : {
              acao,
              texto: i.prazoEm(diasAte(acao.prazo)),
              tipo: "prazo" as const,
            }
      ),
  ]
  const contagem = (["revisada", "pratica", "andamento", "fazer"] as const).map(
    (s) => ({
      s,
      n: acoes.filter((a) => a.situacao === s).length,
    })
  )
  const emPratica = contagem[0].n + contagem[1].n
  const ultima = acoes
    .flatMap((acao) => acao.comprovantes.map((c) => ({ acao, c })))
    .reduce<{ acao: Acao; c: Acao["comprovantes"][number] } | null>(
      (m, x) => (!m || x.c.dia >= m.c.dia ? x : m),
      null
    )

  return (
    <Pagina titulo={t.nav.inicio} intro={data(HOJE, "longa")}>
      <div className="grid items-start gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid gap-8">
          {proxima ? (
            <section className="rounded-xl bg-secondary p-5 sm:p-7">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <p className="font-medium text-primary">{i.comece}</p>
                <Situacao acao={proxima} />
              </div>
              <h2 className="mt-2 text-3xl leading-tight font-semibold tracking-tight text-balance">
                {tx(proxima.titulo)}
              </h2>
              <p className="mt-2 max-w-[60ch]">{tx(proxima.motivo)}</p>
              <div className="mt-5 rounded-lg bg-background p-4">
                <h3 className="font-semibold">{i.passo}</h3>
                <p className="mt-1 max-w-[62ch]">
                  {tx((proxima.guia ?? GUIA_GERAL).passo)}
                </p>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
                <a
                  href={`#/acoes/${proxima.id}`}
                  className={cn(buttonVariants(), "h-11 px-5 text-base")}
                >
                  {i.abrirGuia}
                </a>
                <p className="text-sm text-muted-foreground">
                  {pessoa(proxima.quem)}
                  <br />
                  {atrasada(proxima)
                    ? i.atrasadaDesde(data(proxima.prazo))
                    : i.prazoEm(diasAte(proxima.prazo))}
                </p>
              </div>
            </section>
          ) : (
            <section className="rounded-xl bg-secondary p-7">
              <p className="max-w-[60ch]">{i.tudoFeito}</p>
              <a
                href="#/plano"
                className={cn(buttonVariants(), "mt-4 h-10 px-4")}
              >
                {i.trazer}
              </a>
            </section>
          )}

          <Bloco titulo={i.avisos}>
            {avisos.length === 0 && (
              <p className="text-muted-foreground">{i.semAvisos}</p>
            )}
            <ul className="divide-y border-y empty:hidden">
              {avisos.map(({ acao, texto, tipo }) => {
                const Icone = {
                  atraso: TriangleAlert,
                  prazo: CalendarClock,
                  revisao: MessageCircleQuestion,
                }[tipo]
                return (
                  <li key={acao.id}>
                    <a
                      href={
                        tipo === "revisao"
                          ? "#/funcionou"
                          : `#/acoes/${acao.id}`
                      }
                      className="group flex items-center gap-3.5 py-3 outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      <Icone
                        aria-hidden
                        className={cn(
                          "size-5 shrink-0 text-primary",
                          tipo === "atraso" && "text-destructive"
                        )}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium group-hover:underline">
                          {tx(acao.titulo)}
                        </span>
                        <span
                          className={cn(
                            "block text-sm text-muted-foreground",
                            tipo === "atraso" && "text-destructive"
                          )}
                        >
                          {texto}
                        </span>
                      </span>
                      <ArrowRight
                        aria-hidden
                        className="size-4 shrink-0 text-muted-foreground"
                      />
                    </a>
                  </li>
                )
              })}
            </ul>
          </Bloco>
        </div>

        <aside className="grid gap-8 sm:grid-cols-2 lg:grid-cols-1">
          <Bloco titulo={i.andamento}>
            <p className="text-sm">{i.emPratica(emPratica, acoes.length)}</p>
            <div
              aria-hidden
              className="mt-3 flex h-3 gap-0.5 overflow-hidden rounded-full"
            >
              {contagem.map(
                ({ s, n }) =>
                  n > 0 && (
                    <span
                      key={s}
                      className={COR_BARRA[s]}
                      style={{ flexGrow: n }}
                    />
                  )
              )}
            </div>
            <ul className="mt-3 grid gap-1.5 text-sm">
              {contagem.map(({ s, n }) => (
                <li key={s} className="flex items-center gap-2">
                  <span
                    aria-hidden
                    className={cn("size-2.5 rounded-full", COR_BARRA[s])}
                  />
                  {t.situacao[s]}
                  <span className="ml-auto font-medium tabular-nums">{n}</span>
                </li>
              ))}
            </ul>
          </Bloco>
          {ultima && (
            <Bloco titulo={i.ultimo}>
              <Comprovante acao={ultima.acao} dados={ultima.c} />
            </Bloco>
          )}
        </aside>
      </div>
    </Pagina>
  )
}
