"use client"

import { useRouter } from "next/navigation"

// Menu de seleção que troca um parâmetro da URL. Usado no ranking
// (?periodo=) e no pódio (?semestre=). Como o filtro fica na URL, ele
// continua valendo quando uma atualização refaz a renderização do servidor.
export default function SeletorPeriodo({
  opcoes,
  valorAtual,
  caminho = "/ranking",
  parametro = "periodo",
  rotulo = "Período",
}) {
  const router = useRouter()

  return (
    <label className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
      <span className="text-sm font-medium text-[#12192B]">{rotulo}</span>
      <select
        value={valorAtual}
        onChange={(evento) =>
          router.push(
            `${caminho}?${parametro}=${encodeURIComponent(evento.target.value)}`
          )
        }
        className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-[#12192B] focus:outline-none focus:ring-2 focus:ring-[#E8A33D]"
      >
        {opcoes.map((opcao) => (
          <option key={opcao.valor} value={opcao.valor}>
            {opcao.rotulo}
          </option>
        ))}
      </select>
    </label>
  )
}