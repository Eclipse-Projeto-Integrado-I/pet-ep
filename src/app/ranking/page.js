import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { periodoDoMes } from "@/lib/periodos"
import CascaApp from "@/components/navegacao/casca-app"
import Podio from "@/components/podio"
import Avatar from "@/components/ui/avatar"
import Aviso from "@/components/ui/aviso"
import EstadoVazio from "@/components/ui/estado-vazio"
import { IconeChart } from "@/components/icones"
import { hojeEmFortaleza, numero, primeiroNome, semestreAtivo } from "@/components/formatos"
import AtualizarRanking from "./atualizar-ranking"
import { semestresEncerrados } from "../podio/encerrados"
import FiltroRanking from "./filtro-ranking"

export default async function RankingPage({ searchParams }) {
  const { periodo } = await searchParams

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const hoje = hojeEmFortaleza()

  const { data: semestresBusca } = await supabase
    .from("semestres")
    .select("id, nome, data_inicio, data_fim, encerrado_em, publicado_em")
    .lte("data_inicio", hoje)
    .order("data_inicio", { ascending: false })

  const semestres = semestresBusca ?? []
  const mes = periodoDoMes(hoje)
  const nomeMes = mes.nome.split(" de ")[0]

  const padrao = semestreAtivo(semestres, hoje)

  let escolhido = null
  if (periodo === "mes") {
    escolhido = { tipo: "mes" }
  } else if (typeof periodo === "string") {
    const achado = semestres.find((s) => String(s.id) === periodo)
    if (achado) escolhido = { tipo: "semestre", semestre: achado, pedido: true }
  }
  if (!escolhido) {
    escolhido = padrao ? { tipo: "semestre", semestre: padrao } : { tipo: "mes" }
  }

  const ehMes = escolhido.tipo === "mes"
  const inicio = ehMes ? mes.inicio : escolhido.semestre.data_inicio
  const fim = ehMes ? mes.fim : escolhido.semestre.data_fim

  let ativo = "semestre"
  if (ehMes) ativo = "mes"
  else if (escolhido.semestre !== padrao) ativo = "anteriores"

  const { data: perfil } = await supabase.from("perfis").select("papel").eq("id", user.id).single()
  const anteriores = semestresEncerrados(semestres, hoje, perfil?.papel === "coordenador").map((s) => ({
    valor: String(s.id),
    rotulo: `Semestre ${s.nome}`,
  }))

  const rotuloAoVivo = ehMes ? `mês de ${nomeMes}` : `semestre ${escolhido.semestre.nome}`
  const rotuloAoVivoMobile = ehMes ? nomeMes : escolhido.semestre.nome

  const { data, error: erro } = await supabase.rpc("ranking_periodo", {
    p_inicio: inicio,
    p_fim: fim,
  })
  const ranking = data ?? []

  const vencedores = ranking.filter((item) => item.posicao <= 3 && item.pontos > 0)
  const degraus = [1, 2, 3].map((posicao) => ({
    posicao,
    membros: vencedores
      .filter((item) => item.posicao === posicao)
      .map((item) => ({
        ...item,
        rotuloCurto: item.eh_voce ? "Você" : primeiroNome(item.nome),
        rotuloLongo: item.eh_voce ? "Você" : primeiroNome(item.nome),
      })),
  }))

  return (
    <CascaApp
      eyebrow="Gamificação em tempo real"
      titulo="Ranking do semestre"
      descricao="Atualizado automaticamente a cada novo lançamento de pontos."
      acoes={<FiltroRanking ativo={ativo} anteriores={anteriores} temSemestreAtivo={Boolean(padrao)} />}
    >
      <FiltroRanking variante="mobile" ativo={ativo} anteriores={anteriores} temSemestreAtivo={Boolean(padrao)} />

      {erro && <Aviso>Erro ao carregar o ranking: {erro.message}</Aviso>}

      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[600fr_794fr] lg:items-start lg:gap-5 3xl:gap-[29px]">
        <section className="flex flex-col gap-[10px] rounded-2xl bg-pet-branco p-4 shadow-card lg:gap-5 lg:rounded-[20px] lg:px-6 lg:pt-7 lg:pb-0">
          <AtualizarRanking rotulo={rotuloAoVivo} rotuloMobile={rotuloAoVivoMobile} />
          <Podio degraus={degraus} variante="ranking" />
        </section>

        <section className="overflow-hidden rounded-2xl bg-pet-branco text-pet-escuro shadow-card lg:self-stretch lg:rounded-[20px]">
          <header className="hidden flex-col gap-1 px-8 py-6 lg:flex">
            <p className="text-[14px] font-extrabold tracking-[0.12em] uppercase opacity-60">Classificação geral</p>
            <h2 className="text-[26px] font-bold">Todos os membros</h2>
          </header>

          {!erro && ranking.length === 0 ? (
            <EstadoVazio icone={IconeChart} titulo="Nenhum membro ativo para exibir no ranking." />
          ) : (
            <>
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full table-fixed">
                  <colgroup>
                    <col style={{ width: "56px" }} />
                    <col />
                    <col className="hidden xl:table-column" style={{ width: "130px" }} />
                    <col style={{ width: "100px" }} />
                  </colgroup>
                  <thead className="bg-pet-destaque-1 text-left">
                    <tr>
                      <th className="py-5 pl-4 whitespace-nowrap text-table-head">#</th>
                      <th className="py-5 pr-4 whitespace-nowrap text-table-head uppercase">Membro</th>
                      <th className="hidden py-5 pr-4 whitespace-nowrap text-table-head uppercase xl:table-cell">
                        Conquistas
                      </th>
                      <th className="py-5 pr-4 text-right whitespace-nowrap text-table-head uppercase">Pontos</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ranking.map((item, indice) => (
                      <tr
                        key={`${item.posicao}-${indice}`}
                        className={`border-b-[1.5px] border-pet-cinza-claro ${item.eh_voce ? "bg-pet-destaque-1/8" : ""}`}
                      >
                        <td className="py-4 pl-4 text-[18px] font-medium">{item.posicao}</td>
                        <td className="py-4 pr-4">
                          <div className="flex min-w-0 items-center gap-3">
                            <Avatar nome={item.nome} tamanho={40} />
                            <span className="min-w-0 truncate text-[18px] font-bold" title={item.nome}>
                              {item.eh_voce ? `Você (${item.nome})` : item.nome}
                            </span>
                          </div>
                        </td>
                        <td className="hidden py-4 pr-4 text-[16px] font-medium whitespace-nowrap opacity-75 xl:table-cell">
                          {item.conquistas > 0
                            ? `${numero(item.conquistas)} ${Number(item.conquistas) === 1 ? "badge" : "badges"}`
                            : "—"}
                        </td>
                        <td className="py-4 pr-4 text-right text-[18px] font-bold whitespace-nowrap">
                          {numero(item.pontos)} pts
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <ol className="lg:hidden">
                {ranking.map((item, indice) => (
                  <li
                    key={`${item.posicao}-${indice}`}
                    className={`flex items-center gap-3 border-b border-pet-cinza-claro px-4 py-[10px] last:border-b-0 ${
                      item.eh_voce ? "bg-pet-destaque-1/14" : ""
                    }`}
                  >
                    <span className="text-[15px] font-extrabold">{item.posicao}</span>
                    <Avatar nome={item.nome} tamanho={34} />
                    <span className="min-w-0 flex-1 text-[15px] font-bold">{item.eh_voce ? "Você" : item.nome}</span>
                    <span className="text-[15px] font-extrabold whitespace-nowrap">{numero(item.pontos)} pts</span>
                  </li>
                ))}
              </ol>
            </>
          )}
        </section>
      </div>
    </CascaApp>
  )
}
