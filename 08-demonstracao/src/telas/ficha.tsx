import { useState, type FormEvent, type ReactNode } from "react"
import {
  ArrowLeft,
  CalendarPlus,
  Copy,
  LifeBuoy,
  MessageCircle,
} from "lucide-react"
import { toast } from "sonner"
import {
  Bloco,
  Comprovante,
  Escolha,
  Pagina,
  Situacao,
} from "@/components/comuns"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
  GUIA_GERAL,
  PESSOAS,
  TOTAL_EQUIPE,
  type Acao,
  type Trava,
} from "@/lib/dados"
import { aberta, maisDias, paraRevisar, useApp } from "@/lib/estado"
import { baixarCalendario } from "@/lib/calendario"
import { cn } from "@/lib/utils"

export function Ficha({ id }: { id: string }) {
  const { acoes, t, tx } = useApp()
  const acao = acoes.find((a) => a.id === id)
  const [nova, setNova] = useState(false)

  if (!acao)
    return (
      <Pagina titulo={t.ficha.voltar} intro={t.ficha.naoAchei}>
        <a href="#/acoes" className={buttonVariants()}>
          {t.ficha.verAcoes}
        </a>
      </Pagina>
    )

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8">
      <a
        href="#/acoes"
        className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
      >
        <ArrowLeft aria-hidden className="size-4" />
        {t.ficha.voltar}
      </a>
      <header className="mt-3 mb-7">
        <h1
          tabIndex={-1}
          className="max-w-[24ch] text-3xl leading-tight font-semibold tracking-tight text-balance wrap-anywhere"
        >
          {tx(acao.titulo)}
        </h1>
        <div className="mt-3">
          <Situacao acao={acao} />
        </div>
      </header>
      <div className="grid items-start gap-x-10 gap-y-9 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid gap-9">
          {[...acao.comprovantes].reverse().map((c, i) => (
            <div key={acao.comprovantes.length - i} className="max-w-md">
              <Comprovante acao={acao} dados={c} novo={nova && i === 0} />
            </div>
          ))}
          {acao.revisoes.length > 0 && <OQueDisseram acao={acao} />}
          <Bloco titulo={t.ficha.porque}>
            <p className="max-w-[65ch] wrap-anywhere">{tx(acao.motivo)}</p>
            {(acao.atingidas || acao.justificativa) && (
              <p className="mt-1 text-muted-foreground">
                {acao.atingidas && t.ficha.atinge(acao.atingidas, TOTAL_EQUIPE)}{" "}
                {acao.justificativa && tx(acao.justificativa)}
              </p>
            )}
          </Bloco>
          <Guia acao={acao} />
          {aberta(acao) && (
            <Registrar acao={acao} aoGuardar={() => setNova(true)} />
          )}
        </div>
        <Combinado acao={acao} />
      </div>
    </div>
  )
}

function OQueDisseram({ acao }: { acao: Acao }) {
  const { t, tx, data } = useApp()
  return (
    <Bloco titulo={t.ficha.revisoes}>
      <ul className="grid gap-3">
        {[...acao.revisoes].reverse().map((r, i) => (
          <li key={i} className="border-l-4 border-primary pl-4">
            <p className="font-medium">
              {t.resultado[r.resultado]}, {data(r.dia)}
            </p>
            <p className="wrap-anywhere">{tx(r.ouviu)}</p>
            {r.ajuste && (
              <p className="mt-1 wrap-anywhere">
                <span className="font-medium">{t.historico.ajuste}:</span>{" "}
                {tx(r.ajuste)}
              </p>
            )}
          </li>
        ))}
      </ul>
    </Bloco>
  )
}

