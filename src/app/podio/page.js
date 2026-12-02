import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { formatarData } from "@/lib/formatar-data"
import SeletorPeriodo from "../ranking/seletor-periodo"

// Estilos de cada degrau. Ficam em objetos com texto fixo para o Tailwind
// reconhecer as classes (ele não enxerga classes montadas dinamicamente).
const estilos = {
  1: {
    cartao: "bg-[#E8A33D]/15 border-[#E8A33D] sm:order-2 sm:py-10",
    posicao: "text-[#B5791F]",
  },
  2: {
    cartao: "bg-gray-100 border-gray-300 sm:order-1 sm:py-6",
    posicao: "text-gray-500",
  },
  3: {
    cartao: "bg-[#B5791F]/10 border-[#B5791F]/40 sm:order-3 sm:py-4",
    posicao: "text-[#B5791F]",
  },
}

// Pódio do Semestre: 1º, 2º e 3º lugares de um semestre já encerrado.
// Visível para qualquer usuário logado.
export default async function PodioPage({ searchParams }) {
  // No Next 16, searchParams é uma Promise.
  const { semestre: parametro } = await searchParams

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

  // Só semestres que já terminaram têm pódio. Do mais recente ao mais antigo.
  const { data: encerradosBusca } = await supabase
    .from("semestres")
    .select("id, nome, data_inicio, data_fim")
    .lt("data_fim", hoje)
    .order("data_fim", { ascending: false })

  const encerrados = encerradosBusca ?? []

  // Parâmetro inválido (ou de semestre não encerrado) cai no último encerrado.
  const escolhido =
    encerrados.find((s) => String(s.id) === parametro) ?? encerrados[0] ?? null

  let degraus = []
  let erro = null

  if (escolhido) {
    const { data, error } = await supabase.rpc("ranking_periodo", {
      p_inicio: escolhido.data_inicio,
      p_fim: escolhido.data_fim,
    })
    erro = error

    // Pódio = posições 1 a 3 do ranking, sem quem ficou com 0 ponto.
    // Empates dividem a posição: vários membros no mesmo degrau, e um
    // degrau pode ficar vazio (ex: dois 2º lugares, sem 3º).
    const vencedores = (data ?? []).filter(
      (item) => item.posicao <= 3 && item.pontos > 0
    )
    degraus = [1, 2, 3].map((posicao) => ({
      posicao,
      membros: vencedores.filter((item) => item.posicao === posicao),
    }))
  }

  const opcoes = encerrados.map((s) => ({
    valor: String(s.id),
    rotulo: `Semestre ${s.nome}`,
  }))

  const alguemPontuou = degraus.some((degrau) => degrau.membros.length > 0)

  return (
    <div className="min-h-screen bg-white px-8 py-12">
      <div className="max-w-3xl mx-auto">
        <Link
          href="/"
          className="text-sm text-[#8892A6] hover:text-[#12192B] underline underline-offset-2"
        >
          ← Voltar para o início
        </Link>

        <div className="mt-4 mb-8">
          <p className="text-sm text-[#8892A6]">PET-EP Gamifica</p>
          <h1 className="mt-1 font-bold text-3xl text-[#12192B]">
            Pódio do Semestre
          </h1>

          {escolhido && (
            <>
              <div className="mt-4">
                <SeletorPeriodo
                  opcoes={opcoes}
                  valorAtual={String(escolhido.id)}
                  caminho="/podio"
                  parametro="semestre"
                  rotulo="Semestre"
                />
              </div>
              <p className="mt-3 text-[#8892A6]">
                Semestre {escolhido.nome}, de{" "}
                {formatarData(escolhido.data_inicio)} a{" "}
                {formatarData(escolhido.data_fim)}
              </p>
            </>
          )}
        </div>

        {erro && (
          <p className="mb-6 text-sm text-red-600">
            Erro ao carregar o pódio: {erro.message}
          </p>
        )}

        {!escolhido && (
          <p className="text-[#8892A6] py-10">
            Ainda não há semestre encerrado. O pódio aparece quando o primeiro
            semestre terminar.
          </p>
        )}

        {escolhido && !erro && !alguemPontuou && (
          <p className="text-[#8892A6] py-10">
            Nenhum membro pontuou neste semestre.
          </p>
        )}

        {escolhido && !erro && alguemPontuou && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-end">
              {degraus.map((degrau) => (
                <div
                  key={degrau.posicao}
                  className={`rounded-xl border px-5 py-6 text-center ${
                    degrau.membros.length > 0
                      ? estilos[degrau.posicao].cartao
                      : `border-dashed border-gray-200 text-[#8892A6] ${
                          estilos[degrau.posicao].cartao.split(" ").filter(
                            (c) => c.startsWith("sm:")
                          ).join(" ")
                        }`
                  }`}
                >
                  <p
                    className={`font-bold text-4xl ${
                      degrau.membros.length > 0
                        ? estilos[degrau.posicao].posicao
                        : "text-gray-300"
                    }`}
                  >
                    {degrau.posicao}º
                  </p>

                  {degrau.membros.length === 0 && (
                    <p className="mt-3 text-sm">Sem {degrau.posicao}º lugar</p>
                  )}

                  <ul className="mt-3 flex flex-col gap-3">
                    {degrau.membros.map((membro, indice) => (
                      <li key={`${degrau.posicao}-${indice}`}>
                        <p className="font-medium text-[#12192B]">
                          {membro.nome}
                          {membro.eh_voce && (
                            <span className="ml-2 text-xs font-medium text-[#B5791F]">
                              você
                            </span>
                          )}
                        </p>
                        <p className="text-sm text-[#8892A6]">
                          {membro.pontos} pts · {membro.total_lancamentos}{" "}
                          {membro.total_lancamentos === 1
                            ? "lançamento"
                            : "lançamentos"}
                        </p>
                      </li>
                    ))}
                  </ul>

                  {degrau.membros.length > 1 && (
                    <p className="mt-3 text-xs text-[#8892A6]">Empate</p>
                  )}
                </div>
              ))}
            </div>

            <p className="mt-8 text-xs text-[#8892A6]">
              O pódio é calculado com os lançamentos válidos do semestre.
              Correções feitas depois podem alterá-lo.
            </p>
          </>
        )}
      </div>
    </div>
  )
}