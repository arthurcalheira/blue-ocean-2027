import { useState, type FormEvent } from "react"
import { Equal, ThumbsDown, ThumbsUp } from "lucide-react"
import { toast } from "sonner"
import { Bloco, Pagina } from "@/components/comuns"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import type { Acao, Resultado } from "@/lib/dados"
import { paraRevisar, useApp } from "@/lib/estado"
import { cn } from "@/lib/utils"

const RESPOSTAS = [
  ["melhorou", ThumbsUp],
  ["igual", Equal],
  ["piorou", ThumbsDown],
] as const

export function Funcionou() {
  const { acoes, t, tx, data } = useApp()
  const f = t.funcionou
  const agora = acoes.filter(paraRevisar)
  const depois = acoes
    .filter((a) => a.situacao === "pratica" && !paraRevisar(a))
    .sort((a, b) => a.revisarEm!.localeCompare(b.revisarEm!))
  const revisadas = acoes
    .flatMap((a) => a.revisoes.map((r) => ({ a, r })))
    .sort((x, y) => y.r.dia.localeCompare(x.r.dia))

  return (
    <Pagina titulo={f.titulo} intro={f.intro}>
      <div className="grid max-w-3xl gap-10">
        <Bloco titulo={f.agora}>
          {agora.length === 0 && (
            <p className="max-w-[60ch] text-muted-foreground">{f.nada}</p>
          )}
          <div className="grid gap-5">
            {agora.map((a) => (
              <Pergunta key={a.id} acao={a} />
            ))}
          </div>
        </Bloco>
        {depois.length > 0 && (
          <Bloco titulo={f.depois}>
            <ul className="divide-y border-y">
              {depois.map((a) => (
                <li
                  key={a.id}
                  className="flex flex-wrap justify-between gap-x-6 py-3"
                >
                  <a
                    href={`#/acoes/${a.id}`}
                    className="font-medium wrap-anywhere hover:underline"
                  >
                    {tx(a.titulo)}
                  </a>
                  <span className="text-muted-foreground">
                    {f.em(data(a.revisarEm!))}
                  </span>
                </li>
              ))}
            </ul>
          </Bloco>
        )}
        {revisadas.length > 0 && (
          <Bloco titulo={f.revisadas}>
            <ul className="divide-y border-y">
              {revisadas.map(({ a, r }, i) => (
                <li
                  key={i}
                  className="grid gap-x-6 py-3 sm:grid-cols-[minmax(0,1fr)_auto]"
                >
                  <a
                    href={`#/acoes/${a.id}`}
                    className="font-medium wrap-anywhere hover:underline"
                  >
                    {tx(a.titulo)}
                  </a>
                  <span
                    className={cn(
                      "font-medium",
                      r.resultado === "melhorou" ? "text-feito" : "text-espera"
                    )}
                  >
                    {t.resultado[r.resultado]}, {data(r.dia)}
                  </span>
                  <p className="wrap-anywhere text-muted-foreground">
                    {tx(r.ouviu)}
                  </p>
                </li>
              ))}
            </ul>
          </Bloco>
        )}
      </div>
    </Pagina>
  )
}

function Pergunta({ acao }: { acao: Acao }) {
  const { t, tx, enviar } = useApp()
  const f = t.funcionou
  const [resultado, setResultado] = useState<Resultado | null>(null)
  const [ouviu, setOuviu] = useState("")
  const [ajuste, setAjuste] = useState("")
  const [tentou, setTentou] = useState(false)
  const reabre = resultado === "igual" || resultado === "piorou"
  const ultimo = acao.comprovantes.at(-1)

  function guardar(ev: FormEvent) {
    ev.preventDefault()
    setTentou(true)
    if (!resultado) return
    if (!ouviu.trim())
      return document.getElementById(`ouviu-${acao.id}`)?.focus()
    if (reabre && !ajuste.trim())
      return document.getElementById(`ajuste-${acao.id}`)?.focus()
    enviar({
      tipo: "revisar",
      id: acao.id,
      revisao: {
        resultado,
        ouviu: ouviu.trim(),
        ajuste: reabre ? ajuste.trim() : undefined,
      },
    })
    toast.success(reabre ? f.reaberta : f.otimo)
    document.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true })
  }

  return (
    <form
      onSubmit={guardar}
      noValidate
      className="rounded-xl border p-5 sm:p-6"
    >
      <h3 className="text-xl font-semibold text-balance wrap-anywhere">
        <a href={`#/acoes/${acao.id}`} className="hover:underline">
          {tx(acao.titulo)}
        </a>
      </h3>
      {ultimo && (
        <p className="mt-1 wrap-anywhere text-muted-foreground">
          {tx(ultimo.mudou)}
        </p>
      )}
      <div className="mt-5 rounded-lg bg-secondary p-4">
        <h4 className="font-semibold text-primary">{f.pergunte}</h4>
        <p className="mt-1 text-lg">{f.pergunta}</p>
      </div>
      <FieldGroup className="mt-6">
        <fieldset>
          <legend className="mb-2 text-sm font-medium">{f.resposta}</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {RESPOSTAS.map(([r, Icone]) => (
              <Button
                key={r}
                type="button"
                variant={resultado === r ? "default" : "outline"}
                aria-pressed={resultado === r}
                className="h-12 text-base"
                onClick={() => {
                  setResultado(r)
                  setTentou(false)
                }}
              >
                <Icone aria-hidden />
                {t.resultado[r]}
              </Button>
            ))}
          </div>
          {tentou && !resultado && (
            <FieldError className="mt-2">{f.escolha}</FieldError>
          )}
        </fieldset>
        <Field data-invalid={tentou && !ouviu.trim()}>
          <FieldLabel htmlFor={`ouviu-${acao.id}`}>{f.ouviu}</FieldLabel>
          <Textarea
            id={`ouviu-${acao.id}`}
            maxLength={240}
            value={ouviu}
            placeholder={f.ouviuExemplo}
            aria-invalid={tentou && !ouviu.trim()}
            onChange={(e) => setOuviu(e.target.value)}
          />
          {tentou && !ouviu.trim() && <FieldError>{f.obrigatorio}</FieldError>}
        </Field>
        {reabre && (
          <Field data-invalid={tentou && !ajuste.trim()}>
            <FieldLabel htmlFor={`ajuste-${acao.id}`}>{f.ajuste}</FieldLabel>
            <Textarea
              id={`ajuste-${acao.id}`}
              maxLength={240}
              value={ajuste}
              aria-invalid={tentou && !ajuste.trim()}
              aria-describedby={`ajuste-dica-${acao.id}`}
              onChange={(e) => setAjuste(e.target.value)}
            />
            <FieldDescription id={`ajuste-dica-${acao.id}`}>
              {f.ajusteDica}
            </FieldDescription>
            {tentou && !ajuste.trim() && (
              <FieldError>{f.obrigatorio}</FieldError>
            )}
          </Field>
        )}
        <div>
          <Button type="submit" className="h-10 px-4">
            {f.guardar}
          </Button>
        </div>
      </FieldGroup>
    </form>
  )
}