function Guia({ acao }: { acao: Acao }) {
  const { t, tx } = useApp()
  const f = t.ficha
  const g = acao.guia ?? GUIA_GERAL
  const [aberto, setAberto] = useState(false)
  const [trava, setTrava] = useState<Trava | null>(null)

  async function copiar() {
    try {
      await navigator.clipboard.writeText(tx(g.frase))
      toast.success(f.copiado)
    } catch {
      toast.error(f.naoCopiou)
    }
  }

  return (
    <Bloco titulo={f.comoFazer}>
      <div className="rounded-xl bg-secondary p-5 sm:p-6">
        {!acao.guia && (
          <p className="mb-4 text-sm text-muted-foreground">{f.geral}</p>
        )}
        <h3 className="font-semibold text-primary">{f.passo}</h3>
        <p className="mt-1 max-w-[60ch] text-lg leading-relaxed">
          {tx(g.passo)}
        </p>

        <div className="mt-6 rounded-lg bg-background p-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-semibold text-primary">{f.frase}</h3>
            <Button variant="outline" onClick={copiar}>
              <Copy aria-hidden />
              {f.copiar}
            </Button>
          </div>
          <blockquote className="mt-2 max-w-[60ch] leading-relaxed">
            “{tx(g.frase)}”
          </blockquote>
        </div>

        <h3 className="mt-6 font-semibold text-primary">{f.erro}</h3>
        <p className="mt-1 max-w-[60ch]">{tx(g.erro)}</p>

        <div className="mt-6 border-t border-[#c9d5f0] pt-5">
          <Button
            variant="outline"
            className="h-10 border-primary px-4 text-primary"
            aria-expanded={aberto}
            aria-controls="travas"
            onClick={() => setAberto(!aberto)}
          >
            <LifeBuoy aria-hidden />
            {f.travei}
          </Button>
          <div id="travas" hidden={!aberto} className="mt-4">
            <p className="font-medium">{f.traveiPergunta}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {(["tempo", "resistencia", "parou"] as const).map((k) => (
                <Button
                  key={k}
                  variant={trava === k ? "default" : "outline"}
                  aria-pressed={trava === k}
                  className="h-9 px-3.5"
                  onClick={() => setTrava(k)}
                >
                  {f.travas[k]}
                </Button>
              ))}
            </div>
            <div aria-live="polite">
              {trava && (
                <div className="mt-4 rounded-lg bg-background p-4">
                  <h4 className="font-semibold text-primary">{f.tente}</h4>
                  <p className="mt-1 max-w-[60ch]">{tx(g.travas[trava])}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <p className="mt-3 max-w-[75ch] text-sm text-muted-foreground">
        {f.rascunho}
      </p>
    </Bloco>
  )
}

function Registrar({ acao, aoGuardar }: { acao: Acao; aoGuardar: () => void }) {
  const { t, enviar } = useApp()
  const f = t.ficha
  const [mudou, setMudou] = useState("")
  const [participacao, setParticipacao] = useState("")
  const [arquivo, setArquivo] = useState("")
  const [erro, setErro] = useState(false)

  function guardar(ev: FormEvent) {
    ev.preventDefault()
    if (!mudou.trim()) {
      setErro(true)
      document.getElementById("mudou")?.focus()
      return
    }
    enviar({
      tipo: "feita",
      id: acao.id,
      comprovante: {
        mudou: mudou.trim(),
        participacao: participacao.trim() || undefined,
        arquivo: arquivo || undefined,
      },
    })
    aoGuardar()
    toast.success(f.salvo)
    scrollTo({ top: 0 })
    document.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true })
  }

  return (
    <Bloco titulo={f.registrar}>
      <form onSubmit={guardar} noValidate className="max-w-2xl">
        <FieldGroup>
          <Field data-invalid={erro}>
            <FieldLabel htmlFor="mudou">{f.mudou}</FieldLabel>
            <Textarea
              id="mudou"
              maxLength={240}
              value={mudou}
              placeholder={f.mudouExemplo}
              aria-invalid={erro}
              aria-describedby="mudou-dica"
              onChange={(e) => {
                setMudou(e.target.value)
                setErro(false)
              }}
            />
            <FieldDescription id="mudou-dica">{f.mudouDica}</FieldDescription>
            {erro && <FieldError>{f.obrigatorio}</FieldError>}
          </Field>
          <Field>
            <FieldLabel htmlFor="participacao">{f.participacao}</FieldLabel>
            <Input
              id="participacao"
              className="h-10"
              maxLength={160}
              value={participacao}
              aria-describedby="participacao-dica"
              onChange={(e) => setParticipacao(e.target.value)}
            />
            <FieldDescription id="participacao-dica">
              {f.participacaoDica}
            </FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor="arquivo">{f.arquivo}</FieldLabel>
            <Input
              id="arquivo"
              type="file"
              className="h-10 py-1.5"
              aria-describedby="arquivo-dica"
              onChange={(e) => setArquivo(e.target.files?.[0]?.name ?? "")}
            />
            <FieldDescription id="arquivo-dica">
              {f.arquivoDica}
            </FieldDescription>
          </Field>
          <div>
            <Button type="submit" className="h-11 px-5 text-base">
              {f.salvar}
            </Button>
          </div>
        </FieldGroup>
      </form>
    </Bloco>
  )
}

function Linha({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{rotulo}</dt>
      <dd className="wrap-anywhere">{children}</dd>
    </div>
  )
}

