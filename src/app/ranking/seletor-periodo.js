"use client"

import { useRouter } from "next/navigation"

// Menu de período. Ao escolher, troca o parâmetro ?periodo= da URL e o
// servidor renderiza o ranking do novo período. Como o filtro fica na URL,
// ele continua valendo quando a atualização em tempo real faz refresh.
export default function SeletorPeriodo({ opcoes, valorAtual }) {
  const router = useRouter()

  return (
    <label className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
      <span className="text-sm font-medium text-[#12192B]">Período</span>
      <select
        value={valorAtual}
        onChange={(evento) =>
          router.push(
            `/ranking?periodo=${encodeURIComponent(evento.target.value)}`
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