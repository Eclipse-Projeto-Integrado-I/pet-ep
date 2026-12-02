import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { formatarData } from "@/lib/formatar-data"
import { periodoDoMes } from "@/lib/periodos"
import AtualizarRanking from "./atualizar-ranking"
import SeletorPeriodo from "./seletor-periodo"

// Painel de Líderes: ranking dos membros ativos em um período.
// Períodos: mês atual, semestre corrente e semestres anteriores.
// Visível para qualquer usuário logado (membros e coordenadores).
export default async function RankingPage({ searchParams }) {
  // No Next 16, searchParams é uma Promise.
  const { periodo } = await searchParams

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  // "Hoje" no fuso de Fortaleza (AAAA-MM-DD).
  const hoje = new Date().toLocaleDateString("en-CA", {
    timeZone: "America/Fortaleza",
  })

  // Semestres que já começaram (os futuros não têm ranking), do mais recente
  // para o mais antigo. Uma consulta só serve para o seletor e o padrão.
  const { data: semestresBusca } = await supabase
    .from("semestres")
    .select("id, nome, data_inicio, data_fim")
    .lte("data_inicio", hoje)
    .order("data_inicio", { ascending: false })

  const semestres = semestresBusca ?? []
  const mes = periodoDoMes(hoje)

  // Padrão: semestre em andamento; se não houver, o último encerrado (o
  // primeiro da lista, que está em ordem decrescente).
  const semestreAtual = semestres.find((s) => s.data_fim >= hoje)
  const padrao = semestreAtual ?? semestres[0] ?? null

  // Resolve o que a URL pediu. Valor desconhecido cai no padrão; sem nenhum
  // semestre cadastrado, o padrão passa a ser o mês atual.
  let escolhido = null
  if (periodo === "mes") {
    escolhido = { tipo: "mes" }
  } else if (typeof periodo === "string") {
    const achado = semestres.find((s) => String(s.id) === periodo)
    if (achado) escolhido = { tipo: "semestre", semestre: achado }
  }
  if (!escolhido) {
    escolhido = padrao
      ? { tipo: "semestre", semestre: padrao }
      : { tipo: "mes" }
  }

  const ehMes = escolhido.tipo === "mes"
  const inicio = ehMes ? mes.inicio : escolhido.semestre.data_inicio
  const fim = ehMes ? mes.fim : escolhido.semestre.data_fim
  const titulo = ehMes ? `Mês de ${mes.nome}` : `Semestre ${escolhido.semestre.nome}`
  const encerrado = !ehMes && escolhido.semestre.data_fim < hoje
  const valorSelecionado = ehMes ? "mes" : String(escolhido.semestre.id)

  const opcoes = [
    { valor: "mes", rotulo: `Mês atual (${mes.nome})` },
    ...semestres.map((s) => ({
      valor: String(s.id),
      rotulo: `Semestre ${s.nome} (${
        s.data_fim >= hoje ? "corrente" : "encerrado"
      })`,
    })),
  ]

  // A função roda no banco com privilégios elevados e devolve só nome,
  // pontos e quantidade de lançamentos, já ordenados (RN03 incluída).
  const { data, error: erro } = await supabase.rpc("ranking_periodo", {
    p_inicio: inicio,
    p_fim: fim,
  })
  const ranking = data ?? []

  return (
    <div className="min-h-screen bg-white px-8 py-12">
      <div className="max-w-2xl mx-auto">
        <Link
          href="/"
          className="text-sm text-[#8892A6] hover:text-[#12192B] underline underline-offset-2"
        >
          ← Voltar para o início
        </Link>

        <div className="mt-4 mb-8">
          <p className="text-sm text-[#8892A6]">PET-EP Gamifica</p>
          <h1 className="mt-1 font-bold text-3xl text-[#12192B]">
            Painel de Líderes
          </h1>

          <div className="mt-4">
            <SeletorPeriodo opcoes={opcoes} valorAtual={valorSelecionado} />
          </div>

          <p className="mt-3 text-[#8892A6]">
            {titulo}, de {formatarData(inicio)} a {formatarData(fim)}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                encerrado
                  ? "bg-gray-100 text-gray-500"
                  : "bg-green-50 text-green-700"
              }`}
            >
              {encerrado ? "Semestre encerrado" : "Em andamento"}
            </span>
            <AtualizarRanking />
          </div>
        </div>

        {erro && (
          <p className="mb-6 text-sm text-red-600">
            Erro ao carregar o ranking: {erro.message}
          </p>
        )}

        {!erro && ranking.length === 0 && (
          <p className="text-[#8892A6] py-10">
            Nenhum membro ativo para exibir no ranking.
          </p>
        )}

        {ranking.length > 0 && (
          <ol className="border border-gray-200 rounded-xl overflow-hidden divide-y divide-gray-100">
            {ranking.map((item, indice) => (
              <li
                key={`${item.posicao}-${indice}`}
                className={`flex items-center gap-4 px-5 py-4 ${
                  item.eh_voce ? "bg-[#E8A33D]/10" : ""
                }`}
              >
                {/* Empates compartilham a posição (ex: dois "2º"). */}
                <span
                  className={`w-10 shrink-0 font-bold text-lg ${
                    item.posicao <= 3 ? "text-[#B5791F]" : "text-[#8892A6]"
                  }`}
                >
                  {item.posicao}º
                </span>

                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-[#12192B]">
                    {item.nome}
                    {item.eh_voce && (
                      <span className="ml-2 text-xs font-medium text-[#B5791F]">
                        você
                      </span>
                    )}
                  </p>
                  <p className="text-sm text-[#8892A6]">
                    {item.total_lancamentos}{" "}
                    {item.total_lancamentos === 1 ? "lançamento" : "lançamentos"}
                  </p>
                </div>

                <span className="shrink-0 rounded-full bg-[#E8A33D]/15 text-[#B5791F] text-sm font-medium px-3 py-1">
                  {item.pontos} pts
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  )
}