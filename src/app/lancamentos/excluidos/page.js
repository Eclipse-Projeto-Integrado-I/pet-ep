import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { formatarDataHora } from "@/lib/formatar-data"
import { limparBusca } from "@/lib/limpar-busca"
import { montarFiltroBusca } from "@/lib/busca-lancamentos"
import { lerPagina, intervaloDaPagina, totalDePaginas, montarUrl } from "@/lib/paginacao"
import CascaApp from "@/components/navegacao/casca-app"
import Aviso from "@/components/ui/aviso"
import Avatar from "@/components/ui/avatar"
import Badge from "@/components/ui/badge"
import Botao from "@/components/ui/botao"
import EstadoVazio from "@/components/ui/estado-vazio"
import Paginacao from "@/components/ui/paginacao"
import { IconeClose, IconeSearch } from "@/components/icones"
import { corDosPontos, dataComAno, dataCurta, nomeParaExibir, pontosComSinal } from "@/components/formatos"
import BuscaLancamentos from "../busca-lancamentos"

const CAMINHO = "/lancamentos/excluidos"
export default async function LancamentosExcluidosPage({ searchParams }) {
  const sp = await searchParams
  const busca = limparBusca(sp?.busca)
  const paginaPedida = lerPagina(sp?.pagina)

  const supabase = await createClient()

  const { filtro, semResultados } = await montarFiltroBusca(supabase, busca)
  const aplicarFiltros = (query) => {
    let resultado = query.not("excluido_em", "is", null)
    if (filtro) resultado = resultado.or(filtro)
    return resultado
  }
  let total = 0
  let erroContagem = null

  if (!semResultados) {
    const { count, error } = await aplicarFiltros(
      supabase.from("lancamentos").select("id", { count: "exact", head: true }),
    )
    total = count ?? 0
    erroContagem = error
  }
  const totalPaginas = totalDePaginas(total)
  const pagina = Math.min(paginaPedida, totalPaginas)

  if (!erroContagem && pagina !== paginaPedida) {
    redirect(montarUrl(CAMINHO, { busca, pagina }))
  }
  let lancamentos = []
  let erroLista = null

  if (!semResultados && total > 0) {
    const { de, ate } = intervaloDaPagina(pagina)
    const { data, error } = await aplicarFiltros(
      supabase.from("lancamentos").select(
        `
        id,
        pontos,
        data_execucao,
        excluido_em,
        membro:perfis!membro_id ( nome, email ),
        atividade:atividades ( nome ),
        excluidor:perfis!excluido_por ( nome, email )
      `,
      ),
    )
      .order("excluido_em", { ascending: false })
      .order("id", { ascending: false })
      .range(de, ate)

    lancamentos = data ?? []
    erroLista = error
  }

  const error = erroContagem || erroLista

  const vazio = (
    <EstadoVazio
      icone={IconeSearch}
      titulo={busca ? "Nenhum lançamento encontrado" : "Nenhum lançamento excluído"}
      descricao={busca ? `Não há resultados para “${busca}”.` : null}
      acao={
        busca ? (
          <Botao variante="secundario" pequeno icone={<IconeClose tamanho={20} />} href={CAMINHO}>
            Limpar busca
          </Botao>
        ) : null
      }
    />
  )

  return (
    <CascaApp
      eyebrow="Registro de atividade"
      titulo="Lançamentos excluídos"
      descricao="Estes lançamentos não contam pontos. Ficam aqui apenas para consulta e auditoria."
      voltarMobile="/lancamentos"
      acoes={
        <Botao variante="secundario" href="/lancamentos">
          Voltar para o histórico
        </Botao>
      }
    >
      {error && <Aviso>Erro ao carregar os lançamentos excluídos: {error.message}</Aviso>}

      <BuscaLancamentos variante="mobile" caminho={CAMINHO} busca={busca} total={total} comTipo={false} />

      {lancamentos.length === 0 && !error ? (
        <div className="lg:hidden">{vazio}</div>
      ) : (
        <>
          <ul className="overflow-hidden rounded-2xl bg-pet-branco text-pet-escuro shadow-card lg:hidden">
            {lancamentos.map((lancamento) => (
              <li
                key={lancamento.id}
                className="flex flex-col gap-2 border-b border-pet-cinza-claro px-[14px] py-3 last:border-b-0"
              >
                <div className="flex items-center gap-3">
                  <Avatar nome={nomeParaExibir(lancamento.membro)} tamanho={40} />
                  <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
                    <p className="text-[15px] font-bold">{nomeParaExibir(lancamento.membro)}</p>
                    <p className="text-[12px] font-medium opacity-70">
                      {lancamento.atividade?.nome ?? "—"} · {dataCurta(lancamento.data_execucao)}
                    </p>
                  </div>
                  <p
                    className={`text-[16px] font-extrabold whitespace-nowrap line-through opacity-70 ${corDosPontos(lancamento.pontos)}`}
                  >
                    {pontosComSinal(lancamento.pontos)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge status="excluido" />
                  <span className="text-[12px] font-medium opacity-70">
                    por {nomeParaExibir(lancamento.excluidor) || "—"} · {formatarDataHora(lancamento.excluido_em)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
          <Paginacao
            className="lg:hidden"
            caminho={CAMINHO}
            parametros={{ busca }}
            pagina={pagina}
            totalPaginas={totalPaginas}
            total={total}
            rotuloItens="lançamentos"
          />
        </>
      )}

      <section className="hidden overflow-hidden rounded-[20px] bg-pet-branco text-pet-escuro shadow-card lg:block">
        <BuscaLancamentos caminho={CAMINHO} busca={busca} total={total} comTipo={false} />
        {lancamentos.length === 0 && !error ? (
          vazio
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-pet-destaque-1 text-left">
                  <tr>
                    <th className="min-w-[180px] py-5 pr-4 pl-8 text-table-head uppercase 3xl:min-w-[240px]">Membro</th>
                    <th className="py-5 pr-4 text-table-head uppercase">Atividade</th>
                    <th className="py-5 pr-4 text-table-head uppercase">Data</th>
                    <th className="py-5 pr-4 text-table-head uppercase min-w-[90px]">Pontos</th>
                    <th className="hidden py-5 pr-4 text-table-head uppercase 3xl:table-cell">Status</th>
                    <th className="py-5 pr-4 text-table-head uppercase">Excluído por</th>
                    <th className="py-5 pr-8 text-table-head uppercase">Excluído em</th>
                  </tr>
                </thead>
                <tbody>
                  {lancamentos.map((lancamento) => (
                    <tr
                      key={lancamento.id}
                      className="transition-colors duration-[120ms] hover:bg-pet-destaque-1/6 border-b-[1.5px] border-pet-cinza-claro"
                    >
                      <td className="py-3 pr-4 pl-8">
                        <div className="flex items-center gap-3">
                          <Avatar nome={nomeParaExibir(lancamento.membro)} tamanho={36} />
                          <span className="min-w-0 text-[18px] font-bold">{nomeParaExibir(lancamento.membro)}</span>
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-[18px] font-medium">{lancamento.atividade?.nome ?? "—"}</td>
                      <td className="py-3 pr-4 text-[18px] font-medium">{dataComAno(lancamento.data_execucao)}</td>
                      <td
                        className={`py-3 pr-4 text-[18px] font-extrabold whitespace-nowrap line-through opacity-70 ${corDosPontos(lancamento.pontos)}`}
                      >
                        {pontosComSinal(lancamento.pontos)}
                      </td>
                      <td className="hidden 3xl:table-cell py-3 pr-4">
                        <Badge status="excluido" />
                      </td>
                      <td className="py-3 pr-4 text-[18px] font-medium">
                        {nomeParaExibir(lancamento.excluidor) || "—"}
                      </td>
                      <td className="py-3 pr-8 text-[16px] font-medium">{formatarDataHora(lancamento.excluido_em)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Paginacao
              className="px-8 py-4"
              caminho={CAMINHO}
              parametros={{ busca }}
              pagina={pagina}
              totalPaginas={totalPaginas}
              total={total}
              rotuloItens="lançamentos"
            />
          </>
        )}
      </section>
    </CascaApp>
  )
}
