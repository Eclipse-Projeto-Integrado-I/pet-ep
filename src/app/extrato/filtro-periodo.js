"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import Botao from "@/components/ui/botao"
import { FOCO, HOVER } from "@/components/ui/estados-interacao"
import { IconeCalendar, IconeCheck } from "@/components/icones"

export default function FiltroPeriodo({ opcoes, valorAtual, caminho = "/extrato" }) {
  const [aberto, setAberto] = useState(false)
  const caixa = useRef(null)

  useEffect(() => {
    if (!aberto) return

    function cliqueFora(evento) {
      if (caixa.current && !caixa.current.contains(evento.target)) setAberto(false)
    }
    function tecla(evento) {
      if (evento.key === "Escape") setAberto(false)
    }

    document.addEventListener("mousedown", cliqueFora)
    document.addEventListener("keydown", tecla)
    return () => {
      document.removeEventListener("mousedown", cliqueFora)
      document.removeEventListener("keydown", tecla)
    }
  }, [aberto])

  return (
    <div ref={caixa} className="relative">
      <Botao
        variante="secundario"
        icone={IconeCalendar}
        aria-expanded={aberto}
        aria-haspopup="true"
        onClick={() => setAberto(!aberto)}
      >
        Filtrar período
      </Botao>

      {aberto && (
        <div className="absolute top-full right-0 z-40 mt-2 flex w-[320px] flex-col gap-[2px] rounded-2xl bg-pet-branco p-2 text-pet-escuro shadow-[0_12px_32px_rgba(0,0,0,0.18)]">
          <p className="px-3 py-2 text-[12px] font-extrabold tracking-[0.12em] uppercase opacity-60">
            Período
          </p>
          {opcoes.map((opcao) => {
            const selecionada = opcao.valor === valorAtual
            return (
              <Link
                key={opcao.valor}
                href={`${caminho}?periodo=${encodeURIComponent(opcao.valor)}`}
                aria-current={selecionada ? "true" : undefined}
                onClick={() => setAberto(false)}
                className={`flex items-center gap-[10px] rounded-[10px] p-3 text-[16px] ${
                  selecionada ? "bg-pet-destaque-1/15 font-bold" : `font-medium ${HOVER}`
                } ${FOCO}`}
              >
                <span className="flex-1">{opcao.rotulo}</span>
                {selecionada && <IconeCheck tamanho={18} />}
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
