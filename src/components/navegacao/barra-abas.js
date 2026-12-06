"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ABAS_COORDENADOR, ABAS_MEMBRO, estaAtivo } from "./itens-menu"
import { FOCO } from "@/components/ui/estados-interacao"

export default function BarraAbas({ papel, pendentes = 0 }) {
  const caminho = usePathname()
  const abas = papel === "coordenador" ? ABAS_COORDENADOR : ABAS_MEMBRO

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-40 flex justify-between border-t-[1.5px] border-pet-cinza-claro bg-pet-branco px-2 pt-[10px] pb-[26px] lg:hidden"
    >
      {abas.map((aba) => {
        const ativo = estaAtivo(aba, caminho)
        const Icone = aba.icone

        return (
          <Link
            key={aba.href}
            href={aba.href}
            aria-current={ativo ? "page" : undefined}
            className={`flex h-[60px] min-w-0 flex-1 flex-col items-center gap-1 rounded-2xl text-pet-escuro ${FOCO}`}
          >
            <span
              className={`relative flex h-8 w-14 items-center justify-center rounded-2xl ${
                ativo ? "bg-pet-destaque-1" : ""
              }`}
            >
              <Icone tamanho={22} />
              {aba.contador && pendentes > 0 && (
                <span className="absolute -top-1 right-2 flex size-[18px] items-center justify-center rounded-full bg-pet-destaque-2 text-[11px] font-extrabold">
                  {pendentes}
                </span>
              )}
            </span>
            <span className={`text-[12px] ${ativo ? "font-extrabold" : "font-semibold opacity-70"}`}>
              {aba.rotulo}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}
