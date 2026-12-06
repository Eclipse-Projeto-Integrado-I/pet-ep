import {
  IconeHome,
  IconeActivity,
  IconeChart,
  IconeHelp,
  IconeUsers,
  IconeFile,
  IconePlus,
  IconeAward,
  IconeCalendar,
  IconeSettings,
  IconeInbox,
} from "@/components/icones"

export const MENU_MEMBRO = [
  { rotulo: "Visão geral", href: "/", icone: IconeHome, ativoEm: ["/", "/minhas-conquistas"] },
  { rotulo: "Meu extrato", href: "/extrato", icone: IconeActivity, ativoEm: ["/extrato"] },
  { rotulo: "Ranking", href: "/ranking", icone: IconeChart, ativoEm: ["/ranking", "/podio"] },
  { rotulo: "Ajuda", href: "/ajuda", icone: IconeHelp, ativoEm: ["/ajuda"] },
]

export const MENU_COORDENADOR = [
  { rotulo: "Visão geral", href: "/", icone: IconeHome, ativoEm: ["/"] },
  { rotulo: "Ranking", href: "/ranking", icone: IconeChart, ativoEm: ["/ranking", "/podio"] },
  { rotulo: "Membros", href: "/membros", icone: IconeUsers, ativoEm: ["/membros"] },
  { rotulo: "Atividades", href: "/atividades", icone: IconeFile, ativoEm: ["/atividades"] },
  { rotulo: "Lançar pontos", href: "/lancamentos/novo", icone: IconePlus, ativoEm: ["/lancamentos"] },
  { rotulo: "Conquistas", href: "/conquistas", icone: IconeAward, ativoEm: ["/conquistas"] },
  { rotulo: "Solicitações", href: "/solicitacoes", icone: IconeInbox, ativoEm: ["/solicitacoes"], contador: true },
  { rotulo: "Semestre letivo", href: "/semestres", icone: IconeCalendar, ativoEm: ["/semestres"] },
]

export const ABAS_MEMBRO = [
  { rotulo: "Início", href: "/", icone: IconeHome, ativoEm: ["/"] },
  { rotulo: "Extrato", href: "/extrato", icone: IconeActivity, ativoEm: ["/extrato"] },
  { rotulo: "Ranking", href: "/ranking", icone: IconeChart, ativoEm: ["/ranking", "/podio"] },
  { rotulo: "Perfil", href: "/perfil", icone: IconeUsers, ativoEm: ["/perfil", "/ajuda", "/minhas-conquistas"] },
]

export const ABAS_COORDENADOR = [
  { rotulo: "Início", href: "/", icone: IconeHome, ativoEm: ["/"] },
  { rotulo: "Lançar", href: "/lancamentos/novo", icone: IconePlus, ativoEm: ["/lancamentos"] },
  { rotulo: "Solicitações", href: "/solicitacoes", icone: IconeInbox, ativoEm: ["/solicitacoes"], contador: true },
  { rotulo: "Ranking", href: "/ranking", icone: IconeChart, ativoEm: ["/ranking", "/podio"] },
  {
    rotulo: "Mais",
    href: "/mais",
    icone: IconeSettings,
    ativoEm: ["/mais", "/membros", "/atividades", "/conquistas", "/semestres", "/perfil"],
  },
]

export function estaAtivo(item, caminho) {
  return item.ativoEm.some((prefixo) =>
    prefixo === "/" ? caminho === "/" : caminho === prefixo || caminho.startsWith(prefixo + "/"),
  )
}

export function rotuloPapel(papel) {
  return papel === "coordenador" ? "Coordenação" : "Membro PET"
}
