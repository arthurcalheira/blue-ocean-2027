/** Baixa um evento de dia inteiro com lembrete às 9h do próprio dia. */
export function baixarCalendario(
  id: string,
  titulo: string,
  descricao: string,
  dia: string,
  diaSeguinte: string
) {
  const esc = (s: string) =>
    s.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n")
  const cru = (iso: string) => iso.replaceAll("-", "")
  const linhas = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Assistente do dono//Demonstracao//PT",
    "BEGIN:VEVENT",
    `UID:${id}-${cru(dia)}@demonstracao.invalid`,
    `DTSTAMP:${cru(dia)}T090000Z`,
    `DTSTART;VALUE=DATE:${cru(dia)}`,
    `DTEND;VALUE=DATE:${cru(diaSeguinte)}`,
    `SUMMARY:${esc(titulo)}`,
    `DESCRIPTION:${esc(descricao)}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc(titulo)}`,
    "TRIGGER:PT9H",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].map(dobrar)
  const url = URL.createObjectURL(
    new Blob([linhas.join("\r\n") + "\r\n"], {
      type: "text/calendar;charset=utf-8",
    })
  )
  const a = document.createElement("a")
  a.href = url
  a.download = `${id}.ics`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** O formato .ics limita cada linha a 75 bytes; a continuação começa com espaço. */
function dobrar(linha: string) {
  const partes: string[] = []
  let atual = ""
  for (const c of linha) {
    if (new TextEncoder().encode(atual + c).length > 74) {
      partes.push(atual)
      atual = ""
    }
    atual += c
  }
  return [...partes, atual].join("\r\n ")
}
