import { useSyncExternalStore } from "react"

const ouvir = (f: () => void) => {
  addEventListener("hashchange", f)
  return () => removeEventListener("hashchange", f)
}
/** "#/acoes/pausas" vira ["acoes", "pausas"]. */
export function useRota() {
  const hash = useSyncExternalStore(ouvir, () => location.hash)
  const [tela = "", id = ""] = hash.replace(/^#\/?/, "").split("/")
  return { tela: tela || "inicio", id: decodeURIComponent(id) }
}
export const ir = (caminho: string) => {
  location.hash = `/${caminho}`
}
