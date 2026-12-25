import { useState, type FormEvent } from "react"
import { toast } from "sonner"
import { Bloco, Escolha, Pagina, Situacao } from "@/components/comuns"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  EXEMPLO_NOVA,
  HOJE,
  PESSOAS,
  type Prioridade,
  type Texto,
} from "@/lib/dados"
import { maisDias, useApp } from "@/lib/estado"
import { TEXTOS } from "@/lib/textos"

const vazio = () => ({
  origem: "0",
  titulo: "" as Texto,
  motivo: "" as Texto,
  quem: "jorge",
  prazo: maisDias(HOJE, 14),
  prioridade: "media" as Prioridade,
})

export function Plano() {
  const { acoes, t, tx, pessoa, enviar } = useApp()
  const p = t.plano
  const [f, setF] = useState(vazio)
  const [tentou, setTentou] = useState(false)
  const faltaTitulo = !tx(f.titulo).trim()
  const faltaMotivo = !tx(f.motivo).trim()
  const prazoRuim = !f.prazo || f.prazo < HOJE

  function incluir(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault()
    setTentou(true)
    const errado = faltaTitulo
      ? "titulo"
      : faltaMotivo
        ? "motivo"
        : prazoRuim
          ? "prazo"
          : null
    if (errado) {
      document.getElementById(errado)?.focus()
      return
    }
    const n = Number(f.origem)
    enviar({
      tipo: "incluir",
      acao: {
        ...f,
        origem: {
          pt: TEXTOS.pt.plano.origens[n],
          en: TEXTOS.en.plano.origens[n],
        },
        acompanhamento: {
          pt: "Perguntar à equipe na data de revisão.",
          en: "Ask the team on the review date.",
        },
      },
    })
    toast.success(p.incluida)
    setF({ ...vazio(), origem: f.origem })
    setTentou(false)
    document.getElementById("titulo")?.focus()
  }

  return (
    <Pagina titulo={p.titulo} intro={p.intro}>
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <form onSubmit={incluir} noValidate>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="origem">{p.origem}</FieldLabel>
              <Escolha
                id="origem"
                valor={f.origem}
                opcoes={p.origens.map((texto, i) => ({
                  valor: String(i),
                  texto,
                }))}
                aoMudar={(origem) => setF({ ...f, origem })}
              />
            </Field>
            <Field data-invalid={tentou && faltaTitulo}>
              <FieldLabel htmlFor="titulo">{p.acao}</FieldLabel>
              <Input
                id="titulo"
                className="h-10"
                maxLength={90}
                value={tx(f.titulo)}
                aria-invalid={tentou && faltaTitulo}
                aria-describedby="titulo-dica"
                onChange={(e) => setF({ ...f, titulo: e.target.value })}
              />
              <FieldDescription id="titulo-dica">{p.acaoDica}</FieldDescription>
              {tentou && faltaTitulo && (
                <FieldError>{p.obrigatorio}</FieldError>
              )}
            </Field>
            <Field data-invalid={tentou && faltaMotivo}>
              <FieldLabel htmlFor="motivo">{p.motivo}</FieldLabel>
              <Textarea
                id="motivo"
                maxLength={300}
                value={tx(f.motivo)}
                aria-invalid={tentou && faltaMotivo}
                aria-describedby="motivo-dica"
                onChange={(e) => setF({ ...f, motivo: e.target.value })}
              />
              <FieldDescription id="motivo-dica">
                {p.motivoDica}
              </FieldDescription>
              {tentou && faltaMotivo && (
                <FieldError>{p.obrigatorio}</FieldError>
              )}
            </Field>
            <div className="grid gap-5 sm:grid-cols-3">
              <Field>
                <FieldLabel htmlFor="quem">{t.quem}</FieldLabel>
                <Escolha
                  id="quem"
                  valor={f.quem}
                  opcoes={Object.keys(PESSOAS).map((valor) => ({
                    valor,
                    texto: pessoa(valor),
                  }))}
                  aoMudar={(quem) => setF({ ...f, quem })}
                />
              </Field>
              <Field data-invalid={tentou && prazoRuim}>
                <FieldLabel htmlFor="prazo">{t.prazo}</FieldLabel>
                <Input
                  id="prazo"
                  type="date"
                  className="h-9"
                  min={HOJE}
                  value={f.prazo}
                  aria-invalid={tentou && prazoRuim}
                  onChange={(e) => setF({ ...f, prazo: e.target.value })}
                />
                {tentou && prazoRuim && (
                  <FieldError>{p.prazoPassado}</FieldError>
                )}
              </Field>
              <Field>
                <FieldLabel htmlFor="prioridade">{p.prioridade}</FieldLabel>
                <Escolha
                  id="prioridade"
                  valor={f.prioridade}
                  opcoes={(["alta", "media", "baixa"] as const).map(
                    (valor) => ({ valor, texto: t.prioridade[valor] })
                  )}
                  aoMudar={(v) => setF({ ...f, prioridade: v as Prioridade })}
                />
              </Field>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button type="submit" className="h-10 px-4">
                {p.incluir}
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="h-10 px-4"
                onClick={() => setF({ ...f, ...EXEMPLO_NOVA })}
              >
                {p.exemplo}
              </Button>
            </div>
          </FieldGroup>
        </form>

        <Bloco titulo={p.noPlano}>
          <ul className="divide-y border-y">
            {[...acoes].reverse().map((a) => (
              <li key={a.id} className="py-3">
                <a
                  href={`#/acoes/${a.id}`}
                  className="font-medium wrap-anywhere hover:underline"
                >
                  {tx(a.titulo)}
                </a>
                <div className="mt-1.5">
                  <Situacao acao={a} />
                </div>
              </li>
            ))}
          </ul>
        </Bloco>
      </div>
    </Pagina>
  )
}
