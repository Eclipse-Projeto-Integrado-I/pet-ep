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
} from "@/components/icones"

// Itens de navegação do Figma (Sidebar 151:256 e Barra de abas 162:3003).
//
// href   → para onde o item leva
// ativoEm → caminhos que deixam o item marcado como ativo
//           ("/" só vale para a página inicial exata)
//
// Escondidos até haver back-end (handoff §0.13): "Solicitações" e o sino.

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
  { rotulo: "Semestre letivo", href: "/semestres", icone: IconeCalendar, ativoEm: ["/semestres"] },
]

export const ABAS_MEMBRO = [
  { rotulo: "Início", href: "/", icone: IconeHome, ativoEm: ["/", "/minhas-conquistas"] },
  { rotulo: "Extrato", href: "/extrato", icone: IconeActivity, ativoEm: ["/extrato"] },
  { rotulo: "Ranking", href: "/ranking", icone: IconeChart, ativoEm: ["/ranking", "/podio"] },
  { rotulo: "Perfil", href: "/perfil", icone: IconeUsers, ativoEm: ["/perfil", "/ajuda"] },
]

export const ABAS_COORDENADOR = [
  { rotulo: "Início", href: "/", icone: IconeHome, ativoEm: ["/"] },
  { rotulo: "Lançar", href: "/lancamentos/novo", icone: IconePlus, ativoEm: ["/lancamentos"] },
  { rotulo: "Ranking", href: "/ranking", icone: IconeChart, ativoEm: ["/ranking", "/podio"] },
  {
    rotulo: "Mais",
    href: "/mais",
    icone: IconeSettings,
    ativoEm: ["/mais", "/membros", "/atividades", "/conquistas", "/semestres", "/perfil"],
  },
]

// Diz se um item deve aparecer como ativo para o caminho atual.
export function estaAtivo(item, caminho) {
  return item.ativoEm.some((prefixo) =>
    prefixo === "/" ? caminho === "/" : caminho === prefixo || caminho.startsWith(prefixo + "/")
  )
}

// Texto do cargo exibido abaixo do nome (handoff §0.12).
export function rotuloPapel(papel) {
  return papel === "coordenador" ? "Coordenação" : "Membro PET"
}
