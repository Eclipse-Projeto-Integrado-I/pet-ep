import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { formatarData } from "@/lib/formatar-data"
import CascaApp from "@/components/navegacao/casca-app"
import PainelFormulario from "@/components/ui/painel-formulario"
import Aviso from "@/components/ui/aviso"
import Botao from "@/components/ui/botao"
import { hojeEmFortaleza, nomeParaExibir } from "@/components/formatos"
import { atualizarLancamento } from "../../actions"
import BotaoSalvar from "./botao-salvar"
import CamposEdicao from "./campos-edicao"

export default async function EditarLancamentoPage({ params, searchParams }) {
  const { id } = await params
  const sp = await searchParams
  const erro = sp?.erro

  const supabase = await createClient()

  const { data: lancamento } = await supabase
    .from("lancamentos")
    .select("id, membro_id, atividade_id, pontos, data_execucao, created_at")
    .eq("id", id)
    .is("excluido_em", null)
    .single()

  if (!lancamento) {
    notFound()
  }

  const [{ data: membros }, { data: atividades }] = await Promise.all([
    supabase
      .from("perfis")
      .select("id, nome, email, status")
      .or(`and(papel.eq.membro,status.eq.ativo),id.eq.${lancamento.membro_id}`)
      .order("nome", { ascending: true }),
    supabase
      .from("atividades")
      .select("id, nome, pontuacao, status")
      .or(`status.eq.ativo,id.eq.${lancamento.atividade_id}`)
      .order("nome", { ascending: true }),
  ])

  const membroAtual = (membros ?? []).find((m) => m.id === lancamento.membro_id)
  const lancadoEm = lancamento.created_at ? formatarData(String(lancamento.created_at).slice(0, 10)) : null

  return (
    <CascaApp eyebrow="Registro de atividade" titulo="Histórico de lançamentos" voltarMobile="/lancamentos">
      <PainelFormulario
        eyebrow="Edição de lançamento"
        titulo="Editar lançamento"
        descricao={`${nomeParaExibir(membroAtual)}${lancadoEm ? ` · lançado em ${lancadoEm}` : ""}. Use para corrigir erros de digitação.`}
        voltarPara="/lancamentos"
        className="-mx-4 lg:mx-auto"
      >
        <form action={atualizarLancamento} className="flex flex-col gap-4 lg:gap-6">
          <input type="hidden" name="id" value={lancamento.id} />
          {erro && <Aviso>{erro}</Aviso>}
          <CamposEdicao
            lancamento={lancamento}
            membros={membros ?? []}
            atividades={atividades ?? []}
            hoje={hojeEmFortaleza()}
          />
          <Aviso tipo="alerta">
            <span className="lg:hidden">
              O saldo do membro e o ranking são recalculados e a alteração fica no histórico de auditoria.
            </span>
            <span className="hidden lg:inline">
              O saldo do membro e o ranking serão recalculados. A alteração fica registrada na auditoria.
            </span>
          </Aviso>
          <div className="flex flex-col gap-3 lg:flex-row-reverse lg:justify-start lg:gap-4">
            <BotaoSalvar />
            <Botao variante="secundario" href="/lancamentos" className="w-full lg:w-auto">
              Cancelar
            </Botao>
          </div>
        </form>
      </PainelFormulario>
    </CascaApp>
  )
}
