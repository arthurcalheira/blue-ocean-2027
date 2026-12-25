import type { ReactNode } from "react"
import { Printer } from "lucide-react"
import { Pagina } from "@/components/comuns"
import { Button } from "@/components/ui/button"
import { EMPRESA, HOJE, TOTAL_EQUIPE } from "@/lib/dados"
import { DONA, atrasada, porPrazo, useApp } from "@/lib/estado"
import { cn } from "@/lib/utils"

function Campo({
  rotulo,
  children,
  largo,
}: {
  rotulo: string
  children: ReactNode
  largo?: boolean
}) {
  return (
    <div className={cn(largo && "sm:col-span-2 print:col-span-2")}>
      <dt className="text-xs text-muted-foreground">{rotulo}</dt>
      <dd className="wrap-anywhere">{children}</dd>
    </div>
  )
}

export function Registro() {
  const { acoes, t, tx, data, pessoa } = useApp()
  const r = t.registro
  const origens = [...new Set(acoes.map((a) => tx(a.origem)))].join("; ")

  return (
    <Pagina
      titulo={r.titulo}
      intro={r.intro}
      acao={
        <Button className="h-10 px-4" onClick={() => print()}>
          <Printer aria-hidden />
          {r.imprimir}
        </Button>
      }
    >
      <article className="folha max-w-4xl rounded-lg border p-5 sm:p-10">
        <header>
          <h2 className="text-2xl font-semibold tracking-tight text-balance">
            {r.doc}
          </h2>
          <p className="text-muted-foreground">{r.sub}</p>
          <p className="mt-4 border-l-4 border-via bg-[#fff9e3] px-4 py-2.5 font-medium">
            {r.naoSubstitui}
          </p>
        </header>
        <dl className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2 print:grid-cols-2">
          <Campo rotulo={r.empresa}>{tx(EMPRESA)}</Campo>
          <Campo rotulo={r.data}>{data(HOJE, "completa")}</Campo>
          <Campo rotulo={r.responsavel}>{pessoa(DONA)}</Campo>
          <Campo rotulo={r.pessoas}>{TOTAL_EQUIPE}</Campo>
          <Campo rotulo={r.origem} largo>
            {origens}
          </Campo>
        </dl>

        <ol className="mt-8">
          {[...acoes].sort(porPrazo).map((a, i) => (
            <li key={a.id} className="junto border-t py-6">
              <h3 className="text-lg font-semibold wrap-anywhere">
                {i + 1}. {tx(a.titulo)}
              </h3>
              <p className="text-sm font-medium text-primary">
                {t.situacao[a.situacao]}
                {atrasada(a) && `, ${t.atrasada.toLowerCase()}`}
              </p>
              <dl className="mt-3 grid gap-x-8 gap-y-3 sm:grid-cols-2 print:grid-cols-2">
                <Campo rotulo={r.motivo} largo>
                  {tx(a.motivo)}
                </Campo>
                <Campo rotulo={t.quem}>{pessoa(a.quem)}</Campo>
                <Campo rotulo={t.prazo}>{data(a.prazo, "completa")}</Campo>
                <Campo rotulo={t.plano.prioridade}>
                  {t.prioridade[a.prioridade]}
                  {a.justificativa && `. ${tx(a.justificativa)}`}
                </Campo>
                {a.atingidas && (
                  <Campo rotulo={r.atingidas}>
                    {t.de(a.atingidas, TOTAL_EQUIPE)}
                  </Campo>
                )}
                <Campo rotulo={r.acompanhamento} largo>
                  {tx(a.acompanhamento)}
                </Campo>
                <Campo rotulo={r.feito} largo>
                  {a.comprovantes.length === 0
                    ? r.aindaNao
                    : a.comprovantes.map((c, n) => (
                        <p key={n}>
                          {data(c.dia, "completa")}: {tx(c.mudou)}
                          {c.arquivo &&
                            ` (${t.comprovante.arquivo}: ${c.arquivo})`}
                        </p>
                      ))}
                </Campo>
                {a.comprovantes.some((c) => c.participacao) && (
                  <Campo rotulo={r.participacao} largo>
                    {a.comprovantes.map(
                      (c, n) =>
                        c.participacao && <p key={n}>{tx(c.participacao)}</p>
                    )}
                  </Campo>
                )}
                {a.comprovantes.length > 0 && (
                  <Campo rotulo={r.resultado} largo>
                    {a.revisoes.length === 0
                      ? r.semResultado
                      : a.revisoes.map((v, n) => (
                          <p key={n}>
                            {data(v.dia, "completa")}:{" "}
                            {t.resultado[v.resultado].toLowerCase()}.{" "}
                            {tx(v.ouviu)}
                            {v.ajuste &&
                              ` ${t.historico.ajuste}: ${tx(v.ajuste)}`}
                          </p>
                        ))}
                  </Campo>
                )}
                {a.revisarEm && (
                  <Campo rotulo={r.proxima}>
                    {data(a.revisarEm, "completa")}
                  </Campo>
                )}
              </dl>
            </li>
          ))}
        </ol>

        <section className="junto border-t pt-6">
          <h3 className="text-lg font-semibold">{r.faltaTitulo}</h3>
          <p className="mt-1">{r.faltaIntro}</p>
          <ol className="mt-3 grid list-[lower-alpha] gap-x-10 gap-y-1 pl-6 sm:grid-cols-2 print:grid-cols-2">
            {r.falta.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ol>
        </section>
        <div className="junto mt-16 max-w-sm border-t border-foreground pt-2">
          <p>{pessoa(DONA)}</p>
          <p className="text-sm text-muted-foreground">{r.assinatura}</p>
        </div>
        <p className="mt-6 text-sm text-muted-foreground">{t.aviso}</p>
      </article>
    </Pagina>
  )
}
