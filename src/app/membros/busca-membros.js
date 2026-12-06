"use client"

import { useRef } from "react"
import Link from "next/link"
import { FOCO, FOCO_CAMPO, HOVER } from "@/components/ui/estados-interacao"
import { IconeChevronDown, IconeSearch } from "@/components/icones"

const FILTROS = [
  { valor: "", rotulo: "Todos" },
  { valor: "ativo", rotulo: "Ativos" },
  { valor: "inativo", rotulo: "Inativos" },
]

function montarHref(busca, status) {
  const params = new URLSearchParams()
  if (busca) params.set("busca", busca)
  if (status) params.set("status", status)
  const texto = params.toString()
  return texto ? `/membros?${texto}` : "/membros"
}

export default function BuscaMembros({ variante = "desktop", busca, status, total }) {
  const formulario = useRef(null)

  if (variante === "mobile") {
    return (
      <div className="flex flex-col gap-[14px] md:hidden">
        <form action="/membros" className={`flex items-center gap-[10px] rounded-xl border-[1.5px] border-pet-cinza-escuro bg-pet-branco px-[14px] py-3 ${FOCO_CAMPO}`}>
          {status && <input type="hidden" name="status" value={status} />}
          <IconeSearch tamanho={20} />
          <input
            type="search"
            name="busca"
            defaultValue={busca}
            placeholder="Buscar por nome ou e-mail…"
            aria-label="Buscar por nome ou e-mail"
            className="min-w-0 flex-1 bg-transparent text-[15px] font-medium text-pet-escuro outline-none placeholder:text-pet-escuro/55"
          />
        </form>

        <nav aria-label="Filtrar por status" className="flex gap-2">
          {FILTROS.map((filtro) => {
            const marcado = (status ?? "") === filtro.valor
            return (
              <Link
                key={filtro.rotulo}
                href={montarHref(busca, filtro.valor)}
                aria-current={marcado ? "page" : undefined}
                className={`rounded-[20px] px-[14px] py-2 text-[14px] whitespace-nowrap ${
                  marcado
                    ? "bg-pet-escuro font-bold text-pet-branco"
                    : `border border-pet-cinza-escuro bg-pet-branco font-semibold text-pet-escuro ${HOVER}`
                } ${FOCO}`}
              >
                {filtro.rotulo}
              </Link>
            )
          })}
        </nav>
      </div>
    )
  }

  return (
    <form ref={formulario} action="/membros" className="flex items-center gap-4 px-8 py-5 text-pet-escuro">
      <label className={`flex h-[52px] w-full max-w-[520px] items-center gap-3 rounded-xl border-[1.5px] border-pet-cinza-escuro bg-pet-branco px-[18px] ${FOCO_CAMPO}`}>
        <IconeSearch tamanho={22} />
        <input
          type="search"
          name="busca"
          defaultValue={busca}
          placeholder="Buscar por nome ou e-mail…"
          aria-label="Buscar por nome ou e-mail"
          className="min-w-0 flex-1 bg-transparent text-[17px] font-medium outline-none placeholder:text-pet-escuro/55"
        />
      </label>

      <label className={`relative flex h-[52px] w-[240px] shrink-0 items-center rounded-xl border-[1.5px] border-pet-cinza-escuro bg-pet-branco ${FOCO_CAMPO}`}>
        <span className="sr-only">Filtrar por status</span>
        <select
          name="status"
          defaultValue={status ?? ""}
          onChange={() => formulario.current?.requestSubmit()}
          className="h-full w-full appearance-none bg-transparent pr-12 pl-[18px] text-[17px] font-semibold outline-none"
        >
          <option value="">Todos os status</option>
          <option value="ativo">Ativos</option>
          <option value="inativo">Inativos</option>
        </select>
        <IconeChevronDown tamanho={20} className="pointer-events-none absolute right-[18px]" />
      </label>

      <p className="ml-auto text-[16px] font-semibold whitespace-nowrap opacity-65">
        {total} {total === 1 ? "membro encontrado" : "membros encontrados"}
      </p>
    </form>
  )
}
