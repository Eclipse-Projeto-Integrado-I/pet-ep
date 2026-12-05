"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { MENU_COORDENADOR, MENU_MEMBRO, estaAtivo } from "./itens-menu"
import { FOCO } from "@/components/ui/estados-interacao"

// Lista de itens da sidebar (componente "Item de navegação" 151:60).
// É Client Component só para saber a URL atual e marcar o item ativo.
export default function MenuSidebar({ papel }) {
  const caminho = usePathname()
  const itens = papel === "coordenador" ? MENU_COORDENADOR : MENU_MEMBRO

  return (
    <nav aria-label="Menu principal" className="flex w-full flex-col gap-[6px]">
      {itens.map((item) => {
        const ativo = estaAtivo(item, caminho)
        const Icone = item.icone

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={ativo ? "page" : undefined}
            className={`flex w-full items-center gap-4 rounded-[14px] px-5 py-[14px] text-[20px] ${FOCO} ${
              ativo
                ? "bg-pet-destaque-1 font-bold text-pet-escuro"
                : "font-semibold text-pet-branco/85"
            }`}
          >
            <Icone />
            <span className="flex-1">{item.rotulo}</span>
          </Link>
        )
      })}
    </nav>
  )
}
