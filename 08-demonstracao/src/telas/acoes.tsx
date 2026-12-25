import { useMemo, useState } from "react"
import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type SortingState,
} from "@tanstack/react-table"
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react"
import { Escolha, Pagina, Situacao } from "@/components/comuns"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { PESSOAS, type Acao } from "@/lib/dados"
import { aberta, atrasada, diasAte, porPrazo, useApp } from "@/lib/estado"
import { ir } from "@/lib/rota"
import { cn } from "@/lib/utils"

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
})
const coluna = createColumnHelper<typeof features, Acao>()
const ORDEM_SITUACAO = { fazer: 0, andamento: 1, pratica: 2, revisada: 3 }
const ORDEM_PRIORIDADE = { alta: 0, media: 1, baixa: 2 }
const SEM_FILTRO = {
  busca: "",
  situacao: "todas",
  quem: "todos",
  prazo: "qualquer",
}
const normal = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()

export function Acoes() {
  const { acoes, t, tx, data, pessoa } = useApp()
  const a = t.acoes
  const [filtro, setFiltro] = useState(SEM_FILTRO)
  const [ordem, setOrdem] = useState<SortingState>([])

  const linhas = useMemo(
    () =>
      acoes
        .filter((x) => {
          if (
            filtro.situacao === "atrasada"
              ? !atrasada(x)
              : filtro.situacao !== "todas" && x.situacao !== filtro.situacao
          )
            return false
          if (filtro.quem !== "todos" && x.quem !== filtro.quem) return false
          // O filtro de prazo olha para o que ainda precisa ser feito, atrasadas incluídas.
          if (
            filtro.prazo !== "qualquer" &&
            !(aberta(x) && diasAte(x.prazo) <= Number(filtro.prazo))
          )
            return false
          return normal(`${tx(x.titulo)} ${tx(x.motivo)}`).includes(
            normal(filtro.busca.trim())
          )
        })
        // Sem ordenação escolhida: primeiro o que falta fazer, por prazo.
        .sort(
          (x, y) => Number(aberta(y)) - Number(aberta(x)) || porPrazo(x, y)
        ),
    [acoes, filtro, tx]
  )

  const colunas = useMemo(
    () =>
      coluna.columns([
        coluna.accessor((x) => tx(x.titulo), {
          id: "acao",
          sortFn: (m, n) =>
            tx(m.original.titulo).localeCompare(tx(n.original.titulo)),
          cell: ({ row }) => (
            <a
              href={`#/acoes/${row.original.id}`}
              onClick={(e) => e.stopPropagation()}
              className="block font-medium wrap-break-word whitespace-normal outline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-primary"
            >
              {tx(row.original.titulo)}
              <span className="mt-1.5 block sm:hidden">
                <Situacao acao={row.original} />
              </span>
            </a>
          ),
        }),
        coluna.accessor((x) => ORDEM_SITUACAO[x.situacao], {
          id: "situacao",
          sortFn: (m, n) =>
            ORDEM_SITUACAO[m.original.situacao] -
            ORDEM_SITUACAO[n.original.situacao],
          cell: ({ row }) => <Situacao acao={row.original} />,
        }),
        coluna.accessor("quem", {
          id: "quem",
          sortFn: (m, n) => m.original.quem.localeCompare(n.original.quem),
          cell: ({ row }) => PESSOAS[row.original.quem].nome,
        }),
        coluna.accessor("prazo", {
          id: "prazo",
          sortFn: (m, n) => m.original.prazo.localeCompare(n.original.prazo),
          cell: ({ row }) => (
            <span
              className={cn(
                "tabular-nums",
                atrasada(row.original) && "font-medium text-destructive"
              )}
            >
              {data(row.original.prazo)}
            </span>
          ),
        }),
        coluna.accessor((x) => ORDEM_PRIORIDADE[x.prioridade], {
          id: "prioridade",
          sortFn: (m, n) =>
            ORDEM_PRIORIDADE[m.original.prioridade] -
            ORDEM_PRIORIDADE[n.original.prioridade],
          cell: ({ row }) => t.prioridade[row.original.prioridade],
        }),
      ]),
    [t, tx, data]
  )

  const tabela = useTable({
    features,
    data: linhas,
    columns: colunas,
    state: { sorting: ordem },
    onSortingChange: setOrdem,
    enableSortingRemoval: false,
  })
  const some = (id: string) =>
    id === "situacao"
      ? "hidden sm:table-cell"
      : (id === "quem" || id === "prioridade") && "hidden md:table-cell"
  const filtrado = Object.entries(SEM_FILTRO).some(
    ([k, v]) => filtro[k as keyof typeof SEM_FILTRO] !== v
  )

  return (
    <Pagina titulo={a.titulo} intro={a.intro(acoes.length)}>
      <div className="mb-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))_auto]">
        <Input
          type="search"
          className="h-9"
          placeholder={a.buscar}
          aria-label={a.buscar}
          value={filtro.busca}
          onChange={(e) => setFiltro({ ...filtro, busca: e.target.value })}
        />
        <Escolha
          rotulo={a.coluna.situacao}
          valor={filtro.situacao}
          aoMudar={(situacao) => setFiltro({ ...filtro, situacao })}
          opcoes={[
            { valor: "todas", texto: a.todas },
            { valor: "atrasada", texto: t.atrasada },
            ...(["fazer", "andamento", "pratica", "revisada"] as const).map(
              (s) => ({ valor: s, texto: t.situacao[s] })
            ),
          ]}
        />
        <Escolha
          rotulo={a.coluna.quem}
          valor={filtro.quem}
          aoMudar={(quem) => setFiltro({ ...filtro, quem })}
          opcoes={[
            { valor: "todos", texto: a.todos },
            ...Object.keys(PESSOAS).map((valor) => ({
              valor,
              texto: pessoa(valor),
            })),
          ]}
        />
        <Escolha
          rotulo={a.coluna.prazo}
          valor={filtro.prazo}
          aoMudar={(prazo) => setFiltro({ ...filtro, prazo })}
          opcoes={[
            { valor: "qualquer", texto: a.qualquer },
            { valor: "7", texto: a.semana },
            { valor: "30", texto: a.mes },
          ]}
        />
        {filtrado && (
          <Button
            variant="ghost"
            className="h-9"
            onClick={() => setFiltro(SEM_FILTRO)}
          >
            {a.limpar}
          </Button>
        )}
      </div>

      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader className="bg-muted">
            {tabela.getHeaderGroups().map((g) => (
              <TableRow key={g.id}>
                {g.headers.map((h) => {
                  const nome = a.coluna[h.column.id as keyof typeof a.coluna]
                  const sentido = h.column.getIsSorted()
                  const Icone =
                    sentido === "asc"
                      ? ArrowUp
                      : sentido === "desc"
                        ? ArrowDown
                        : ChevronsUpDown
                  return (
                    <TableHead
                      key={h.id}
                      aria-sort={
                        sentido === "asc"
                          ? "ascending"
                          : sentido === "desc"
                            ? "descending"
                            : "none"
                      }
                      className={cn("h-11 px-2 first:pl-4", some(h.column.id))}
                    >
                      <button
                        type="button"
                        title={a.ordenar(nome.toLowerCase())}
                        onClick={() =>
                          h.column.toggleSorting(sentido === "asc")
                        }
                        className="-ml-1 inline-flex items-center gap-1 rounded px-1 py-1 outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary"
                      >
                        {nome}
                        <Icone
                          aria-hidden
                          className={cn(
                            "size-3.5",
                            !sentido && "text-muted-foreground"
                          )}
                        />
                      </button>
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {tabela.getRowModel().rows.map((l) => (
              <TableRow
                key={l.original.id}
                className="cursor-pointer"
                onClick={() => ir(`acoes/${l.original.id}`)}
              >
                {l.getAllCells().map((c) => (
                  <TableCell
                    key={c.id}
                    className={cn("px-2 py-3.5 first:pl-4", some(c.column.id))}
                  >
                    <tabela.FlexRender cell={c} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
            {linhas.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-28 text-center text-muted-foreground"
                >
                  {a.vazio}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </Pagina>
  )
}
