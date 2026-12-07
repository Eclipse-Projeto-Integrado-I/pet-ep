"use client"

import { useRef } from "react"
import Link from "next/link"
import { FOCO, FOCO_CAMPO, HOVER } from "@/components/ui/estados-interacao"
import { IconeChevronDown, IconeSearch } from "@/components/icones"

const FILTROS = [
  { valor: "", rotulo: "Todos" },
  { valor: "credito", rotulo: "Créditos" },
  { valor: "penalidade", rotulo: "Penalidades" },
]

function montarHref(caminho, busca, tipo) {
  const params = new URLSearchParams()
  if (busca) params.set("busca", busca)
  if (tipo) params.set("tipo", tipo)
  const texto = params.toString()
  return texto ? `${caminho}?${texto}` : caminho
}

export default function BuscaLancamentos({ variante = "desktop", caminho, busca, tipo, total, comTipo = true }) {
  const formulario = useRef(null)

  if (variante === "mobile") {
    return (
      <div className="flex flex-col gap-[14px] lg:hidden">
        <form action={caminho} className={`flex items-center gap-[10px] rounded-xl border-[1.5px] border-pet-cinza-escuro bg-pet-branco px-[14px] py-3 ${FOCO_CAMPO}`}>
          {tipo && <input type="hidden" name="tipo" value={tipo} />}
          <IconeSearch tamanho={20} />
          <input
            type="search"
            name="busca"
            defaultValue={busca}
            placeholder="Buscar por membro ou atividade…"
            aria-label="Buscar por membro ou atividade"
            className="min-w-0 flex-1 bg-transparent text-[15px] font-medium text-pet-escuro outline-none placeholder:text-pet-escuro/70"
          />
        </form>

        {comTipo && (
          <nav aria-label="Filtrar por tipo" className="flex gap-2">
            {FILTROS.map((filtro) => {
              const marcado = (tipo ?? "") === filtro.valor
              return (
                <Link
                  key={filtro.rotulo}
                  href={montarHref(caminho, busca, filtro.valor)}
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
        )}
      </div>
    )
  }

  return (
    <form ref={formulario} action={caminho} className="flex items-center gap-4 px-8 py-5 text-pet-escuro">
      <label className={`flex h-[52px] w-full max-w-[520px] items-center gap-3 rounded-xl border-[1.5px] border-pet-cinza-escuro bg-pet-branco px-[18px] ${FOCO_CAMPO}`}>
        <IconeSearch tamanho={22} />
        <input
          type="search"
          name="busca"
          defaultValue={busca}
          placeholder="Buscar por membro ou atividade…"
          aria-label="Buscar por membro ou atividade"
          className="min-w-0 flex-1 bg-transparent text-[17px] font-medium outline-none placeholder:text-pet-escuro/70"
        />
      </label>

      {comTipo && (
        <label className={`relative flex h-[52px] w-[240px] shrink-0 items-center rounded-xl border-[1.5px] border-pet-cinza-escuro bg-pet-branco ${FOCO_CAMPO}`}>
          <span className="sr-only">Filtrar por tipo</span>
          <select
            name="tipo"
            defaultValue={tipo ?? ""}
            onChange={() => formulario.current?.requestSubmit()}
            className="h-full w-full appearance-none bg-transparent pr-12 pl-[18px] text-[17px] font-semibold outline-none"
          >
            <option value="">Todos os tipos</option>
            <option value="credito">Créditos</option>
            <option value="penalidade">Penalidades</option>
          </select>
          <IconeChevronDown tamanho={20} className="pointer-events-none absolute right-[18px]" />
        </label>
      )}

      <p className="ml-auto text-[16px] font-semibold whitespace-nowrap opacity-70">
        {total} {total === 1 ? "lançamento" : "lançamentos"}
      </p>
    </form>
  )
}
