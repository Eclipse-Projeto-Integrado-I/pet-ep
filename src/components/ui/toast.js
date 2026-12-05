"use client"

import { useState } from "react"
import { IconeAlert, IconeCheck, IconeClose } from "@/components/icones"
import { FOCO } from "./estados-interacao"

// Toast do Figma (componente "Toast"): Sucesso ou Erro.
// Desktop: canto inferior direito. Mobile: acima da barra de abas.
// Fecha só pelo X (sem tempo automático). Sem "Desfazer" (handoff §6).
//
// Exemplo (erro que já vem na URL, ex.: ?erro=...):
//   {erro && <Toast tipo="erro" mensagem={erro} />}

export default function Toast({ tipo = "sucesso", mensagem }) {
  const [aberto, setAberto] = useState(true)

  if (!aberto || !mensagem) return null

  const erro = tipo === "erro"
  const Icone = erro ? IconeAlert : IconeCheck

  return (
    <div
      role={erro ? "alert" : "status"}
      className="fixed inset-x-4 bottom-[114px] z-50 flex min-h-[60px] items-center gap-3 rounded-[14px] bg-pet-escuro px-4 py-[14px] shadow-[0_10px_14px_rgba(0,0,0,0.25)] md:inset-x-auto md:right-8 md:bottom-8 md:w-[420px]"
    >
      <span
        className={`flex size-[30px] shrink-0 items-center justify-center rounded-full text-pet-branco ${
          erro ? "bg-pet-erro" : "bg-pet-sucesso"
        }`}
      >
        <Icone tamanho={18} />
      </span>

      <p className="flex-1 text-[15px] font-semibold text-pet-branco">{mensagem}</p>

      <button
        type="button"
        onClick={() => setAberto(false)}
        aria-label="Fechar aviso"
        className={`shrink-0 rounded text-pet-cinza-claro ${FOCO}`}
      >
        <IconeClose tamanho={18} />
      </button>
    </div>
  )
}
