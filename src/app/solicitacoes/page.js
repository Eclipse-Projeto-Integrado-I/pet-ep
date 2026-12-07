import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import CascaApp from "@/components/navegacao/casca-app"
import Aviso from "@/components/ui/aviso"
import Avatar from "@/components/ui/avatar"
import Badge from "@/components/ui/badge"
import CardIndicador from "@/components/ui/card-indicador"
import EstadoVazio from "@/components/ui/estado-vazio"
import { FOCO } from "@/components/ui/estados-interacao"
import { IconeCheck, IconeClock, IconeClose, IconeInbox } from "@/components/icones"
import {
  dataCurta,
  diaDoMomento,
  diasEntre,
  hojeEmFortaleza,
  nomeParaExibir,
  numero,
  pontosComSinal,
  semestreAtivo,
} from "@/components/formatos"
import { saldosDoSemestre } from "@/app/lancamentos/saldos"
import { AprovarSolicitacao, RejeitarSolicitacao } from "./decisao"

const ABAS = [
  { chave: "pendentes", rotulo: "Pendentes", status: "pendente" },
  { chave: "aprovadas", rotulo: "Aprovadas", status: "aprovada" },
  { chave: "rejeitadas", rotulo: "Rejeitadas", status: "rejeitada" },
  { chave: "todas", rotulo: "Todas", status: null },
]

const ROTULOS = { pendente: "Pendente", aprovada: "Aprovada", rejeitada: "Rejeitada" }

function quandoFoi(momento, hoje) {
  const dia = diaDoMomento(momento)
  const dias = diasEntre(dia, hoje)
  if (dias === 0) return "Hoje"
  if (dias === 1) return "Ontem"
  return dataCurta(dia)
}

function textoPontos(s) {
  const final = s.status === "aprovada" ? s.pontos_aprovados : s.pontos_sugeridos
  if (final === null || final === undefined) return `${numero(s.pontos_atuais)}`
  return `${numero(s.pontos_atuais)} → ${numero(final)}`
}

