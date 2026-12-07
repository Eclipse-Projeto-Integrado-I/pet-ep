import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { periodoDoMes } from "@/lib/periodos"
import CascaApp from "@/components/navegacao/casca-app"
import CardIndicador from "@/components/ui/card-indicador"
import Botao from "@/components/ui/botao"
import { FOCO, HOVER_CARD } from "@/components/ui/estados-interacao"
import Avatar from "@/components/ui/avatar"
import Badge from "@/components/ui/badge"
import {
  IconeActivity,
  IconeCalendar,
  IconeChevron,
  IconeFile,
  IconeInbox,
  IconePlus,
  IconeUsers,
} from "@/components/icones"
import {
  dataCurta,
  diaDoMomento,
  diasEntre,
  hojeEmFortaleza,
  nomeParaExibir,
  numero,
  periodoCurto,
  primeiroNome,
  semestreAtivo,
} from "@/components/formatos"

function quandoFoi(momento, hoje) {
  const dia = diaDoMomento(momento)
  const dias = diasEntre(dia, hoje)
  if (dias === 0) return "Hoje"
  if (dias === 1) return "Ontem"
  return dataCurta(dia)
}

function SolicitacoesRecentes({ solicitacoes, hoje }) {
  return (
    <section className="flex flex-col gap-4 rounded-[20px] bg-pet-branco px-8 py-7 text-pet-escuro shadow-card">
      <div className="flex items-end gap-4">
        <div className="flex flex-1 flex-col gap-1">
          <p className="text-[14px] font-extrabold tracking-[0.12em] uppercase opacity-70">Aguardando revisão</p>
          <h2 className="text-h2">Solicitações recentes</h2>
        </div>
        <Link
          href="/solicitacoes"
          className={`rounded text-[17px] font-bold underline-offset-4 hover:underline ${FOCO}`}
        >
          Ver todas
        </Link>
      </div>
      {solicitacoes.length === 0 ? (
        <p className="py-4 text-[17px] font-medium opacity-70">Nenhuma solicitação aguardando sua decisão.</p>
      ) : (
        <ul className="flex flex-col">
          {solicitacoes.map((s) => (
            <li
              key={s.id}
              className="flex items-center gap-4 border-b-[1.5px] border-pet-cinza-claro py-4 last:border-b-0"
            >
              <Avatar nome={nomeParaExibir(s.membro)} tamanho={44} />
              <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
                <p className="truncate text-[18px] font-bold">{nomeParaExibir(s.membro)}</p>
                <p className="truncate text-[15px] font-medium opacity-70">
                  {s.lancamento?.atividade?.nome ?? "—"} · {quandoFoi(s.created_at, hoje)}
                </p>
              </div>
              <Badge status="pendente" />
              <p className="w-[130px] text-right text-[17px] font-extrabold whitespace-nowrap">
                {s.pontos_sugeridos === null
                  ? `${numero(s.pontos_atuais)} pts`
                  : `${numero(s.pontos_atuais)} → ${numero(s.pontos_sugeridos)} pts`}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

const ATALHOS = [
  { titulo: "Lançar pontuação", texto: "Individual ou em lote", href: "/lancamentos/novo", icone: IconePlus },
  { titulo: "Cadastrar atividade", texto: "Defina a pontuação padrão", href: "/atividades/novo", icone: IconeFile },
  { titulo: "Novo membro", texto: "Adicione ao grupo PET", href: "/membros/novo", icone: IconeUsers },
]

function saudacaoPorHorario() {
  const hora = Number(
    new Date().toLocaleString("en-US", { timeZone: "America/Fortaleza", hour: "numeric", hour12: false }),
  )
  if (hora < 12) return "Bom dia"
  if (hora < 18) return "Boa tarde"
  return "Boa noite"
}

function mesAnterior(hoje) {
  const [ano, mes] = hoje.split("-").map(Number)
  const anoAnterior = mes === 1 ? ano - 1 : ano
  const mesAnteriorNumero = mes === 1 ? 12 : mes - 1
  return periodoDoMes(`${anoAnterior}-${String(mesAnteriorNumero).padStart(2, "0")}-01`)
}

function somaDosPontos(resposta) {
  return (resposta.data ?? []).reduce((soma, l) => soma + l.pontos, 0)
}

function SemSemestreAtivo() {
  return (
    <section className="flex flex-col gap-[14px] rounded-2xl bg-pet-escuro p-5 text-pet-branco shadow-card lg:rounded-[20px] lg:px-8 lg:py-7">
      <p className="text-[12px] font-extrabold tracking-[0.12em] text-pet-destaque-1 uppercase lg:text-[14px]">
        Semestre atual
      </p>
      <p className="text-[28px] font-bold lg:text-[36px]">Sem semestre ativo</p>
      <p className="text-[14px] font-medium opacity-80 lg:text-[16px]">
        Lançamentos feitos agora não entram no ranking. Cadastre o semestre para o ranking voltar a contar.
      </p>
      <Botao href="/semestres/novo" icone={IconeCalendar} larguraTotal>
        Cadastrar semestre
      </Botao>
    </section>
  )
}

export default async function VisaoCoordenador({ nome }) {
  const supabase = await createClient()
  const hoje = hojeEmFortaleza()
  const mes = periodoDoMes(hoje)
  const anterior = mesAnterior(hoje)

  const { data: semestresBusca } = await supabase
    .from("semestres")
    .select("id, nome, data_inicio, data_fim, encerrado_em")
    .lte("data_inicio", hoje)
    .order("data_inicio", { ascending: false })

  const semestres = semestresBusca ?? []
  const semestre = semestreAtivo(semestres, hoje)

  const [ativos, novosNoSemestre, pontosMes, pontosMesAnterior, pendentes] = await Promise.all([
    supabase.from("perfis").select("id", { count: "exact", head: true }).eq("papel", "membro").eq("status", "ativo"),
    semestre
      ? supabase
          .from("perfis")
          .select("id", { count: "exact", head: true })
          .eq("papel", "membro")
          .eq("status", "ativo")
          .gte("data_ingresso", semestre.data_inicio)
          .lte("data_ingresso", semestre.data_fim)
      : Promise.resolve({ count: null }),
    supabase
      .from("lancamentos")
      .select("pontos")
      .is("excluido_em", null)
      .gte("data_execucao", mes.inicio)
      .lte("data_execucao", mes.fim),
    supabase
      .from("lancamentos")
      .select("pontos")
      .is("excluido_em", null)
      .gte("data_execucao", anterior.inicio)
      .lte("data_execucao", anterior.fim),
    supabase
      .from("solicitacoes_ajuste")
      .select(
        "id, created_at, pontos_atuais, pontos_sugeridos, membro:perfis!membro_id ( nome, email ), lancamento:lancamentos ( atividade:atividades ( nome ) )",
        { count: "exact" },
      )
      .eq("status", "pendente")
      .order("created_at", { ascending: false })
      .limit(3),
  ])

  const totalPendentes = pendentes.count ?? 0

  const totalAtivos = ativos.count ?? 0
  const notaAtivos = novosNoSemestre.count ? `+${novosNoSemestre.count} neste semestre` : null

  const totalMes = somaDosPontos(pontosMes)
  const totalAnterior = somaDosPontos(pontosMesAnterior)
  let notaPontos = null
  if (totalAnterior !== 0) {
    const variacao = Math.round(((totalMes - totalAnterior) / Math.abs(totalAnterior)) * 100)
    const sinal = variacao > 0 ? "+" : variacao < 0 ? "−" : ""
    notaPontos = `${sinal}${Math.abs(variacao)}% em relação a ${anterior.nome.split(" ")[0]}`
  }

  let andamento = null
  if (semestre) {
    const duracao = Math.max(1, diasEntre(semestre.data_inicio, semestre.data_fim))
    const passados = diasEntre(semestre.data_inicio, hoje)
    andamento = {
      percentual: Math.max(0, Math.min(100, Math.round((passados / duracao) * 100))),
      restantes: Math.max(0, diasEntre(hoje, semestre.data_fim)),
    }
  }

  return (
    <CascaApp
      topoMobile="saudacao"
      eyebrow="Painel do coordenador"
      titulo={`${saudacaoPorHorario()}, ${primeiroNome(nome)}!`}
      descricao="Acompanhe os indicadores e mantenha a jornada do grupo em movimento."
      acoes={
        <Botao href="/lancamentos/novo" icone={IconePlus}>
          Lançar pontuação
        </Botao>
      }
    >
      <div className="grid grid-cols-3 gap-3 lg:hidden">
        <div className="flex flex-col gap-[6px] rounded-2xl bg-pet-branco p-3 text-pet-escuro shadow-card">
          <IconeUsers tamanho={20} />
          <p className="text-[22px] font-extrabold">{numero(totalAtivos)}</p>
          <p className="text-[12px] font-semibold opacity-75">Membros ativos</p>
        </div>
        <div className="flex flex-col gap-[6px] rounded-2xl bg-pet-branco p-3 text-pet-escuro shadow-card">
          <IconeActivity tamanho={20} />
          <p className="text-[22px] font-extrabold">{numero(totalMes)}</p>
          <p className="text-[12px] font-semibold opacity-75">Pontos no mês</p>
        </div>
        <Link
          href="/solicitacoes"
          className={`flex flex-col gap-[6px] rounded-2xl bg-pet-branco p-3 text-pet-escuro shadow-card ${HOVER_CARD} ${FOCO}`}
        >
          <IconeInbox tamanho={20} />
          <p className="text-[22px] font-extrabold">{numero(totalPendentes)}</p>
          <p className="text-[12px] font-semibold opacity-75">Pendentes</p>
        </Link>
      </div>

      <div className="lg:hidden">
        <Botao href="/lancamentos/novo" icone={IconePlus} larguraTotal>
          Lançar pontuação
        </Botao>
      </div>

      <div className="hidden grid-cols-3 gap-5 lg:grid 3xl:gap-[29px]">
        <CardIndicador rotulo="Membros ativos" valor={numero(totalAtivos)} nota={notaAtivos} icone={IconeUsers} />
        <CardIndicador
          rotulo="Pontos lançados no mês"
          valor={numero(totalMes)}
          nota={notaPontos}
          icone={IconeActivity}
        />
        <CardIndicador
          rotulo="Ajustes pendentes"
          valor={numero(totalPendentes)}
          nota={totalPendentes > 0 ? "Requer sua atenção" : "Nenhuma pendência"}
          icone={IconeInbox}
        />
      </div>

      <div className="hidden grid-cols-3 gap-5 lg:grid 3xl:gap-[29px]">
        {ATALHOS.map((atalho) => {
          const Icone = atalho.icone
          return (
            <Link
              key={atalho.href}
              href={atalho.href}
              className={`flex items-center gap-3 rounded-[18px] bg-pet-branco px-4 py-4 text-pet-escuro shadow-card xl:gap-4 xl:px-6 xl:py-[22px] ${HOVER_CARD} ${FOCO}`}
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-pet-destaque-2 xl:size-[52px]">
                <Icone />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                <span className="text-[17px] leading-tight font-bold xl:text-[20px]">{atalho.titulo}</span>
                <span className="hidden text-[16px] font-medium opacity-70 xl:block">{atalho.texto}</span>
              </span>
              <IconeChevron tamanho={22} />
            </Link>
          )
        })}
      </div>

      <div className="hidden gap-5 lg:grid 3xl:grid-cols-[924fr_470fr] 3xl:gap-[29px]">
        <SolicitacoesRecentes solicitacoes={pendentes.data ?? []} hoje={hoje} />
        {semestre && andamento ? (
          <section className="flex flex-col gap-[14px] rounded-[20px] bg-pet-escuro px-8 py-7 text-pet-branco shadow-card">
            <p className="text-[14px] font-extrabold tracking-[0.12em] text-pet-destaque-1 uppercase">Semestre atual</p>
            <p className="text-display">{semestre.nome}</p>
            <div className="flex items-center gap-3">
              <IconeCalendar className="text-pet-destaque-2" />
              <div className="flex flex-col gap-[2px]">
                <p className="text-[14px] font-medium opacity-70">Período letivo</p>
                <p className="text-[18px] font-bold">{periodoCurto(semestre.data_inicio, semestre.data_fim)}</p>
              </div>
            </div>
            <div className="h-[10px] w-full overflow-hidden rounded-[5px] bg-pet-branco/15">
              <div
                className="barra-animada h-full rounded-[5px] bg-pet-destaque-2"
                style={{ width: `${andamento.percentual}%` }}
              />
            </div>
            <div className="flex text-[15px] font-semibold opacity-80">
              <p className="flex-1">{andamento.percentual}% concluído</p>
              <p>
                {andamento.restantes} {andamento.restantes === 1 ? "dia restante" : "dias restantes"}
              </p>
            </div>
          </section>
        ) : (
          <SemSemestreAtivo />
        )}
      </div>

      {!semestre && (
        <div className="lg:hidden">
          <SemSemestreAtivo />
        </div>
      )}
    </CascaApp>
  )
}
