"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { MENU_COORDENADOR, MENU_MEMBRO, estaAtivo } from "./itens-menu"
import { FOCO, HOVER_ITEM } from "@/components/ui/estados-interacao"

export default function MenuSidebar({ papel, compacto = false, pendentes = 0 }) {
  const caminho = usePathname()
  const itens = papel === "coordenador" ? MENU_COORDENADOR : MENU_MEMBRO

  if (compacto) {
    return (
      <nav aria-label="Menu principal" className="flex flex-col gap-2">
        {itens.map((item) => {
          const ativo = estaAtivo(item, caminho)
          const Icone = item.icone

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.contador && pendentes > 0 ? `${item.rotulo} (${pendentes})` : item.rotulo}
              aria-current={ativo ? "page" : undefined}
              className={`group relative flex h-12 w-14 items-center justify-center rounded-xl ${FOCO} ${
                ativo ? "bg-pet-destaque-1 text-pet-escuro" : `text-pet-branco/85 ${HOVER_ITEM}`
              }`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-full z-50 ml-3 rounded-lg bg-pet-escuro px-3 py-[6px] text-[14px] font-semibold whitespace-nowrap text-pet-branco opacity-0 shadow-[0_6px_18px_rgba(0,0,0,0.3)] transition-opacity duration-[120ms] group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                {item.rotulo}
              </span>
              <span className="relative">
                <Icone />
                {item.contador && pendentes > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-1 -right-1 size-[10px] rounded-full bg-pet-destaque-2"
                  />
                )}
              </span>
            </Link>
          )
        })}
      </nav>
    )
  }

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
            className={`flex w-full items-center gap-4 rounded-[14px] px-5 py-[14px] text-[20px] [@media(max-height:860px)]:py-[10px] [@media(max-height:860px)]:text-[18px] ${FOCO} ${
              ativo ? "bg-pet-destaque-1 font-bold text-pet-escuro" : `font-semibold text-pet-branco/85 ${HOVER_ITEM}`
            }`}
          >
            <Icone />
            <span className="flex-1">{item.rotulo}</span>
            {item.contador && pendentes > 0 && (
              <span className="flex size-7 items-center justify-center rounded-full bg-pet-destaque-2 text-[14px] font-extrabold text-pet-escuro">
                {pendentes}
              </span>
            )}
          </Link>
        )
      })}
    </nav>
  )
}
