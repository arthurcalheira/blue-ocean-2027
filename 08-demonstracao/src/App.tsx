import { useEffect, useRef } from "react"
import {
  CalendarCheck,
  Check,
  FileText,
  History,
  ListChecks,
  MessageCircleQuestion,
  Plus,
  RotateCcw,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { EMPRESA } from "@/lib/dados"
import { DONA, atrasada, paraRevisar, useApp } from "@/lib/estado"
import { ir, useRota } from "@/lib/rota"
import { Acoes } from "@/telas/acoes"
import { Ficha } from "@/telas/ficha"
import { Funcionou } from "@/telas/funcionou"
import { Historico } from "@/telas/historico"
import { Inicio } from "@/telas/inicio"
import { Plano } from "@/telas/plano"
import { Registro } from "@/telas/registro"

const MENU = [
  { tela: "inicio", icone: CalendarCheck },
  { tela: "acoes", icone: ListChecks },
  { tela: "funcionou", icone: MessageCircleQuestion },
  { tela: "historico", icone: History },
  { tela: "registro", icone: FileText },
  { tela: "plano", icone: Plus },
] as const

function Menu({ atual }: { atual: string }) {
  const { t, tx, acoes, pessoa } = useApp()
  const { setOpenMobile } = useSidebar()
  const avisos: Record<string, number> = {
    acoes: acoes.filter(atrasada).length,
    funcionou: acoes.filter(paraRevisar).length,
  }
  return (
    <Sidebar>
      <SidebarHeader className="px-4 pt-5 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Check aria-hidden className="size-5" strokeWidth={3.5} />
          </span>
          <div className="leading-tight">
            <p className="font-semibold text-white">{t.produto}</p>
            <p className="text-xs">{tx(EMPRESA)}</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <nav>
            <SidebarMenu className="gap-1">
              {MENU.map(({ tela, icone: Icone }) => (
                <SidebarMenuItem key={tela}>
                  <SidebarMenuButton
                    isActive={atual === tela}
                    aria-current={atual === tela ? "page" : undefined}
                    className="h-10 px-3 hover:bg-[#22316a] data-active:bg-[#2b3c7d] data-active:font-semibold"
                    onClick={() => setOpenMobile(false)}
                    render={<a href={`#/${tela}`} />}
                  >
                    <Icone aria-hidden />
                    <span>{t.nav[tela]}</span>
                  </SidebarMenuButton>
                  {!!avisos[tela] && (
                    <SidebarMenuBadge className="top-2.5! right-2 rounded-full bg-sidebar-primary font-semibold text-sidebar-primary-foreground!">
                      {avisos[tela]}
                    </SidebarMenuBadge>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </nav>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="px-4 pb-4 text-sm">
        {pessoa(DONA)}
      </SidebarFooter>
    </Sidebar>
  )
}

function Topo() {
  const { t, idioma, setIdioma, enviar } = useApp()
  return (
    <div className="nao-imprime sticky top-0 z-10 flex min-h-12 flex-wrap items-center gap-x-3 gap-y-1 border-b bg-background px-3 py-1.5 sm:px-4">
      <SidebarTrigger aria-label={t.menu} className="md:hidden" />
      <p className="order-last basis-full text-xs text-muted-foreground sm:order-none sm:basis-auto sm:text-sm">
        {t.aviso}
      </p>
      <div className="ml-auto flex items-center gap-2">
        <Button
          variant="ghost"
          onClick={() => {
            enviar({ tipo: "recomecar" })
            ir("inicio")
            toast(t.recomecou)
          }}
        >
          <RotateCcw aria-hidden />
          {t.recomecar}
        </Button>
        <div
          role="group"
          aria-label={t.idioma}
          className="flex rounded-lg border border-primary p-0.5"
        >
          {(["pt", "en"] as const).map((i) => (
            <button
              key={i}
              type="button"
              lang={i}
              aria-label={i === "pt" ? "Português" : "English"}
              aria-pressed={idioma === i}
              onClick={() => setIdioma(i)}
              className="rounded-md px-2.5 py-1 text-sm font-medium text-primary uppercase outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              {i}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const { t } = useApp()
  const { tela, id } = useRota()
  const conteudo = useRef<HTMLDivElement>(null)
  const primeira = useRef(true)

  // Ao trocar de tela: volta ao topo e leva o foco ao título.
  useEffect(() => {
    if (primeira.current) {
      primeira.current = false
      return
    }
    scrollTo(0, 0)
    conteudo.current?.querySelector("h1")?.focus({ preventScroll: true })
  }, [tela, id])

  const conhecida = MENU.some((m) => m.tela === tela)
    ? (tela as (typeof MENU)[number]["tela"])
    : "inicio"
  useEffect(() => {
    document.title = `${t.nav[conhecida]} | ${t.produto}`
  }, [t, conhecida])

  return (
    <TooltipProvider>
      <SidebarProvider>
        <Menu atual={conhecida} />
        <SidebarInset className="min-w-0">
          <Topo />
          <div ref={conteudo}>
            {conhecida === "inicio" && <Inicio />}
            {conhecida === "plano" && <Plano />}
            {conhecida === "acoes" &&
              (id ? <Ficha key={id} id={id} /> : <Acoes />)}
            {conhecida === "funcionou" && <Funcionou />}
            {conhecida === "historico" && <Historico />}
            {conhecida === "registro" && <Registro />}
          </div>
        </SidebarInset>
        <Toaster theme="light" position="bottom-right" visibleToasts={1} />
      </SidebarProvider>
    </TooltipProvider>
  )
}
