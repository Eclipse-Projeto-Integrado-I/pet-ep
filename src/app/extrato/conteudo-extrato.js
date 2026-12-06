import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { lerPagina, intervaloDaPagina, totalDePaginas } from "@/lib/paginacao"
import CardIndicador from "@/components/ui/card-indicador"
import EstadoVazio from "@/components/ui/estado-vazio"
import Aviso from "@/components/ui/aviso"
import Paginacao from "@/components/ui/paginacao"
import { IconeActivity, IconeAlert, IconePlus, IconeSparkles } from "@/components/icones"
import { corDosPontos, dataComAno, pontosComSinal } from "@/components/formatos"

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
  nomeMembro,
  abaReservada = true,
}) {
  const supabase = await createClient()
  const { inicio, fim, valor, noPeriodo } = periodo

  const [resumo, ranking] = await Promise.all([
    supabase
      .from("lancamentos")
      .select("pontos")
      .eq("membro_id", userId)
      .is("excluido_em", null)
      .gte("data_execucao", inicio)
      .lte("data_execucao", fim),
    supabase.rpc("ranking_periodo", { p_inicio: inicio, p_fim: fim }),
  ])

  const todos = resumo.data ?? []
  const total = todos.length
  const positivos = todos.filter((l) => l.pontos > 0)
  const negativos = todos.filter((l) => l.pontos < 0)
  const creditos = positivos.reduce((soma, l) => soma + l.pontos, 0)
  const debitos = negativos.reduce((soma, l) => soma + l.pontos, 0)
  const saldo = creditos + debitos
  const eu = (ranking.data ?? []).find((item) => (nomeMembro ? item.nome === nomeMembro : item.eh_voce))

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
      .select("id, pontos, data_execucao, created_at, atividade:atividades ( nome )")
      .eq("membro_id", userId)
      .is("excluido_em", null)
      .gte("data_execucao", inicio)
      .lte("data_execucao", fim)
      .order("data_execucao", { ascending: false })
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(de, ate)

    lancamentos = [...(data ?? [])].sort(
      (a, b) =>
        String(b.data_execucao).localeCompare(String(a.data_execucao)) ||
        String(b.created_at ?? "").localeCompare(String(a.created_at ?? "")),
    )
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

      <div className="hidden grid-cols-3 gap-5 min-[1600px]:gap-[29px] lg:grid">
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

      <div className="flex gap-1 rounded-[14px] bg-pet-branco p-1 text-pet-escuro lg:hidden">
        <p className="flex flex-1 items-center justify-center rounded-[10px] bg-pet-destaque-1 p-[10px] text-[14px] font-extrabold">
          Lançamentos ({total})
        </p>
        {abaReservada && <div className="flex-1" />}
      </div>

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
              <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
                <p className="text-[16px] font-bold">{l.atividade?.nome ?? "—"}</p>
                <p className="text-[13px] font-medium opacity-65">{dataComAno(l.data_execucao)}</p>
              </div>
              <p className={`text-[16px] font-extrabold whitespace-nowrap ${corDosPontos(l.pontos)}`}>
                {pontosComSinal(l.pontos)}
              </p>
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
        <div className="flex gap-2 px-8 pt-5">
          <div className="flex flex-col gap-[10px] px-2 pt-1">
            <p className="text-[19px] font-extrabold">Lançamentos ({total})</p>
            <div className="h-1 w-full rounded-[2px] bg-pet-destaque-1" />
          </div>
        </div>
        <div className="h-[1.5px] w-full bg-pet-cinza-claro" />

        {total === 0 && !erro ? (
          <EstadoVazio icone={IconeActivity} titulo="Nenhum lançamento neste período" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-pet-destaque-1 text-left">
                <tr>
                  <th className="py-5 pr-4 pl-8 text-table-head uppercase">Data</th>
                  <th className="py-5 pr-4 text-table-head uppercase min-w-[240px]">Atividade</th>
                  <th className="py-5 pr-8 text-table-head uppercase min-w-[90px]">Pontos</th>
                </tr>
              </thead>
              <tbody>
                {lancamentos.map((l) => (
                  <tr key={l.id} className="border-b-[1.5px] border-pet-cinza-claro">
                    <td className="py-4 pr-4 pl-8 text-[18px] font-medium">{dataComAno(l.data_execucao)}</td>
                    <td className="py-4 pr-4 text-[18px] font-bold">{l.atividade?.nome ?? "—"}</td>
                    <td className={`py-4 pr-8 text-[18px] font-extrabold whitespace-nowrap ${corDosPontos(l.pontos)}`}>
                      {pontosComSinal(l.pontos)}
                    </td>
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
