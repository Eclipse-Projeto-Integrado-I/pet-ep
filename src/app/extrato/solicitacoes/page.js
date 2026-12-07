import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import CascaApp from "@/components/navegacao/casca-app"
import Aviso from "@/components/ui/aviso"
import Badge from "@/components/ui/badge"
import CardIndicador from "@/components/ui/card-indicador"
import EstadoVazio from "@/components/ui/estado-vazio"
import { IconeCheck, IconeClock, IconeClose, IconeInbox } from "@/components/icones"
import { dataComAno, dataCurta, diaDoMomento, numero, pontosComSinal } from "@/components/formatos"
import AbasExtrato from "../abas-extrato"
import FiltroPeriodo from "../filtro-periodo"
import { resolverPeriodoExtrato } from "../periodo-extrato"

const ROTULOS = { pendente: "Pendente", aprovada: "Aprovada", rejeitada: "Rejeitada" }

function pontosFinais(s) {
  if (s.status === "aprovada") return s.pontos_aprovados
  return s.pontos_sugeridos
}

function notaPontos(s) {
  if (s.status === "rejeitada") return "Pontos mantidos"
  const final = pontosFinais(s)
  if (final === null || final === undefined) return null
  const diferenca = final - s.pontos_atuais
  return `${pontosComSinal(diferenca).replace(" pts", "")} ${s.status === "aprovada" ? "aprovados" : "solicitados"}`
}

function textoPontos(s) {
  const final = pontosFinais(s)
  if (final === null || final === undefined) return `${numero(s.pontos_atuais)} pts`
  return `${numero(s.pontos_atuais)} → ${numero(final)} pts`
}

function Resposta({ solicitacao }) {
  if (solicitacao.status === "pendente") {
    return <span className="text-[15px] font-medium opacity-70">Aguardando análise da coordenação</span>
  }
  return (
    <span className="flex flex-col gap-[2px]">
      <span className="text-[17px] font-bold">{solicitacao.justificativa || "Pontuação ajustada."}</span>
      <span className="text-[14px] font-medium opacity-70">
        {solicitacao.decidido_por_nome ? `${solicitacao.decidido_por_nome} · ` : ""}
        {dataCurta(diaDoMomento(solicitacao.decidido_em))}
      </span>
    </span>
  )
}

