import Link from "next/link"
import { ITENS_POR_PAGINA } from "@/lib/paginacao"
import { FOCO, HOVER } from "./estados-interacao"

function montarHref(caminho, parametros, pagina) {
  const busca = new URLSearchParams()
  for (const [chave, valor] of Object.entries(parametros)) {
    if (valor) busca.set(chave, valor)
  }
  if (pagina > 1) busca.set("pagina", String(pagina))
  const texto = busca.toString()
  return texto ? `${caminho}?${texto}` : caminho
}

const BOTAO = "inline-flex items-center justify-center rounded-full px-[14px] py-[7px] text-[14px] font-bold whitespace-nowrap text-pet-escuro md:px-[18px] md:py-[9px] md:text-[16px]"
const ATIVO = `border-2 border-pet-destaque-1 bg-pet-branco ${HOVER} ${FOCO}`
const INATIVO = "cursor-not-allowed bg-pet-cinza-claro"

function BotaoPagina({ href, ativo, children }) {
  if (!ativo) {
    return (
      <span aria-disabled="true" className={`${BOTAO} ${INATIVO}`}>
        {children}
      </span>
    )
  }

  return (
    <Link href={href} className={`${BOTAO} ${ATIVO}`}>
      {children}
    </Link>
  )
}

export default function Paginacao({
  caminho,
  parametros = {},
  pagina,
  totalPaginas,
  total,
  rotuloItens = "",
  className = "",
}) {
  if (total === 0) return null

  const inicio = (pagina - 1) * ITENS_POR_PAGINA + 1
  const fim = Math.min(pagina * ITENS_POR_PAGINA, total)
  const itens = rotuloItens ? ` ${rotuloItens}` : ""

  return (
    <nav
      aria-label="Paginação"
      className={`flex flex-wrap items-center gap-3 text-pet-escuro ${className}`}
    >
      <p className="min-w-0 flex-1 text-[13px] font-semibold opacity-70 md:text-[16px]">
        Mostrando {inicio}–{fim} de {total}
        {itens} · Página {pagina} de {totalPaginas}
      </p>
      <BotaoPagina href={montarHref(caminho, parametros, pagina - 1)} ativo={pagina > 1}>
        Anterior
      </BotaoPagina>
      <BotaoPagina href={montarHref(caminho, parametros, pagina + 1)} ativo={pagina < totalPaginas}>
        Próxima
      </BotaoPagina>
    </nav>
  )
}
