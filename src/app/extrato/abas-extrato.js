import Link from "next/link"
import { FOCO } from "@/components/ui/estados-interacao"

function montarLink(caminho, parametros) {
  const busca = new URLSearchParams(Object.entries(parametros ?? {}).filter(([, valor]) => valor))
  const texto = busca.toString()
  return texto ? `${caminho}?${texto}` : caminho
}

export default function AbasExtrato({ ativa, lancamentos, solicitacoes, parametros, variante = "desktop" }) {
  const abas = [
    { chave: "lancamentos", rotulo: "Lançamentos", total: lancamentos, href: montarLink("/extrato", parametros) },
  ]

  if (solicitacoes !== null && solicitacoes !== undefined) {
    abas.push({
      chave: "solicitacoes",
      rotulo: variante === "mobile" ? "Solicitações" : "Minhas solicitações",
      total: solicitacoes,
      href: montarLink("/extrato/solicitacoes", parametros),
    })
  }

  if (variante === "mobile") {
    return (
      <nav
        aria-label="Abas do extrato"
        className="flex gap-1 rounded-[14px] bg-pet-branco p-1 text-pet-escuro lg:hidden"
      >
        {abas.map((aba) => {
          const atual = aba.chave === ativa
          return (
            <Link
              key={aba.chave}
              href={aba.href}
              aria-current={atual ? "page" : undefined}
              className={`flex flex-1 items-center justify-center rounded-[10px] p-[10px] text-[14px] ${FOCO} ${
                atual ? "bg-pet-destaque-1 font-extrabold" : "font-semibold opacity-75"
              }`}
            >
              {aba.rotulo} ({aba.total})
            </Link>
          )
        })}
      </nav>
    )
  }

  return (
    <>
      <nav aria-label="Abas do extrato" className="flex gap-6 px-8 pt-5">
        {abas.map((aba) => {
          const atual = aba.chave === ativa
          return (
            <Link
              key={aba.chave}
              href={aba.href}
              aria-current={atual ? "page" : undefined}
              className={`flex flex-col gap-[10px] rounded px-2 pt-1 ${FOCO}`}
            >
              <span className={`text-[19px] ${atual ? "font-extrabold" : "font-semibold opacity-70"}`}>
                {aba.rotulo} ({aba.total})
              </span>
              <span className={`h-1 w-full rounded-[2px] ${atual ? "bg-pet-destaque-1" : "bg-transparent"}`} />
            </Link>
          )
        })}
      </nav>
      <div className="h-[1.5px] w-full bg-pet-cinza-claro" />
    </>
  )
}
