// Dados fictícios da demonstração. As ações e os guias foram escritos à mão e
// ainda não passaram por revisão de psicóloga nem de técnico de segurança.

export type Idioma = "pt" | "en"
/** Texto fixo nos dois idiomas, ou texto livre digitado por quem usa. */
export type Texto = string | { pt: string; en: string }

export type Situacao = "fazer" | "andamento" | "pratica" | "revisada"
export type Prioridade = "alta" | "media" | "baixa"
export type Resultado = "melhorou" | "igual" | "piorou"
export type Trava = "tempo" | "resistencia" | "parou"

export interface Guia {
  passo: Texto
  frase: Texto
  erro: Texto
  travas: Record<Trava, Texto>
}
export interface Comprovante {
  dia: string
  quem: string
  mudou: Texto
  participacao?: Texto
  arquivo?: string
}
export interface Revisao {
  dia: string
  resultado: Resultado
  ouviu: Texto
  ajuste?: Texto
}
export interface Acao {
  id: string
  titulo: Texto
  motivo: Texto
  origem: Texto
  prioridade: Prioridade
  justificativa?: Texto
  atingidas?: number
  acompanhamento: Texto
  quem: string
  prazo: string
  situacao: Situacao
  revisarEm?: string
  comprovantes: Comprovante[]
  revisoes: Revisao[]
  guia?: Guia
}
export type Evento = { dia: string; acao?: string } & (
  | { tipo: "plano"; origem: Texto; total: number }
  | { tipo: "incluida" | "comecou" }
  | { tipo: "feita"; comprovante: Comprovante }
  | { tipo: "revisada"; revisao: Revisao }
  | { tipo: "prazo"; para: string }
  | { tipo: "responsavel"; para: string }
)

export const HOJE = "2027-01-20"
export const TOTAL_EQUIPE = 22
export const EMPRESA: Texto = {
  pt: "Padaria Ponto Doce",
  en: "Ponto Doce Bakery",
}
export const DONA = "celia"
export const PESSOAS: Record<string, { nome: string; papel: Texto }> = {
  celia: { nome: "Célia", papel: { pt: "dona", en: "owner" } },
  jorge: { nome: "Jorge", papel: { pt: "gerente", en: "manager" } },
  ana: { nome: "Ana", papel: { pt: "líder da manhã", en: "morning lead" } },
}

const TECNICO: Texto = {
  pt: "Relatório do técnico de segurança do trabalho",
  en: "Workplace safety technician’s report",
}

