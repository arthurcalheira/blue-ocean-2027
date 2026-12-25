import { useSyncExternalStore } from "react"

const consulta = matchMedia("(max-width: 767px)")
const ouvir = (f: () => void) => {
  consulta.addEventListener("change", f)
  return () => consulta.removeEventListener("change", f)
}

export function useIsMobile() {
  return useSyncExternalStore(ouvir, () => consulta.matches)
}
