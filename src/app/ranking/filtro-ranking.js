"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { FOCO, HOVER } from "@/components/ui/estados-interacao"
import { IconeCheck, IconeChevronDown } from "@/components/icones"

const ESTILOS = {
  desktop: {
    caixa: "flex gap-1 rounded-[30px] bg-pet-branco p-[5px] shadow-card",
    opcao: "flex items-center gap-[6px] rounded-3xl px-[18px] py-[10px] text-[16px] whitespace-nowrap",
    ativa: "bg-pet-escuro font-bold text-pet-branco",
    inativa: "font-semibold text-pet-escuro/75",
  },
  mobile: {
    caixa: "flex gap-2 lg:hidden",
    opcao: "flex items-center rounded-[20px] px-[14px] py-2 text-[14px] whitespace-nowrap",
    ativa: "bg-pet-escuro font-bold text-pet-branco",
    inativa: "border border-pet-cinza-escuro bg-pet-branco font-semibold text-pet-escuro",
  },
}

const ROTULOS = {
  desktop: { mes: "Mês atual", semestre: "Semestre atual", anteriores: "Semestres anteriores" },
  mobile: { mes: "Mês atual", semestre: "Semestre", anteriores: "Anteriores" },
}

export default function FiltroRanking({ variante = "desktop", ativo, anteriores = [], anteriorAtual, temSemestreAtivo = true }) {
  const [aberto, setAberto] = useState(false)
  const caixa = useRef(null)
  const estilo = ESTILOS[variante]
  const rotulos = ROTULOS[variante]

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

  function classeDe(chave) {
    const marcada = ativo === chave
    return `${estilo.opcao} ${marcada ? estilo.ativa : `${estilo.inativa} ${HOVER}`} ${FOCO}`
  }

  return (
    <nav aria-label="Período do ranking" className={estilo.caixa}>
      <Link href="/ranking?periodo=mes" aria-current={ativo === "mes" ? "page" : undefined} className={classeDe("mes")}>
        {rotulos.mes}
      </Link>
      {temSemestreAtivo && (
        <Link href="/ranking" aria-current={ativo === "semestre" ? "page" : undefined} className={classeDe("semestre")}>
          {rotulos.semestre}
        </Link>
      )}

      {anteriores.length > 0 && (
        <div ref={caixa} className="relative">
          <button
            type="button"
            aria-expanded={aberto}
            aria-haspopup="true"
            onClick={() => setAberto(!aberto)}
            className={classeDe("anteriores")}
          >
            {rotulos.anteriores}
            {variante === "desktop" && <IconeChevronDown tamanho={18} />}
          </button>

          {aberto && (
            <div className="absolute top-full right-0 z-40 mt-2 flex w-[320px] max-w-[calc(100vw-32px)] flex-col gap-[2px] rounded-2xl bg-pet-branco p-2 text-pet-escuro shadow-[0_12px_32px_rgba(0,0,0,0.18)]">
              <p className="px-3 py-2 text-[12px] font-extrabold tracking-[0.12em] uppercase opacity-60">
                Semestres anteriores
              </p>
              {anteriores.map((opcao) => {
                const selecionada = opcao.valor === anteriorAtual
                return (
                  <Link
                    key={opcao.valor}
                    href={`/podio?semestre=${encodeURIComponent(opcao.valor)}`}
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
      )}
    </nav>
  )
}