export const ACOES: Acao[] = [
  {
    id: "pausas",
    titulo: {
      pt: "Revezar a pausa no pico da manhã",
      en: "Rotate breaks during the morning rush",
    },
    motivo: {
      pt: "Entre 7h e 10h ninguém consegue parar. A equipe do balcão e do forno termina a manhã exausta.",
      en: "Between 7 and 10 am nobody can stop. The counter and oven teams end the morning exhausted.",
    },
    origem: TECNICO,
    prioridade: "alta",
    justificativa: {
      pt: "Acontece todos os dias.",
      en: "It happens every day.",
    },
    atingidas: 14,
    acompanhamento: {
      pt: "Conferir a tabela de pausas toda sexta.",
      en: "Check the break schedule every Friday.",
    },
    quem: "jorge",
    prazo: "2027-01-19",
    situacao: "fazer",
    comprovantes: [],
    revisoes: [],
    guia: {
      passo: {
        pt: "Pegue uma folha e escreva o nome de quem trabalha amanhã das 7h às 10h. Ao lado de cada nome, marque um horário de pausa, sem repetir. Cole na parede da cozinha.",
        en: "Take a sheet of paper and write down who works tomorrow from 7 to 10 am. Next to each name, set a break time, with no overlaps. Put it on the kitchen wall.",
      },
      frase: {
        pt: "Pessoal, amanhã cada um tem um horário de pausa de manhã. Está na parede. Quando chegar a sua vez, pode parar: alguém cobre você. No fim do dia, me contem o que não funcionou.",
        en: "Team, tomorrow everyone has a set break time in the morning. It’s on the wall. When it’s your turn, stop: someone will cover for you. At the end of the day, tell me what didn’t work.",
      },
      erro: {
        pt: "Dizer “parem quando der”. No movimento, nunca dá. O que funciona é horário marcado e alguém para cobrir.",
        en: "Saying “take a break when you can”. In a rush, nobody can. What works is a set time and someone to cover.",
      },
      travas: {
        tempo: {
          pt: "Faça só para duas pessoas amanhã: a do forno e uma do balcão. Marcar dois horários leva 2 minutos.",
          en: "Do it for just two people tomorrow: one at the oven and one at the counter. Setting two times takes 2 minutes.",
        },
        resistencia: {
          pt: "Pergunte: “qual horário seria menos ruim para você?”. Deixe a própria equipe trocar os horários entre si.",
          en: "Ask: “which time would be less of a problem for you?”. Let the team swap times among themselves.",
        },
        parou: {
          pt: "Escolha uma pessoa por dia para avisar “agora é a sua vez”. Sem alguém avisando, o movimento engole a pausa.",
          en: "Pick one person each day to say “it’s your turn now”. Without someone calling it, the rush swallows the break.",
        },
      },
    },
  },
  {
    id: "tarefas",
    titulo: {
      pt: "Definir quem passa as tarefas em cada turno",
      en: "Decide who assigns tasks on each shift",
    },
    motivo: {
      pt: "Duas pessoas dão ordens diferentes, e a equipe não sabe qual seguir.",
      en: "Two people give different orders, and the team doesn’t know which one to follow.",
    },
    origem: TECNICO,
    prioridade: "media",
    justificativa: {
      pt: "Gera discussão quase toda semana.",
      en: "It causes arguments almost every week.",
    },
    atingidas: 9,
    acompanhamento: {
      pt: "Perguntar aos líderes na conversa de segunda.",
      en: "Ask the leads at the Monday talk.",
    },
    quem: "celia",
    prazo: "2027-01-22",
    situacao: "andamento",
    comprovantes: [],
    revisoes: [],
    guia: {
      passo: {
        pt: "Escreva dois nomes: quem passa as tarefas de manhã e quem passa à tarde. Combine com essas duas pessoas antes de avisar a equipe.",
        en: "Write down two names: who assigns tasks in the morning and who does it in the afternoon. Agree with both of them before telling the team.",
      },
      frase: {
        pt: "A partir de amanhã, de manhã quem passa as tarefas é a Ana, e à tarde é o Jorge. Se alguém pedir outra coisa, falem com quem é do turno. Isso vale para mim também.",
        en: "Starting tomorrow, Ana assigns tasks in the morning and Jorge in the afternoon. If someone asks for something else, check with the person on your shift. That includes me.",
      },
      erro: {
        pt: "Você mesmo passar por cima. Se a dona dá outra ordem, a confusão volta no mesmo dia.",
        en: "Going over their heads yourself. If the owner gives a different order, the confusion is back the same day.",
      },
      travas: {
        tempo: {
          pt: "Comece por um turno só. Mande hoje uma mensagem no grupo com o nome de quem passa as tarefas amanhã de manhã.",
          en: "Start with one shift. Today, send a group message naming who assigns tasks tomorrow morning.",
        },
        resistencia: {
          pt: "Converse em particular com quem ficou de fora. Explique que a mudança é para acabar com ordem repetida, não para tirar a importância de ninguém.",
          en: "Talk in private with whoever was left out. Explain that the goal is to stop conflicting orders, not to make anyone less important.",
        },
        parou: {
          pt: "Anote por três dias cada vez que saiu ordem trocada. Leve a lista para os dois líderes e resolvam juntos o que mais se repete.",
          en: "For three days, note every time orders got mixed up. Take the list to both leads and fix the most common case together.",
        },
      },
    },
  },
  {
    id: "escala",
    titulo: {
      pt: "Avisar a escala com 7 dias de antecedência",
      en: "Share shifts 7 days ahead",
    },
    motivo: {
      pt: "A equipe sabia da escala na véspera e não conseguia organizar a vida em casa.",
      en: "The team only heard about their shifts the day before and couldn’t plan their lives at home.",
    },
    origem: TECNICO,
    prioridade: "alta",
    justificativa: {
      pt: "Atinge a equipe inteira.",
      en: "It affects the whole team.",
    },
    atingidas: 22,
    acompanhamento: {
      pt: "Foto da escala no mural toda quinta.",
      en: "Photo of the posted schedule every Thursday.",
    },
    quem: "jorge",
    prazo: "2026-12-22",
    situacao: "pratica",
    revisarEm: "2027-01-19",
    comprovantes: [
      {
        dia: "2026-12-22",
        quem: "jorge",
        mudou: {
          pt: "A escala da semana seguinte sai toda quinta, no grupo e no mural.",
          en: "Next week’s shifts go out every Thursday, in the group chat and on the board.",
        },
        participacao: {
          pt: "A equipe escolheu a quinta-feira numa conversa de 10 minutos.",
          en: "The team picked Thursday in a 10-minute talk.",
        },
        arquivo: "escala-no-mural.jpg",
      },
    ],
    revisoes: [],
    guia: {
      passo: {
        pt: "Escolha um dia fixo da semana para publicar a escala e coloque um lembrete no seu celular agora.",
        en: "Pick a fixed day of the week to post the schedule and set a reminder on your phone now.",
      },
      frase: {
        pt: "A escala da semana que vem vai sair toda quinta, no grupo e no mural. Se eu precisar mudar alguma coisa depois, eu pergunto antes.",
        en: "Next week’s schedule will go out every Thursday, in the group chat and on the board. If I need to change something later, I’ll ask first.",
      },
      erro: {
        pt: "Esperar a escala ficar perfeita. É melhor publicar com um ajuste pendente do que avisar na véspera.",
        en: "Waiting for a perfect schedule. Posting it with one open item beats telling people the day before.",
      },
      travas: {
        tempo: {
          pt: "Copie a escala da semana passada e mude só o que for diferente.",
          en: "Copy last week’s schedule and change only what’s different.",
        },
        resistencia: {
          pt: "Pergunte qual dia da semana ajuda mais e use o mais votado.",
          en: "Ask which day of the week helps the most and use the top answer.",
        },
        parou: {
          pt: "Deixe outra pessoa com a tarefa de cobrar você na véspera do dia combinado.",
          en: "Ask someone else to nudge you the day before the agreed day.",
        },
      },
    },
  },
  {
    id: "mensagens",
    titulo: {
      pt: "Combinar limite para mensagens fora do horário",
      en: "Set a limit for after-hours messages",
    },
    motivo: {
      pt: "Os líderes recebem mensagem de trabalho à noite e na folga, e se sentem obrigados a responder.",
      en: "Leads get work messages at night and on days off, and feel they have to reply.",
    },
    origem: TECNICO,
    prioridade: "media",
    justificativa: {
      pt: "Atinge os líderes e o pessoal da abertura.",
      en: "It affects the leads and the opening crew.",
    },
    atingidas: 6,
    acompanhamento: {
      pt: "Olhar o grupo de mensagens no fim de cada semana.",
      en: "Check the group chat at the end of each week.",
    },
    quem: "ana",
    prazo: "2027-01-29",
    situacao: "fazer",
    comprovantes: [],
    revisoes: [],
    guia: {
      passo: {
        pt: "Defina o horário em que o grupo fica quieto e o que é urgente de verdade, como forno quebrado ou falta de quem abre a loja.",
        en: "Set the hours when the group stays quiet and what is truly urgent, like a broken oven or no one to open the store.",
      },
      frase: {
        pt: "Depois das 19h, ninguém precisa responder ao grupo. Se for urgente, eu ligo. O resto fica para o dia seguinte.",
        en: "After 7 pm, nobody needs to reply in the group. If it’s urgent, I’ll call. Everything else waits until the next day.",
      },
      erro: {
        pt: "Combinar o limite e continuar mandando mensagem “só para não esquecer”. Agende o envio para o dia seguinte.",
        en: "Setting the limit and still texting “just so I don’t forget”. Schedule the message for the next day.",
      },
      travas: {
        tempo: {
          pt: "Hoje, só fixe uma mensagem no grupo com o horário de silêncio. A lista do que é urgente pode vir depois.",
          en: "Today, just pin a message with the quiet hours. The list of what counts as urgent can come later.",
        },
        resistencia: {
          pt: "Pergunte qual mensagem mais incomoda fora do horário e comece por ela.",
          en: "Ask which after-hours message bothers people the most and start there.",
        },
        parou: {
          pt: "Combine que qualquer pessoa pode responder “amanhã a gente vê”. A regra precisa valer para todos.",
          en: "Agree that anyone can reply “let’s look at it tomorrow”. The rule has to apply to everyone.",
        },
      },
    },
  },
  {
    id: "encomendas",
    titulo: {
      pt: "Limitar encomendas nas vésperas de feriado",
      en: "Cap orders before holidays",
    },
    motivo: {
      pt: "Na véspera de feriado entram mais encomendas do que a equipe consegue fazer, e todo mundo sai tarde.",
      en: "Before holidays, more orders come in than the team can handle, and everyone leaves late.",
    },
    origem: TECNICO,
    prioridade: "media",
    justificativa: {
      pt: "Acontece poucas vezes no ano, mas pesa muito.",
      en: "It happens a few times a year, but it hits hard.",
    },
    atingidas: 8,
    acompanhamento: {
      pt: "Comparar a hora de saída com a do último feriado.",
      en: "Compare closing time with the last holiday.",
    },
    quem: "celia",
    prazo: "2027-02-03",
    situacao: "fazer",
    comprovantes: [],
    revisoes: [],
    guia: {
      passo: {
        pt: "Pergunte a quem está no forno: quantas encomendas dá para fazer sem ninguém ficar depois do horário? Anote esse número.",
        en: "Ask whoever runs the oven: how many orders can we make without anyone staying late? Write that number down.",
      },
      frase: {
        pt: "No Carnaval, vamos parar de aceitar encomenda quando chegar no número que vocês me passaram. Prefiro dizer não ao cliente a virar a noite com vocês.",
        en: "For Carnival, we’ll stop taking orders when we reach the number you gave me. I’d rather say no to a customer than keep you here all night.",
      },
      erro: {
        pt: "Abrir exceção para cliente antigo sem perguntar ao forno. Três exceções já são o problema de volta.",
        en: "Making exceptions for old customers without asking the oven team. Three exceptions and the problem is back.",
      },
      travas: {
        tempo: {
          pt: "Use o número de encomendas do último feriado e tire um quinto. Ajuste depois.",
          en: "Take the number of orders from the last holiday and cut one fifth. Adjust later.",
        },
        resistencia: {
          pt: "Mostre à equipe a conta: quantas encomendas, quantas horas. Decidam o limite juntos.",
          en: "Show the team the math: how many orders, how many hours. Decide the limit together.",
        },
        parou: {
          pt: "Cole o limite ao lado do telefone, com espaço para riscar cada encomenda aceita.",
          en: "Post the limit next to the phone, with room to tick off each order taken.",
        },
      },
    },
  },
  {
    id: "reuniao",
    titulo: {
      pt: "Fazer uma conversa curta toda segunda",
      en: "Hold a short talk every Monday",
    },
    motivo: {
      pt: "Os problemas só apareciam quando alguém já estava irritado.",
      en: "Problems only came up when someone was already upset.",
    },
    origem: TECNICO,
    prioridade: "baixa",
    justificativa: {
      pt: "Ajuda as outras ações a andar.",
      en: "It helps the other actions move forward.",
    },
    atingidas: 22,
    acompanhamento: {
      pt: "Anotar um problema resolvido por semana.",
      en: "Write down one solved problem per week.",
    },
    quem: "celia",
    prazo: "2026-12-21",
    situacao: "revisada",
    comprovantes: [
      {
        dia: "2026-12-21",
        quem: "celia",
        mudou: {
          pt: "Toda segunda, às 14h, paramos 10 minutos para falar da semana.",
          en: "Every Monday at 2 pm, we stop for 10 minutes to talk about the week.",
        },
        participacao: {
          pt: "Cada turno sugeriu o melhor horário.",
          en: "Each shift suggested the best time.",
        },
      },
    ],
    revisoes: [
      {
        dia: "2027-01-18",
        resultado: "melhorou",
        ouviu: {
          pt: "A equipe disse que ficou mais fácil avisar quando falta alguma coisa.",
          en: "The team said it’s easier to speak up when something is missing.",
        },
      },
    ],
  },
]

