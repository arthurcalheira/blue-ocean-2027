import { useState } from "react"
import { Comprovante, Escolha, Pagina } from "@/components/comuns"
import { PESSOAS, type Evento } from "@/lib/dados"
import { useApp } from "@/lib/estado"

export function Historico() {
  const { acoes, eventos, t, tx, data } = useApp()
  const h = t.historico
  const [filtro, setFiltro] = useState("todas")
  // Do mais novo para o mais antigo; no mesmo dia, o último registrado vem primeiro.
  const dias = new Map<string, Evento[]>()
  for (const ev of eventos.toReversed()) {
    if (filtro !== "todas" && ev.acao !== filtro) continue
    dias.set(ev.dia, [...(dias.get(ev.dia) ?? []), ev])
  }

  function texto(ev: Evento) {
    switch (ev.tipo) {
      case "plano":
        return h.plano(ev.total)
      case "incluida":
        return h.incluida
      case "comecou":
        return h.comecou
      case "prazo":
        return h.prazo(data(ev.para))
      case "responsavel":
        return h.responsavel(PESSOAS[ev.para].nome)
      case "revisada":
        return h.revisada(t.resultado[ev.revisao.resultado])
      case "feita":
        return t.comprovante.titulo
    }
  }

  return (
    <Pagina
      titulo={h.titulo}
      intro={h.intro}
      acao={
        <Escolha
          rotulo={t.comprovante.acao}
          className="sm:w-72"
          valor={filtro}
          aoMudar={setFiltro}
          opcoes={[
            { valor: "todas", texto: h.todas },
            ...acoes.map((a) => ({ valor: a.id, texto: tx(a.titulo) })),
          ]}
        />
      }
    >
      {dias.size === 0 && <p className="text-muted-foreground">{h.vazio}</p>}
      <ol className="grid max-w-3xl gap-8">
        {[...dias].map(([dia, lista]) => (
          <li
            key={dia}
            className="grid gap-x-8 gap-y-3 sm:grid-cols-[8rem_minmax(0,1fr)]"
          >
            <h2 className="font-semibold sm:pt-0.5">
              <time dateTime={dia}>{data(dia, "completa")}</time>
            </h2>
            <ul className="grid gap-5 border-l-2 pl-6">
              {lista.map((ev, i) => {
                const acao = acoes.find((a) => a.id === ev.acao)
                return (
                  <li
                    key={i}
                    className="relative before:absolute before:top-1.5 before:-left-[1.9rem] before:size-3 before:rounded-full before:bg-primary"
                  >
                    {ev.tipo === "feita" && acao ? (
                      <div className="max-w-md">
                        <Comprovante acao={acao} dados={ev.comprovante} />
                      </div>
                    ) : (
                      <>
                        <p className="font-medium">{texto(ev)}</p>
                        {acao && (
                          <a
                            href={`#/acoes/${acao.id}`}
                            className="wrap-anywhere text-muted-foreground hover:underline"
                          >
                            {tx(acao.titulo)}
                          </a>
                        )}
                        {ev.tipo === "plano" && (
                          <p className="text-muted-foreground">
                            {tx(ev.origem)}
                          </p>
                        )}
                        {ev.tipo === "revisada" && (
                          <>
                            <p className="mt-1 wrap-anywhere">
                              “{tx(ev.revisao.ouviu)}”
                            </p>
                            {ev.revisao.ajuste && (
                              <p className="mt-1 wrap-anywhere">
                                <span className="font-medium">{h.ajuste}:</span>{" "}
                                {tx(ev.revisao.ajuste)}
                              </p>
                            )}
                          </>
                        )}
                      </>
                    )}
                  </li>
                )
              })}
            </ul>
          </li>
        ))}
      </ol>
    </Pagina>
  )
}
