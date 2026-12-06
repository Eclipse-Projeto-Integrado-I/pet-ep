import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import CascaApp from "@/components/navegacao/casca-app"
import Aviso from "@/components/ui/aviso"
import EstadoVazio from "@/components/ui/estado-vazio"
import { FOCO, FOCO_CAMPO, HOVER } from "@/components/ui/estados-interacao"
import { IconeActivity, IconeClock, IconeSearch } from "@/components/icones"
import { hojeEmFortaleza } from "@/components/formatos"
import TabelaLancamentos from "../tabela-lancamentos"
import FormularioLancamento from "./formulario-lancamento"
import { saldosDoSemestre } from "../saldos"

export default async function NovoLancamentoPage({ searchParams }) {
  const sp = await searchParams
  const erro = sp?.erro
  const modo = sp?.modo === "lote" ? "lote" : "individual"

  const supabase = await createClient()

  const [{ data: membros }, { data: atividades }, { data: ultimos }] = await Promise.all([
    supabase
      .from("perfis")
      .select("id, nome, email")
      .eq("papel", "membro")
      .eq("status", "ativo")
      .order("nome", { ascending: true }),
    supabase
      .from("atividades")
      .select("id, nome, pontuacao")
      .eq("status", "ativo")
      .order("nome", { ascending: true }),
    supabase
      .from("lancamentos")
      .select(
        `
        id,
        pontos,
        data_execucao,
        membro_id,
        membro:perfis!membro_id ( nome, email ),
        atividade:atividades ( nome )
      `
      )
      .is("excluido_em", null)
      .order("data_execucao", { ascending: false })
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(5),
  ])

  const saldo = await saldosDoSemestre(supabase, ultimos)

  const hoje = hojeEmFortaleza()
  const semDados = !membros?.length || !atividades?.length

  return (
    <CascaApp
      eyebrow="Registro de atividade"
      titulo="Lançamento de pontuação"
      tituloMobile="Lançar pontuação"
      descricao="Registre pontos individuais ou coletivos. A pontuação vem da atividade selecionada."
      acaoTituloMobile={
        <Link
          href="/lancamentos"
          className={`inline-flex shrink-0 items-center gap-2 rounded-full border-2 border-pet-branco px-[14px] py-2 text-[15px] font-bold ${HOVER} ${FOCO}`}
        >
          <IconeClock tamanho={20} />
          Histórico
        </Link>
      }
    >
      {erro && <Aviso>{erro}</Aviso>}

      {semDados ? (
        <EstadoVazio
          icone={IconeActivity}
          titulo="Ainda não dá para lançar pontos"
          descricao="É necessário ter ao menos um membro ativo e uma atividade ativa cadastrados para registrar pontuação."
        />
      ) : (
        <FormularioLancamento membros={membros} atividades={atividades} hoje={hoje} modoInicial={modo} />
      )}

      <section className="hidden overflow-hidden rounded-[20px] bg-pet-branco text-pet-escuro shadow-card lg:block">
        <div className="flex items-center gap-6 px-8 py-6">
          <div className="flex flex-1 flex-col gap-1">
            <p className="text-[14px] font-extrabold tracking-[0.12em] uppercase opacity-60">Histórico</p>
            <h2 className="text-[26px] font-bold">Últimos lançamentos</h2>
          </div>
          <form action="/lancamentos" className={`flex h-[52px] w-[360px] items-center gap-3 rounded-xl border-[1.5px] border-pet-cinza-escuro px-[18px] ${FOCO_CAMPO}`}>
            <IconeSearch tamanho={22} />
            <input
              type="search"
              name="busca"
              placeholder="Buscar lançamento…"
              aria-label="Buscar lançamento"
              className="min-w-0 flex-1 bg-transparent text-[17px] font-medium outline-none placeholder:text-pet-escuro/55"
            />
          </form>
        </div>

        {ultimos?.length ? (
          <>
            <TabelaLancamentos lancamentos={ultimos} saldo={saldo} />
            <div className="flex justify-end px-8 py-4">
              <Link href="/lancamentos" className={`rounded-lg text-[16px] font-bold underline underline-offset-2 ${HOVER} ${FOCO}`}>
                Ver histórico completo
              </Link>
            </div>
          </>
        ) : (
          <EstadoVazio icone={IconeActivity} titulo="Nenhum lançamento registrado ainda" />
        )}
      </section>
    </CascaApp>
  )
}