export const EVENTOS: Evento[] = [
  { dia: "2026-12-14", tipo: "plano", origem: TECNICO, total: 6 },
  {
    dia: "2026-12-21",
    tipo: "feita",
    acao: "reuniao",
    comprovante: ACOES[5].comprovantes[0],
  },
  {
    dia: "2026-12-22",
    tipo: "feita",
    acao: "escala",
    comprovante: ACOES[2].comprovantes[0],
  },
  { dia: "2027-01-15", tipo: "comecou", acao: "tarefas" },
  {
    dia: "2027-01-18",
    tipo: "revisada",
    acao: "reuniao",
    revisao: ACOES[5].revisoes[0],
  },
]

/** Usado quando a ação foi digitada e não tem um guia próprio. */
export const GUIA_GERAL: Guia = {
  passo: {
    pt: "Escolha a menor parte desta ação que dá para fazer amanhã, com uma pessoa só. Escreva o que é, quem faz e a que horas.",
    en: "Pick the smallest part of this action you can do tomorrow, with just one person. Write down what it is, who does it and at what time.",
  },
  frase: {
    pt: "Quero mudar uma coisa no nosso dia a dia e preciso da opinião de vocês. Vamos testar por uma semana e depois vocês me dizem se ajudou.",
    en: "I want to change one thing in our routine and I need your opinion. Let’s try it for a week, and then you tell me if it helped.",
  },
  erro: {
    pt: "Tentar mudar tudo de uma vez. Uma mudança pequena que fica vale mais que uma grande que some em três dias.",
    en: "Trying to change everything at once. A small change that sticks beats a big one that’s gone in three days.",
  },
  travas: {
    tempo: {
      pt: "Corte a ação pela metade. Se ainda parecer grande, corte de novo.",
      en: "Cut the action in half. If it still feels big, cut it again.",
    },
    resistencia: {
      pt: "Pergunte o que a equipe faria no seu lugar e teste a sugestão deles primeiro.",
      en: "Ask what the team would do in your place and try their idea first.",
    },
    parou: {
      pt: "Escolha um dia fixo da semana e uma pessoa para lembrar você.",
      en: "Pick a fixed day of the week and one person to remind you.",
    },
  },
}

export const EXEMPLO_NOVA = {
  titulo: {
    pt: "Ter um lugar para sentar no intervalo",
    en: "Have a place to sit during breaks",
  },
  motivo: {
    pt: "A equipe descansa em pé, no corredor do estoque.",
    en: "The team rests standing up, in the storage hallway.",
  },
}
