// Cores disponíveis para as medalhas. Devem ser iguais às do check
// `conquistas_cor_valida` no banco. As classes ficam escritas por extenso
// porque o Tailwind não reconhece classes montadas dinamicamente.
export const CORES_CONQUISTA = {
  bronze: { rotulo: "Bronze", fundo: "bg-[#B5791F]" },
  prata: { rotulo: "Prata", fundo: "bg-[#9CA3AF]" },
  ouro: { rotulo: "Ouro", fundo: "bg-[#E8A33D]" },
  azul: { rotulo: "Azul", fundo: "bg-[#3B82F6]" },
  verde: { rotulo: "Verde", fundo: "bg-[#22C55E]" },
  vermelho: { rotulo: "Vermelho", fundo: "bg-[#EF4444]" },
}

export const LISTA_CORES = Object.keys(CORES_CONQUISTA)