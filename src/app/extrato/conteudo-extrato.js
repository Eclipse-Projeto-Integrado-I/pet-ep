import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { lerPagina, intervaloDaPagina, totalDePaginas } from "@/lib/paginacao"
import CardIndicador from "@/components/ui/card-indicador"
import EstadoVazio from "@/components/ui/estado-vazio"
import Aviso from "@/components/ui/aviso"
import Paginacao from "@/components/ui/paginacao"
import { IconeActivity, IconeAlert, IconePlus, IconeSparkles } from "@/components/icones"
import Badge from "@/components/ui/badge"
import { corDosPontos, dataComAno, dataCurta, hojeEmFortaleza, pontosComSinal } from "@/components/formatos"
import AbasExtrato from "./abas-extrato"
import SolicitarRevisao from "./solicitar-revisao"
import { categoriaDoLancamento, prazoDeRevisao, textoRestante } from "./revisao"

function plural(quantidade, singular, varios) {
  return `${quantidade} ${quantidade === 1 ? singular : varios}`
}

function pontosSemSinal(pontos) {
  return pontos < 0 ? pontosComSinal(pontos) : `${pontos} pts`
}

export default async function ConteudoExtrato({
  userId,
  periodo,
  paginaPedida,
  caminho = "/extrato",
  visaoMembro = true,
}) {
  const supabase = await createClient()
  const { inicio, fim, valor, noPeriodo } = periodo

  const [resumo, ranking, solicitacoes] = await Promise.all([
    supabase
      .from("lancamentos")
      .select("pontos")
      .eq("membro_id", userId)
      .is("excluido_em", null)
      .gte("data_execucao", inicio)
      .lte("data_execucao", fim),
    supabase.rpc("ranking_periodo", { p_inicio: inicio, p_fim: fim }),
    supabase.from("solicitacoes_ajuste").select("lancamento_id, status").eq("membro_id", userId),
  ])

  const pedidos = solicitacoes.data ?? []
  const emAnalise = new Set(pedidos.filter((s) => s.status === "pendente").map((s) => s.lancamento_id))
  const hoje = hojeEmFortaleza()

  const todos = resumo.data ?? []
  const total = todos.length
  const positivos = todos.filter((l) => l.pontos > 0)
  const negativos = todos.filter((l) => l.pontos < 0)
  const creditos = positivos.reduce((soma, l) => soma + l.pontos, 0)
  const debitos = negativos.reduce((soma, l) => soma + l.pontos, 0)
  const saldo = creditos + debitos
  const eu = (ranking.data ?? []).find((item) => item.membro_id === userId)

  const totalPaginas = totalDePaginas(total)
  const pagina = Math.min(lerPagina(paginaPedida), totalPaginas)

  if (!resumo.error && pagina !== lerPagina(paginaPedida)) {
    const params = new URLSearchParams({ periodo: valor })
    if (pagina > 1) params.set("pagina", String(pagina))
    redirect(`${caminho}?${params.toString()}`)
  }

  let lancamentos = []
  let erroLista = null

  if (total > 0) {
    const { de, ate } = intervaloDaPagina(pagina)

    const { data, error } = await supabase
      .from("lancamentos")
      .select("id, pontos, data_execucao, created_at, atividade:atividades ( nome, categoria )")
      .eq("membro_id", userId)
      .is("excluido_em", null)
      .gte("data_execucao", inicio)
      .lte("data_execucao", fim)
      .order("data_execucao", { ascending: false })
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(de, ate)

    lancamentos = [...(data ?? [])]
      .sort(
        (a, b) =>
          String(b.data_execucao).localeCompare(String(a.data_execucao)) ||
          String(b.created_at ?? "").localeCompare(String(a.created_at ?? "")),
      )
      .map((l) => ({ ...l, prazo: prazoDeRevisao(l.created_at, hoje), emAnalise: emAnalise.has(l.id) }))
    erroLista = error
  }

  const erro = resumo.error || erroLista

  return (
    <>
      {erro && <Aviso>Erro ao carregar o extrato: {erro.message}</Aviso>}

      <section className="flex rounded-2xl bg-pet-branco p-[14px] text-pet-escuro shadow-card lg:hidden">
        <div className="flex flex-1 flex-col items-center gap-[2px] border-r border-pet-cinza-claro">
          <p className="text-[12px] font-semibold opacity-70">Créditos</p>
          <p className="text-[18px] font-extrabold text-pet-sucesso">{pontosComSinal(creditos)}</p>
        </div>
        <div className="flex flex-1 flex-col items-center gap-[2px] border-r border-pet-cinza-claro">
          <p className="text-[12px] font-semibold opacity-70">Débitos</p>
          <p className="text-[18px] font-extrabold text-pet-erro">{pontosComSinal(debitos)}</p>
        </div>
        <div className="flex flex-1 flex-col items-center gap-[2px]">
          <p className="text-[12px] font-semibold opacity-70">Saldo</p>
          <p className="text-[18px] font-extrabold">{pontosSemSinal(saldo)}</p>
        </div>
      </section>

      <div className="hidden grid-cols-3 gap-5 3xl:gap-[29px] lg:grid">
        <CardIndicador
          rotulo={`Saldo do ${noPeriodo}`}
          valor={pontosSemSinal(saldo)}
          nota={eu ? `${eu.posicao}º lugar no ranking` : null}
          icone={IconeSparkles}
        />
        <CardIndicador
          rotulo="Créditos"
          valor={pontosComSinal(creditos)}
          nota={plural(positivos.length, "lançamento positivo", "lançamentos positivos")}
          icone={IconePlus}
        />
        <CardIndicador
          rotulo="Débitos"
          valor={pontosComSinal(debitos)}
          nota={`${plural(negativos.length, "penalidade", "penalidades")} no ${noPeriodo}`}
          icone={IconeAlert}
        />
      </div>

      <AbasExtrato
        variante="mobile"
        ativa="lancamentos"
        lancamentos={total}
        solicitacoes={visaoMembro ? pedidos.length : null}
        parametros={{ periodo: valor }}
      />

      {total === 0 && !erro && (
        <div className="lg:hidden">
          <EstadoVazio icone={IconeActivity} titulo="Nenhum lançamento neste período" />
        </div>
      )}

      {lancamentos.length > 0 && (
        <ul className="flex flex-col gap-4 lg:hidden">
          {lancamentos.map((l) => (
            <li
              key={l.id}
              className="flex items-start gap-[10px] rounded-2xl bg-pet-branco p-[14px] text-pet-escuro shadow-card"
            >
              <div className="flex min-w-0 flex-1 flex-col gap-3">
                <div className="flex items-start gap-[10px]">
                  <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
                    <p className="text-[16px] font-bold">{l.atividade?.nome ?? "—"}</p>
                    <p className="text-[13px] font-medium opacity-70">
                      {dataComAno(l.data_execucao)} · {categoriaDoLancamento(l)}
                    </p>
                  </div>
                  <p className={`text-[16px] font-extrabold whitespace-nowrap ${corDosPontos(l.pontos)}`}>
                    {pontosComSinal(l.pontos)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge status={l.emAnalise ? "pendente" : "confirmado"}>
                    {l.emAnalise ? "Em análise" : "Confirmado"}
                  </Badge>
                  <p className="min-w-0 flex-1 text-[13px] font-medium opacity-70">
                    {l.emAnalise
                      ? ""
                      : l.prazo.aberto
                        ? l.prazo.restantes === 0
                          ? "Último dia p/ revisar"
                          : `${l.prazo.restantes} ${l.prazo.restantes === 1 ? "dia" : "dias"} p/ revisar`
                        : "Prazo encerrado"}
                  </p>
                  {visaoMembro && l.prazo.aberto && !l.emAnalise && (
                    <SolicitarRevisao lancamento={l} prazo={l.prazo} variante="mobile" />
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Paginacao
        className="lg:hidden"
        caminho={caminho}
        parametros={{ periodo: valor }}
        pagina={pagina}
        totalPaginas={totalPaginas}
        total={total}
        rotuloItens="lançamentos"
      />

      <section className="hidden overflow-hidden rounded-[20px] bg-pet-branco text-pet-escuro shadow-card lg:block">
        <AbasExtrato
          ativa="lancamentos"
          lancamentos={total}
          solicitacoes={visaoMembro ? pedidos.length : null}
          parametros={{ periodo: valor }}
        />

        {total === 0 && !erro ? (
          <EstadoVazio icone={IconeActivity} titulo="Nenhum lançamento neste período" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-pet-destaque-1 text-left">
                <tr>
                  <th className="py-5 pr-4 pl-8 text-table-head uppercase">Data</th>
                  <th className="min-w-[180px] py-5 pr-4 text-table-head uppercase 3xl:min-w-[240px]">Atividade</th>
                  <th className="hidden py-5 pr-4 text-table-head uppercase 3xl:table-cell">Categoria</th>
                  <th className="py-5 pr-4 text-table-head uppercase min-w-[90px]">Pontos</th>
                  <th className="py-5 pr-4 text-table-head uppercase">Prazo de revisão</th>
                  <th className="py-5 pr-4 text-table-head uppercase">Status</th>
                  {visaoMembro && <th className="py-5 pr-8 text-table-head uppercase">Ação</th>}
                </tr>
              </thead>
              <tbody>
                {lancamentos.map((l) => (
                  <tr
                    key={l.id}
                    className="transition-colors duration-[120ms] hover:bg-pet-destaque-1/6 border-b-[1.5px] border-pet-cinza-claro"
                  >
                    <td className="py-4 pr-4 pl-8 text-[18px] font-medium whitespace-nowrap">
                      {dataComAno(l.data_execucao)}
                    </td>
                    <td className="py-4 pr-4 text-[18px] font-bold">{l.atividade?.nome ?? "—"}</td>
                    <td className="hidden py-4 pr-4 text-[18px] font-medium 3xl:table-cell">
                      {categoriaDoLancamento(l)}
                    </td>
                    <td className={`py-4 pr-4 text-[18px] font-extrabold whitespace-nowrap ${corDosPontos(l.pontos)}`}>
                      {pontosComSinal(l.pontos)}
                    </td>
                    <td className="py-4 pr-4">
                      {l.emAnalise ? (
                        <span className="text-[15px] font-medium opacity-70">Em análise</span>
                      ) : l.prazo.aberto ? (
                        <span className="flex flex-col">
                          <span className="text-[17px] font-bold whitespace-nowrap">
                            {textoRestante(l.prazo.restantes)}
                          </span>
                          <span className="text-[14px] font-medium opacity-70">até {dataCurta(l.prazo.limite)}</span>
                        </span>
                      ) : (
                        <span className="text-[15px] font-medium opacity-70">Prazo encerrado</span>
                      )}
                    </td>
                    <td className="py-4 pr-4">
                      <Badge status={l.emAnalise ? "pendente" : "confirmado"}>
                        {l.emAnalise ? "Em análise" : "Confirmado"}
                      </Badge>
                    </td>
                    {visaoMembro && (
                      <td className="py-4 pr-8">
                        {l.prazo.aberto && !l.emAnalise ? (
                          <SolicitarRevisao lancamento={l} prazo={l.prazo} />
                        ) : (
                          <span className="opacity-70">—</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Paginacao
          className="px-8 py-4"
          caminho={caminho}
          parametros={{ periodo: valor }}
          pagina={pagina}
          totalPaginas={totalPaginas}
          total={total}
          rotuloItens="lançamentos"
        />
      </section>
    </>
  )
}