export default async function MinhasSolicitacoesPage({ searchParams }) {
  const sp = await searchParams
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const { data: perfil } = await supabase.from("perfis").select("papel").eq("id", user.id).single()

  if (perfil?.papel !== "membro") {
    redirect("/")
  }

  const { periodo, opcoes } = await resolverPeriodoExtrato(supabase, sp?.periodo)

  const [{ data, error }, { count: totalLancamentos }] = await Promise.all([
    supabase.rpc("minhas_solicitacoes"),
    supabase
      .from("lancamentos")
      .select("id", { count: "exact", head: true })
      .eq("membro_id", user.id)
      .is("excluido_em", null)
      .gte("data_execucao", periodo.inicio)
      .lte("data_execucao", periodo.fim),
  ])

  const solicitacoes = data ?? []
  const pendentes = solicitacoes.filter((s) => s.status === "pendente")
  const aprovadas = solicitacoes.filter((s) => s.status === "aprovada")
  const rejeitadas = solicitacoes.filter((s) => s.status === "rejeitada")
  const ajustados = aprovadas.reduce((soma, s) => soma + ((s.pontos_aprovados ?? s.pontos_atuais) - s.pontos_atuais), 0)
  const parametros = { periodo: sp?.periodo }

  return (
    <CascaApp
      eyebrow="Jornada individual"
      titulo="Meu extrato de pontos"
      tituloMobile="Meu extrato"
      descricao="Acompanhe o andamento das revisões que você solicitou."
      acoes={<FiltroPeriodo opcoes={opcoes} valorAtual={periodo.valor} />}
    >
      {error && <Aviso>Erro ao carregar as solicitações: {error.message}</Aviso>}

      <section className="flex rounded-2xl bg-pet-branco p-[14px] text-pet-escuro shadow-card lg:hidden">
        {[
          ["Em análise", pendentes.length],
          ["Aprovadas", aprovadas.length],
          ["Rejeitadas", rejeitadas.length],
        ].map(([rotulo, valor], indice) => (
          <div
            key={rotulo}
            className={`flex flex-1 flex-col items-center gap-[2px] ${indice < 2 ? "border-r border-pet-cinza-claro" : ""}`}
          >
            <p className="text-[12px] font-semibold opacity-70">{rotulo}</p>
            <p className="text-[18px] font-extrabold">{valor}</p>
          </div>
        ))}
      </section>

      <div className="hidden grid-cols-3 gap-5 3xl:gap-[29px] lg:grid">
        <CardIndicador rotulo="Em análise" valor={numero(pendentes.length)} icone={IconeClock} />
        <CardIndicador
          rotulo="Aprovadas"
          valor={numero(aprovadas.length)}
          nota={aprovadas.length > 0 ? `${pontosComSinal(ajustados)} ajustados` : null}
          icone={IconeCheck}
        />
        <CardIndicador
          rotulo="Rejeitadas"
          valor={numero(rejeitadas.length)}
          nota={rejeitadas.length > 0 ? "Veja a justificativa abaixo" : null}
          icone={IconeClose}
        />
      </div>

      <AbasExtrato
        variante="mobile"
        ativa="solicitacoes"
        lancamentos={totalLancamentos ?? 0}
        solicitacoes={solicitacoes.length}
        parametros={parametros}
      />

      {solicitacoes.length === 0 && !error && (
        <div className="lg:hidden">
          <EstadoVazio icone={IconeInbox} titulo="Nenhuma solicitação enviada" />
        </div>
      )}

      {solicitacoes.length > 0 && (
        <ul className="flex flex-col gap-4 lg:hidden">
          {solicitacoes.map((s) => (
            <li
              key={s.id}
              className="flex flex-col gap-3 rounded-2xl bg-pet-branco p-[14px] text-pet-escuro shadow-card"
            >
              <div className="flex items-start gap-[10px]">
                <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
                  <p className="text-[16px] font-bold">{s.atividade ?? "—"}</p>
                  <p className="text-[13px] font-medium opacity-70">
                    Pedido em {dataCurta(diaDoMomento(s.created_at))} · {textoPontos(s)}
                  </p>
                </div>
                <Badge status={s.status}>{ROTULOS[s.status]}</Badge>
              </div>
              <div className="rounded-xl bg-pet-cinza-claro px-3 py-[10px] text-[14px]">
                <Resposta solicitacao={s} />
              </div>
            </li>
          ))}
        </ul>
      )}

      <section className="hidden overflow-hidden rounded-[20px] bg-pet-branco text-pet-escuro shadow-card lg:block">
        <AbasExtrato
          ativa="solicitacoes"
          lancamentos={totalLancamentos ?? 0}
          solicitacoes={solicitacoes.length}
          parametros={parametros}
        />

        {solicitacoes.length === 0 && !error ? (
          <EstadoVazio icone={IconeInbox} titulo="Nenhuma solicitação enviada" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-pet-destaque-1 text-left">
                <tr>
                  <th className="py-5 pr-4 pl-8 text-table-head uppercase">Pedido em</th>
                  <th className="min-w-[200px] py-5 pr-4 text-table-head uppercase 3xl:min-w-[240px]">Lançamento contestado</th>
                  <th className="py-5 pr-4 text-table-head uppercase">Pontos</th>
                  <th className="py-5 pr-4 text-table-head uppercase">Status</th>
                  <th className="min-w-[200px] py-5 pr-8 text-table-head uppercase 3xl:min-w-[240px]">Resposta da coordenação</th>
                </tr>
              </thead>
              <tbody>
                {solicitacoes.map((s) => (
                  <tr key={s.id} className="transition-colors duration-[120ms] hover:bg-pet-destaque-1/6 border-b-[1.5px] border-pet-cinza-claro">
                    <td className="py-4 pr-4 pl-8 text-[18px] font-medium whitespace-nowrap">
                      {dataComAno(diaDoMomento(s.created_at))}
                    </td>
                    <td className="py-4 pr-4">
                      <span className="flex flex-col gap-[2px]">
                        <span className="text-[18px] font-bold">{s.atividade ?? "—"}</span>
                        <span className="text-[14px] font-medium opacity-70">
                          Lançado em {dataCurta(diaDoMomento(s.lancado_em))}
                        </span>
                      </span>
                    </td>
                    <td className="py-4 pr-4">
                      <span className="flex flex-col gap-[2px]">
                        <span className="text-[18px] font-bold whitespace-nowrap">{textoPontos(s)}</span>
                        {notaPontos(s) && <span className="text-[14px] font-medium opacity-70">{notaPontos(s)}</span>}
                      </span>
                    </td>
                    <td className="py-4 pr-4">
                      <Badge status={s.status}>{ROTULOS[s.status]}</Badge>
                    </td>
                    <td className="py-4 pr-8">
                      <Resposta solicitacao={s} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </CascaApp>
  )
}
