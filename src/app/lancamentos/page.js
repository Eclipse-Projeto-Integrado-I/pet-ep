import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { limparBusca } from "@/lib/limpar-busca"
import { montarFiltroBusca } from "@/lib/busca-lancamentos"
import { lerPagina, intervaloDaPagina, totalDePaginas } from "@/lib/paginacao"
import CascaApp from "@/components/navegacao/casca-app"
import Aviso from "@/components/ui/aviso"
import Botao from "@/components/ui/botao"
import EstadoVazio from "@/components/ui/estado-vazio"
import Paginacao from "@/components/ui/paginacao"
import { FOCO, HOVER } from "@/components/ui/estados-interacao"
import { IconeClose, IconePlus, IconeSearch } from "@/components/icones"
import BuscaLancamentos from "./busca-lancamentos"
import TabelaLancamentos from "./tabela-lancamentos"
import { saldosDoSemestre } from "./saldos"

const CAMINHO = "/lancamentos"
const TIPOS = ["credito", "penalidade"]

export default async function LancamentosPage({ searchParams }) {
  const sp = await searchParams
  const erroAcao = sp?.erro
  const busca = limparBusca(sp?.busca)
  const tipo = TIPOS.includes(sp?.tipo) ? sp.tipo : ""
  const paginaPedida = lerPagina(sp?.pagina)

  const supabase = await createClient()

  const { filtro, semResultados } = await montarFiltroBusca(supabase, busca)

  const aplicarFiltros = (query) => {
    let resultado = query.is("excluido_em", null)
    if (filtro) resultado = resultado.or(filtro)
    if (tipo === "credito") resultado = resultado.gt("pontos", 0)
    if (tipo === "penalidade") resultado = resultado.lt("pontos", 0)
    return resultado
  }

  let total = 0
  let erroContagem = null

  if (!semResultados) {
    const { count, error } = await aplicarFiltros(
      supabase.from("lancamentos").select("id", { count: "exact", head: true })
    )
    total = count ?? 0
    erroContagem = error
  }

  const totalPaginas = totalDePaginas(total)
  const pagina = Math.min(paginaPedida, totalPaginas)

  if (!erroContagem && pagina !== paginaPedida) {
    const params = new URLSearchParams()
    if (busca) params.set("busca", busca)
    if (tipo) params.set("tipo", tipo)
    if (pagina > 1) params.set("pagina", String(pagina))
    const texto = params.toString()
    redirect(texto ? `${CAMINHO}?${texto}` : CAMINHO)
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
        membro_id,
        membro:perfis!membro_id ( nome, email ),
        atividade:atividades ( nome ),
        coordenador:perfis!lancado_por ( nome, email )
      `
      )
    )
      .order("data_execucao", { ascending: false })
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(de, ate)

    lancamentos = data ?? []
    erroLista = error
  }

  const saldo = await saldosDoSemestre(supabase, lancamentos)

  const error = erroContagem || erroLista
  const filtrado = Boolean(busca || tipo)

  const vazio = (
    <EstadoVazio
      icone={IconeSearch}
      titulo={filtrado ? "Nenhum lançamento encontrado" : "Nenhum lançamento registrado ainda"}
      descricao={busca ? `Não há resultados para “${busca}”. Confira a grafia ou busque pela atividade.` : null}
      acao={
        busca ? (
          <Botao variante="secundario" pequeno icone={<IconeClose tamanho={20} />} href={tipo ? `${CAMINHO}?tipo=${tipo}` : CAMINHO}>
            Limpar busca
          </Botao>
        ) : null
      }
    />
  )

  return (
    <CascaApp
      eyebrow="Registro de atividade"
      titulo="Histórico de lançamentos"
      descricao="Corrija ou exclua lançamentos. Os excluídos ficam guardados para consulta."
      voltarMobile="/lancamentos/novo"
      acoes={
        <>
          <Botao variante="secundario" href="/lancamentos/excluidos">
            Ver excluídos
          </Botao>
          <Botao href="/lancamentos/novo" icone={IconePlus}>
            Lançar pontos
          </Botao>
        </>
      }
    >
      {erroAcao && <Aviso>{erroAcao}</Aviso>}
      {error && <Aviso>Erro ao carregar os lançamentos: {error.message}</Aviso>}

      <BuscaLancamentos variante="mobile" caminho={CAMINHO} busca={busca} tipo={tipo} total={total} />

      {lancamentos.length === 0 && !error ? (
        <div className="lg:hidden">{vazio}</div>
      ) : (
        <>
          <TabelaLancamentos variante="mobile" lancamentos={lancamentos} saldo={saldo} />
          <Paginacao
            className="lg:hidden"
            caminho={CAMINHO}
            parametros={{ busca, tipo }}
            pagina={pagina}
            totalPaginas={totalPaginas}
            total={total}
            rotuloItens="lançamentos"
          />
          <Link
            href="/lancamentos/excluidos"
            className={`self-center rounded-lg text-[14px] font-semibold underline underline-offset-2 opacity-75 lg:hidden ${HOVER} ${FOCO}`}
          >
            Ver lançamentos excluídos
          </Link>
        </>
      )}

      <section className="hidden overflow-hidden rounded-[20px] bg-pet-branco shadow-card lg:block">
        <BuscaLancamentos caminho={CAMINHO} busca={busca} tipo={tipo} total={total} />
        {lancamentos.length === 0 && !error ? (
          vazio
        ) : (
          <>
            <TabelaLancamentos lancamentos={lancamentos} saldo={saldo} />
            <Paginacao
              className="px-8 py-4"
              caminho={CAMINHO}
              parametros={{ busca, tipo }}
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
