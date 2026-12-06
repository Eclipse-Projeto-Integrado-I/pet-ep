import { Suspense } from "react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { periodoDoMes } from "@/lib/periodos"
import CascaApp from "@/components/navegacao/casca-app"
import { hojeEmFortaleza } from "@/components/formatos"
import FiltroPeriodo from "./filtro-periodo"
import ConteudoExtrato from "./conteudo-extrato"
import ExtratoCarregando from "./extrato-carregando"

export default async function ExtratoPage({ searchParams }) {
  const sp = await searchParams

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const { data: perfil } = await supabase
    .from("perfis")
    .select("papel")
    .eq("id", user.id)
    .single()

  if (perfil?.papel !== "membro") {
    redirect("/")
  }

  const hoje = hojeEmFortaleza()
  const mes = periodoDoMes(hoje)
  const nomeMes = mes.nome.split(" de ")[0]

  const { data: semestresBusca } = await supabase
    .from("semestres")
    .select("id, nome, data_inicio, data_fim")
    .lte("data_inicio", hoje)
    .order("data_inicio", { ascending: false })

  const semestres = semestresBusca ?? []
  const semestreAtual = semestres.find((s) => s.data_fim >= hoje)
  const padrao = semestreAtual ?? semestres[0] ?? null

  let semestre = null
  let ehMes = false
  if (sp?.periodo === "mes") {
    ehMes = true
  } else {
    semestre = semestres.find((s) => String(s.id) === sp?.periodo) ?? padrao
    ehMes = !semestre
  }

  const periodo = ehMes
    ? { inicio: mes.inicio, fim: mes.fim, valor: "mes", noPeriodo: "mês" }
    : { inicio: semestre.data_inicio, fim: semestre.data_fim, valor: String(semestre.id), noPeriodo: "semestre" }

  const descricao = ehMes
    ? `Acompanhe seus lançamentos do mês de ${nomeMes}.`
    : `Acompanhe seus lançamentos do semestre ${semestre.nome}.`

  const opcoes = [
    { valor: "mes", rotulo: `Mês atual (${nomeMes})` },
    ...semestres.map((s) => ({
      valor: String(s.id),
      rotulo: s.data_fim >= hoje ? `Semestre corrente (${s.nome})` : `Semestre ${s.nome}`,
    })),
  ]

  return (
    <CascaApp
      eyebrow="Jornada individual"
      titulo="Meu extrato de pontos"
      tituloMobile="Meu extrato"
      descricao={descricao}
      acoes={<FiltroPeriodo opcoes={opcoes} valorAtual={periodo.valor} />}
    >
      <Suspense key={`${periodo.valor}-${sp?.pagina ?? ""}`} fallback={<ExtratoCarregando />}>
        <ConteudoExtrato userId={user.id} periodo={periodo} paginaPedida={sp?.pagina} />
      </Suspense>
    </CascaApp>
  )
}
