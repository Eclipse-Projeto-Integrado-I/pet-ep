import { Suspense } from "react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import CascaApp from "@/components/navegacao/casca-app"
import FiltroPeriodo from "./filtro-periodo"
import Aviso from "@/components/ui/aviso"
import ConteudoExtrato from "./conteudo-extrato"
import ExtratoCarregando from "./extrato-carregando"
import { resolverPeriodoExtrato } from "./periodo-extrato"

export default async function ExtratoPage({ searchParams }) {
  const sp = await searchParams

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const { data: perfil } = await supabase.from("perfis").select("papel").eq("id", user.id).single()

  if (perfil?.papel !== "membro") {
    redirect("/")
  }

  const { periodo, ehMes, nomeMes, semestre, opcoes } = await resolverPeriodoExtrato(supabase, sp?.periodo)

  const descricao = ehMes
    ? `Acompanhe seus lançamentos do mês de ${nomeMes}.`
    : `Acompanhe seus lançamentos do semestre ${semestre.nome} e solicite revisão em até 7 dias.`

  return (
    <CascaApp
      eyebrow="Jornada individual"
      titulo="Meu extrato de pontos"
      tituloMobile="Meu extrato"
      descricao={descricao}
      acoes={<FiltroPeriodo opcoes={opcoes} valorAtual={periodo.valor} />}
    >
      {sp?.erro && <Aviso>{sp.erro}</Aviso>}
      <Suspense key={`${periodo.valor}-${sp?.pagina ?? ""}`} fallback={<ExtratoCarregando />}>
        <ConteudoExtrato userId={user.id} periodo={periodo} paginaPedida={sp?.pagina} />
      </Suspense>
    </CascaApp>
  )
}