function Combinado({ acao }: { acao: Acao }) {
  const { t, tx, data, pessoa, enviar } = useApp()
  const f = t.ficha
  const [zap, setZap] = useState(false)
  const g = acao.guia ?? GUIA_GERAL
  const mensagem = f.waTexto(
    PESSOAS[acao.quem].nome,
    tx(acao.titulo),
    data(acao.prazo),
    tx(g.passo)
  )
  const editavel = aberta(acao)

  return (
    <aside className="rounded-xl border p-5 lg:sticky lg:top-18">
      <h2 className="text-lg font-semibold">{f.combinado}</h2>
      {editavel ? (
        <div className="mt-3 grid gap-3.5">
          <Field>
            <FieldLabel htmlFor="ficha-quem">{t.quem}</FieldLabel>
            <Escolha
              id="ficha-quem"
              valor={acao.quem}
              opcoes={Object.keys(PESSOAS).map((valor) => ({
                valor,
                texto: pessoa(valor),
              }))}
              aoMudar={(para) => {
                enviar({ tipo: "responsavel", id: acao.id, para })
                toast(f.quemMudou)
              }}
            />
          </Field>
          <Prazo key={acao.prazo} acao={acao} />
        </div>
      ) : (
        <dl className="mt-3 grid gap-3">
          <Linha rotulo={t.quem}>{pessoa(acao.quem)}</Linha>
          <Linha rotulo={t.prazo}>{data(acao.prazo, "completa")}</Linha>
        </dl>
      )}
      <dl className="mt-4 grid gap-3">
        {acao.revisarEm && (
          <Linha rotulo={f.revisao}>{data(acao.revisarEm, "completa")}</Linha>
        )}
        <Linha rotulo={f.acompanhamento}>{tx(acao.acompanhamento)}</Linha>
        <Linha rotulo={f.prioridade}>{t.prioridade[acao.prioridade]}</Linha>
        <Linha rotulo={f.origem}>{tx(acao.origem)}</Linha>
      </dl>
      <div className="mt-5 grid gap-2 border-t pt-5">
        {acao.situacao === "fazer" && (
          <Button
            className="h-10"
            onClick={() => {
              enviar({ tipo: "comecar", id: acao.id })
              toast(f.comecou)
            }}
          >
            {f.comecar}
          </Button>
        )}
        {paraRevisar(acao) && (
          <a href="#/funcionou" className={cn(buttonVariants(), "h-10")}>
            {f.revisar}
          </a>
        )}
        {editavel && (
          <Button
            variant="outline"
            className="h-10"
            onClick={() => setZap(true)}
          >
            <MessageCircle aria-hidden />
            {f.whatsapp}
          </Button>
        )}
        {(editavel || acao.revisarEm) && (
          <Button
            variant="outline"
            className="h-10"
            onClick={() => {
              const dia = editavel ? acao.prazo : acao.revisarEm!
              const titulo = editavel
                ? tx(acao.titulo)
                : `${t.funcionou.titulo} ${tx(acao.titulo)}`
              baixarCalendario(
                acao.id,
                titulo,
                editavel ? tx(g.passo) : t.funcionou.pergunta,
                dia,
                maisDias(dia, 1)
              )
              toast.success(f.baixado)
            }}
          >
            <CalendarPlus aria-hidden />
            {f.calendario}
          </Button>
        )}
      </div>

      <Dialog open={zap} onOpenChange={setZap}>
        <DialogContent className="sm:max-w-md" showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>{f.waTitulo}</DialogTitle>
            <DialogDescription>{f.waDica}</DialogDescription>
          </DialogHeader>
          <p className="rounded-xl rounded-tr-sm bg-[#e2f2ea] p-4 text-base whitespace-pre-line text-foreground">
            {mensagem}
          </p>
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              variant="ghost"
              className="h-9 px-4"
              onClick={() => setZap(false)}
            >
              {t.fechar}
            </Button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(mensagem)}`}
              target="_blank"
              rel="noreferrer"
              className={cn(buttonVariants(), "h-9 px-4")}
            >
              {f.waAbrir}
            </a>
          </div>
        </DialogContent>
      </Dialog>
    </aside>
  )
}

/** Só guarda ao sair do campo: digitar uma data não pode gerar um evento por tecla. */
function Prazo({ acao }: { acao: Acao }) {
  const { t, enviar } = useApp()
  const [valor, setValor] = useState(acao.prazo)
  return (
    <Field>
      <FieldLabel htmlFor="ficha-prazo">{t.prazo}</FieldLabel>
      <Input
        id="ficha-prazo"
        type="date"
        className="h-9"
        value={valor}
        onChange={(e) => setValor(e.target.value)}
        onBlur={() => {
          if (!valor || valor < "2026-01-01") return setValor(acao.prazo)
          if (valor === acao.prazo) return
          enviar({ tipo: "prazo", id: acao.id, para: valor })
          toast(t.ficha.prazoMudou)
        }}
      />
    </Field>
  )
}