export default async function SolicitacoesPage({ searchParams }) {
  const sp = await searchParams
  const aba = ABAS.find((a) => a.chave === sp?.aba) ?? ABAS[0]
  const hoje = hojeEmFortaleza()

  const supabase = await createClient()

  const [{ data, error }, { data: semestres }] = await Promise.all([
    supabase
      .from("solicitacoes_ajuste")
      .select(
        `
        id,
        created_at,
        motivo,
        pontos_atuais,
        pontos_sugeridos,
        pontos_aprovados,
        status,
        justificativa,
        decidido_em,
        membro_id,
        membro:perfis!membro_id ( nome, email ),
        lancamento:lancamentos ( data_execucao, atividade:atividades ( nome ) )
      `,
      )
      .order("created_at", { ascending: false }),
    supabase.from("semestres").select("data_inicio, data_fim, encerrado_em"),
  ])

  const todas = (data ?? []).map((s) => ({
    ...s,
    membro: nomeParaExibir(s.membro),
    atividade: s.lancamento?.atividade?.nome ?? "—",
    data_execucao: s.lancamento?.data_execucao,
  }))

  const semestre = semestreAtivo(semestres, hoje)
  const noSemestre = (s) => {
    const dia = diaDoMomento(s.decidido_em)
    return semestre && dia >= semestre.data_inicio && dia <= semestre.data_fim
  }

  const pendentes = todas.filter((s) => s.status === "pendente")
  const aprovadas = todas.filter((s) => s.status === "aprovada")
  const rejeitadas = todas.filter((s) => s.status === "rejeitada")
  const aprovadasSemestre = aprovadas.filter(noSemestre)
  const rejeitadasSemestre = rejeitadas.filter(noSemestre)
  const ajustados = aprovadasSemestre.reduce((soma, s) => soma + (s.pontos_aprovados - s.pontos_atuais), 0)
  const maisAntiga = pendentes.length ? diasEntre(diaDoMomento(pendentes[pendentes.length - 1].created_at), hoje) : null

  const contagem = {
    pendentes: pendentes.length,
    aprovadas: aprovadas.length,
    rejeitadas: rejeitadas.length,
    todas: todas.length,
  }
  const visiveis = aba.status ? todas.filter((s) => s.status === aba.status) : todas

  const dentroDoSemestre = pendentes.filter(
    (s) => semestre && s.data_execucao >= semestre.data_inicio && s.data_execucao <= semestre.data_fim,
  )
  const { saldos } = await saldosDoSemestre(supabase, dentroDoSemestre)

  const vazio =
    aba.chave === "pendentes" ? (
      <EstadoVazio
        icone={IconeCheck}
        titulo="Tudo em dia!"
        descricao="Nenhuma solicitação de ajuste aguardando sua decisão."
      />
    ) : (
      <EstadoVazio icone={IconeInbox} titulo="Nenhuma solicitação nesta aba" />
    )

  return (
    <CascaApp
      eyebrow="Central de revisões"
      titulo="Solicitações de ajuste"
      descricao="Analise as contestações dos membros. Aprovar atualiza os pontos automaticamente."
    >
      {sp?.erro && <Aviso>{sp.erro}</Aviso>}
      {error && <Aviso>Erro ao carregar as solicitações: {error.message}</Aviso>}

      <div className="hidden grid-cols-3 gap-5 3xl:gap-[29px] lg:grid">
        <CardIndicador
          rotulo="Pendentes"
          valor={numero(pendentes.length)}
          nota={
            maisAntiga === null
              ? "Nenhuma pendência"
              : maisAntiga === 0
                ? "Mais antiga é de hoje"
                : `Mais antiga há ${maisAntiga} ${maisAntiga === 1 ? "dia" : "dias"}`
          }
          icone={IconeClock}
        />
        <CardIndicador
          rotulo="Aprovadas no semestre"
          valor={numero(aprovadasSemestre.length)}
          nota={aprovadasSemestre.length ? `${pontosComSinal(ajustados)} ajustados` : null}
          icone={IconeCheck}
        />
        <CardIndicador
          rotulo="Rejeitadas no semestre"
          valor={numero(rejeitadasSemestre.length)}
          nota={rejeitadasSemestre.length ? "Com justificativa enviada" : null}
          icone={IconeClose}
        />
      </div>

      <nav aria-label="Filtrar solicitações" className="flex gap-2 overflow-x-auto lg:hidden">
        {ABAS.filter((a) => a.chave !== "todas").map((a) => {
          const atual = a.chave === aba.chave
          return (
            <Link
              key={a.chave}
              href={`/solicitacoes?aba=${a.chave}`}
              aria-current={atual ? "page" : undefined}
              className={`shrink-0 rounded-full border-[1.5px] px-3 py-2 text-[14px] whitespace-nowrap ${FOCO} ${
                atual
                  ? "border-pet-escuro bg-pet-escuro font-bold text-pet-branco"
                  : "border-pet-cinza-escuro bg-pet-branco font-semibold text-pet-escuro"
              }`}
            >
              {a.rotulo}
              {a.chave === "pendentes" && ` (${contagem.pendentes})`}
            </Link>
          )
        })}
      </nav>

      {visiveis.length === 0 && !error ? (
        <div className="lg:hidden">{vazio}</div>
      ) : (
        <ul className="flex flex-col gap-4 lg:hidden">
          {visiveis.map((s) => (
            <li
              key={s.id}
              className="flex flex-col gap-3 rounded-2xl bg-pet-branco p-[14px] text-pet-escuro shadow-card"
            >
              <div className="flex items-start gap-3">
                <Avatar nome={s.membro} tamanho={40} />
                <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
                  <p className="text-[16px] font-bold">{s.membro}</p>
                  <p className="text-[13px] font-medium opacity-70">
                    {s.atividade} · {quandoFoi(s.created_at, hoje)}
                  </p>
                </div>
                <Badge status={s.status}>{ROTULOS[s.status]}</Badge>
              </div>
              <div className="rounded-xl bg-pet-cinza-claro px-3 py-[10px]">
                <p className="text-[12px] font-bold opacity-70">Motivo</p>
                <p className="text-[15px] font-medium">“{s.motivo}”</p>
              </div>
              {s.status !== "pendente" && s.justificativa && (
                <div className="rounded-xl bg-pet-cinza-claro px-3 py-[10px]">
                  <p className="text-[12px] font-bold opacity-70">Resposta</p>
                  <p className="text-[15px] font-medium">{s.justificativa}</p>
                </div>
              )}
              <div className="flex items-center justify-between">
                <p className="text-[14px] font-medium opacity-75">Pontuação</p>
                <p className="text-[16px] font-extrabold">{textoPontos(s)} pts</p>
              </div>
              {s.status === "pendente" && (
                <div className="flex gap-3">
                  <RejeitarSolicitacao solicitacao={s} variante="mobile" />
                  <AprovarSolicitacao solicitacao={s} saldo={saldos[s.membro_id] ?? null} variante="mobile" />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <section className="hidden overflow-hidden rounded-[20px] bg-pet-branco text-pet-escuro shadow-card lg:block">
        <nav aria-label="Filtrar solicitações" className="flex gap-6 px-8 pt-5">
          {ABAS.map((a) => {
            const atual = a.chave === aba.chave
            return (
              <Link
                key={a.chave}
                href={`/solicitacoes?aba=${a.chave}`}
                aria-current={atual ? "page" : undefined}
                className={`flex flex-col gap-[10px] rounded px-2 pt-1 ${FOCO}`}
              >
                <span className={`text-[19px] ${atual ? "font-extrabold" : "font-semibold opacity-70"}`}>
                  {a.rotulo} ({contagem[a.chave]})
                </span>
                <span className={`h-1 w-full rounded-[2px] ${atual ? "bg-pet-destaque-1" : "bg-transparent"}`} />
              </Link>
            )
          })}
        </nav>
        <div className="h-[1.5px] w-full bg-pet-cinza-claro" />

        {visiveis.length === 0 && !error ? (
          vazio
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-pet-destaque-1 text-left">
                <tr>
                  <th className="py-5 pr-4 pl-8 text-table-head uppercase">Membro</th>
                  <th className="py-5 pr-4 text-table-head uppercase">Lançamento</th>
                  <th className="min-w-[180px] py-5 pr-4 text-table-head uppercase 3xl:min-w-[240px]">Motivo</th>
                  <th className="py-5 pr-4 text-table-head uppercase">Pontos</th>
                  <th className="hidden py-5 pr-4 text-table-head uppercase 3xl:table-cell">Enviada</th>
                  <th className="py-5 pr-4 text-table-head uppercase">Status</th>
                  <th className="py-5 pr-8 text-table-head uppercase">Decisão</th>
                </tr>
              </thead>
              <tbody>
                {visiveis.map((s) => (
                  <tr
                    key={s.id}
                    className="transition-colors duration-[120ms] hover:bg-pet-destaque-1/6 border-b-[1.5px] border-pet-cinza-claro"
                  >
                    <td className="py-4 pr-4 pl-8">
                      <div className="flex items-center gap-3">
                        <span className="hidden 3xl:block">
                          <Avatar nome={s.membro} tamanho={36} />
                        </span>
                        <span className="text-[17px] font-bold whitespace-nowrap">{s.membro}</span>
                      </div>
                    </td>
                    <td className="py-4 pr-4">
                      <span className="flex flex-col gap-[2px]">
                        <span className="text-[17px] font-bold">{s.atividade}</span>
                        <span className="text-[14px] font-medium opacity-70">
                          {dataCurta(s.data_execucao)} · {numero(s.pontos_atuais)} pts
                        </span>
                      </span>
                    </td>
                    <td className="py-4 pr-4 text-[16px] font-medium">{s.motivo}</td>
                    <td className="py-4 pr-4 text-[17px] font-extrabold whitespace-nowrap">{textoPontos(s)}</td>
                    <td className="hidden py-4 pr-4 text-[16px] font-medium whitespace-nowrap 3xl:table-cell">
                      {quandoFoi(s.created_at, hoje)}
                    </td>
                    <td className="py-4 pr-4">
                      <Badge status={s.status}>{ROTULOS[s.status]}</Badge>
                    </td>
                    <td className="py-4 pr-8">
                      {s.status === "pendente" ? (
                        <div className="flex items-center gap-2">
                          <AprovarSolicitacao solicitacao={s} saldo={saldos[s.membro_id] ?? null} />
                          <RejeitarSolicitacao solicitacao={s} />
                        </div>
                      ) : (
                        <span className="text-[15px] font-medium opacity-70">{s.justificativa || "—"}</span>
                      )}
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
