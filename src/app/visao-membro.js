import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { periodoDoMes } from "@/lib/periodos"
import CascaApp from "@/components/navegacao/casca-app"
import Aviso from "@/components/ui/aviso"
import CardIndicador from "@/components/ui/card-indicador"
import Botao from "@/components/ui/botao"
import Badge from "@/components/ui/badge"
import EstadoVazio from "@/components/ui/estado-vazio"
import { FOCO } from "@/components/ui/estados-interacao"
import { IconeActivity, IconeAward, IconeChart, IconeSparkles, IconeTrophy } from "@/components/icones"
import {
  corDosPontos,
  dataComAno,
  dataCurta,
  hojeEmFortaleza,
  primeiroNome,
  semestreAtivo,
  pontosComSinal,
} from "@/components/formatos"

export default async function VisaoMembro({ userId, nome }) {
  const supabase = await createClient()
  const hoje = hojeEmFortaleza()
  const mes = periodoDoMes(hoje)

  const { data: semestresBusca } = await supabase
    .from("semestres")
    .select("id, nome, data_inicio, data_fim, encerrado_em")
    .lte("data_inicio", hoje)
    .order("data_inicio", { ascending: false })

  const semestres = semestresBusca ?? []
  const semestre = semestreAtivo(semestres, hoje)

  const [ranking, doMes, ultimos, conquistasBusca] = await Promise.all([
    semestre
      ? supabase.rpc("ranking_periodo", { p_inicio: semestre.data_inicio, p_fim: semestre.data_fim })
      : Promise.resolve({ data: [] }),
    supabase
      .from("lancamentos")
      .select("pontos")
      .eq("membro_id", userId)
      .is("excluido_em", null)
      .gte("data_execucao", mes.inicio)
      .lte("data_execucao", mes.fim),
    supabase
      .from("lancamentos")
      .select("id, pontos, data_execucao, atividade:atividades ( nome )")
      .eq("membro_id", userId)
      .is("excluido_em", null)
      .order("data_execucao", { ascending: false })
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(3),
    supabase.rpc("conquistas_do_membro"),
  ])

  const linhasRanking = ranking.data ?? []
  const eu = linhasRanking.find((item) => item.eh_voce)
  const pontosSemestre = eu?.pontos ?? 0
  const acima = eu ? linhasRanking.find((item) => item.posicao === eu.posicao - 1) : null

  const pontosNoMes = (doMes.data ?? []).reduce((soma, l) => soma + l.pontos, 0)
  const lancamentos = ultimos.data ?? []

  const conquistas = conquistasBusca.data ?? []
  const conquistadas = conquistas.filter((c) => c.conquistada)
  const ultimaConquistada = [...conquistadas].sort((a, b) =>
    String(b.conquistado_em ?? "").localeCompare(String(a.conquistado_em ?? "")),
  )[0]
  const proxima = conquistas.filter((c) => !c.conquistada).sort((a, b) => a.pontos_meta - b.pontos_meta)[0]
  const faltam = proxima ? proxima.pontos_meta - proxima.pontos_atuais : 0
  const progresso = proxima
    ? Math.max(0, Math.min(100, Math.round((proxima.pontos_atuais / proxima.pontos_meta) * 100)))
    : 0

  const descricao = proxima ? (
    <>
      Faltam {faltam} pts para a conquista “{proxima.nome}”.
      <span className="hidden lg:inline"> Continue assim!</span>
    </>
  ) : null

  return (
    <CascaApp
      topoMobile="saudacao"
      eyebrow={semestre ? `Semestre ${semestre.nome}` : "Sem semestre ativo"}
      titulo={`Olá, ${primeiroNome(nome)}!`}
      descricao={descricao}
      acoes={
        <Botao variante="secundario" href="/extrato" icone={IconeActivity}>
          Ver extrato completo
        </Botao>
      }
    >
      {!semestre && (
        <Aviso tipo="alerta">
          Não há semestre em andamento. O ranking volta quando a coordenação cadastrar o próximo; seu histórico continua
          no extrato.
        </Aviso>
      )}

      <section className="flex flex-col gap-3 rounded-2xl bg-pet-branco p-4 text-pet-escuro shadow-card lg:hidden">
        <div className="flex items-center">
          <p className="flex-1 text-[15px] font-semibold opacity-75">Sua pontuação</p>
          {eu && <Badge status="confirmado">{eu.posicao}º no ranking</Badge>}
        </div>
        <p className="text-display-m">{semestre ? `${pontosSemestre} pts` : "—"}</p>
        {!semestre && <p className="text-[13px] font-medium opacity-70">Sem semestre ativo</p>}
        {proxima && (
          <>
            <div className="flex text-[13px]">
              <p className="flex-1 font-semibold opacity-75">Próxima conquista: {proxima.pontos_meta} pts</p>
              <p className="font-extrabold">{progresso}%</p>
            </div>
            <div className="h-[10px] w-full overflow-hidden rounded-[5px] bg-pet-cinza-claro">
              <div className="barra-animada h-full rounded-[5px] bg-pet-destaque-2" style={{ width: `${progresso}%` }} />
            </div>
          </>
        )}
      </section>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-5 3xl:gap-[29px]">
        <CardIndicador
          className="hidden lg:block"
          rotulo="Sua pontuação"
          valor={semestre ? `${pontosSemestre} pts` : "—"}
          nota={semestre ? `${pontosComSinal(pontosNoMes)} neste mês` : "Sem semestre ativo"}
          icone={IconeSparkles}
        />
        <CardIndicador
          rotulo="Seu lugar no ranking"
          rotuloMobile="Posição"
          valor={eu ? `${eu.posicao}º lugar` : "—"}
          nota={
            !semestre
              ? "Sem semestre ativo"
              : acima
                ? `${acima.pontos - eu.pontos} pts atrás do ${acima.posicao}º lugar`
                : null
          }
          icone={IconeChart}
          iconeMobile={IconeTrophy}
        />
        <CardIndicador
          rotulo="Conquistas"
          valor={`${conquistadas.length} ${conquistadas.length === 1 ? "badge" : "badges"}`}
          nota={ultimaConquistada ? `Última: ${ultimaConquistada.nome}` : null}
          icone={IconeAward}
        />
      </div>

      <div className="flex items-center text-pet-escuro lg:hidden">
        <h2 className="flex-1 text-[18px] font-bold">Últimos lançamentos</h2>
        <Link href="/extrato" className={`rounded text-[14px] font-bold underline ${FOCO}`}>
          Ver extrato
        </Link>
      </div>

      <div className="lg:grid lg:grid-cols-[924fr_470fr] lg:gap-5 3xl:gap-[29px]">
        <section className="overflow-hidden rounded-2xl bg-pet-branco text-pet-escuro shadow-card lg:rounded-[20px]">
          <header className="hidden items-center gap-4 px-8 py-6 lg:flex">
            <div className="flex flex-1 flex-col gap-1">
              <p className="text-[14px] font-extrabold tracking-[0.12em] uppercase opacity-70">Histórico</p>
              <h2 className="text-[26px] font-bold">Últimos lançamentos</h2>
            </div>
            <Botao variante="secundario" pequeno href="/extrato">
              Ver extrato
            </Botao>
          </header>

          {lancamentos.length === 0 ? (
            <EstadoVazio icone={IconeActivity} titulo="Nenhum lançamento ainda" />
          ) : (
            <>
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full">
                  <thead className="bg-pet-destaque-1 text-left">
                    <tr>
                      <th className="py-5 pr-4 pl-8 text-table-head uppercase">Atividade</th>
                      <th className="py-5 pr-4 text-table-head uppercase">Data</th>
                      <th className="py-5 pr-4 text-table-head uppercase min-w-[90px]">Pontos</th>
                      <th className="py-5 pr-8" />
                    </tr>
                  </thead>
                  <tbody>
                    {lancamentos.map((l) => (
                      <tr key={l.id} className="transition-colors duration-[120ms] hover:bg-pet-destaque-1/6 border-b-[1.5px] border-pet-cinza-claro last:border-b-0">
                        <td className="py-4 pr-4 pl-8 text-[18px] font-bold">{l.atividade?.nome ?? "—"}</td>
                        <td className="py-4 pr-4 text-[18px] font-medium">{dataComAno(l.data_execucao)}</td>
                        <td
                          className={`py-4 pr-4 text-[18px] font-extrabold whitespace-nowrap ${corDosPontos(l.pontos)}`}
                        >
                          {pontosComSinal(l.pontos)}
                        </td>
                        <td className="pr-8" />
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <ul className="lg:hidden">
                {lancamentos.map((l) => (
                  <li
                    key={l.id}
                    className="flex items-center gap-3 border-b border-pet-cinza-claro px-4 py-[14px] last:border-b-0"
                  >
                    <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
                      <p className="text-[15px] font-bold">{l.atividade?.nome ?? "—"}</p>
                      <p className="text-[13px] font-medium opacity-70">{dataCurta(l.data_execucao)}</p>
                    </div>
                    <p className={`text-[15px] font-extrabold whitespace-nowrap ${corDosPontos(l.pontos)}`}>
                      {pontosComSinal(l.pontos)}
                    </p>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        {proxima && (
          <Link
            href="/minhas-conquistas"
            className={`hidden flex-col gap-[14px] rounded-[20px] bg-pet-escuro px-8 py-7 text-pet-branco lg:flex ${FOCO}`}
          >
            <p className="text-[14px] font-extrabold tracking-[0.12em] text-pet-destaque-1 uppercase">
              Próxima conquista
            </p>
            <span className="flex size-16 items-center justify-center rounded-full bg-pet-destaque-2 text-pet-escuro">
              <IconeAward tamanho={30} />
            </span>
            <p className="text-[26px] font-bold">{proxima.nome}</p>
            <p className="text-[17px] font-medium opacity-80">Alcance {proxima.pontos_meta} pts.</p>
            <div className="h-3 w-full overflow-hidden rounded-[6px] bg-pet-branco/15">
              <div className="barra-animada h-full rounded-[6px] bg-pet-destaque-2" style={{ width: `${progresso}%` }} />
            </div>
            <div className="flex text-[15px]">
              <p className="flex-1 font-semibold opacity-80">
                {proxima.pontos_atuais} de {proxima.pontos_meta} pts
              </p>
              <p className="font-extrabold text-pet-destaque-2">{progresso}%</p>
            </div>
          </Link>
        )}
      </div>
    </CascaApp>
  )
}
