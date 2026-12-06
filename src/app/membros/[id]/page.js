import { Suspense } from "react"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import CascaApp from "@/components/navegacao/casca-app"
import Botao from "@/components/ui/botao"
import { nomeParaExibir } from "@/components/formatos"
import FiltroPeriodo from "@/app/extrato/filtro-periodo"
import ConteudoExtrato from "@/app/extrato/conteudo-extrato"
import ExtratoCarregando from "@/app/extrato/extrato-carregando"
import { resolverPeriodoExtrato } from "@/app/extrato/periodo-extrato"

export default async function ExtratoDoMembroPage({ params, searchParams }) {
  const { id } = await params
  const sp = await searchParams

  const supabase = await createClient()

  const { data: membro } = await supabase
    .from("perfis")
    .select("id, nome, email, papel")
    .eq("id", id)
    .single()

  if (!membro || membro.papel !== "membro") {
    notFound()
  }

  const nome = nomeParaExibir(membro)
  const caminho = `/membros/${membro.id}`
  const { periodo, ehMes, nomeMes, semestre, opcoes } = await resolverPeriodoExtrato(supabase, sp?.periodo)
  const rotuloPeriodo = ehMes ? `Mês de ${nomeMes}` : `Semestre ${semestre.nome}`

  return (
    <CascaApp
      eyebrow={`Membros › ${nome}`}
      titulo={`Extrato de ${nome}`}
      descricao={`${rotuloPeriodo} · correções em Lançar pontos › Histórico.`}
      voltarMobile="/membros"
      acoes={
        <>
          <Botao variante="secundario" href="/membros">
            Voltar para Membros
          </Botao>
          <FiltroPeriodo opcoes={opcoes} valorAtual={periodo.valor} caminho={caminho} />
        </>
      }
    >
      <Suspense key={`${periodo.valor}-${sp?.pagina ?? ""}`} fallback={<ExtratoCarregando />}>
        <ConteudoExtrato
          userId={membro.id}
          periodo={periodo}
          paginaPedida={sp?.pagina}
          caminho={caminho}
          nomeMembro={membro.nome}
          abaReservada={false}
        />
      </Suspense>
    </CascaApp>
  )
}
