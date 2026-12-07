import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import CascaApp from "@/components/navegacao/casca-app"
import Aviso from "@/components/ui/aviso"
import Avatar from "@/components/ui/avatar"
import Badge from "@/components/ui/badge"
import Botao from "@/components/ui/botao"
import Campo from "@/components/ui/campo"
import EstadoVazio from "@/components/ui/estado-vazio"
import ModalConfirmacao from "@/components/ui/modal-confirmacao"
import { FOCO, HOVER } from "@/components/ui/estados-interacao"
import { IconeCalendar, IconeCheck, IconeEdit, IconePlus, IconeTrash, IconeTrophy } from "@/components/icones"
import { dataComAno, diasEntre, hojeEmFortaleza, nomeParaExibir, numero, periodoCurto } from "@/components/formatos"
import InterruptorCampo from "@/components/ui/interruptor-campo"
import { criarSemestre, editarSemestre, excluirSemestre } from "./actions"
import EncerrarSemestre from "./encerrar-semestre"

const FORMULARIO = "formulario-semestre"

function situacao(semestre, hoje) {
  if (semestre.encerrado_em) return "encerrado"
  if (semestre.data_inicio > hoje) return "futuro"
  if (semestre.data_fim < hoje) return "encerrado"
  return "andamento"
}

function BadgeSituacao({ valor }) {
  if (valor === "futuro") return <Badge status="confirmado">Futuro</Badge>
  if (valor === "encerrado") return <Badge status="inativo">Encerrado</Badge>
  return <Badge status="ativo">Em andamento</Badge>
}

function AcoesSemestre({ semestre, futuro }) {
  if (semestre.encerrado_em) return <span className="opacity-70">—</span>

  return (
    <div className="flex shrink-0 items-center gap-2 lg:gap-3">
      <Link
        href={`/semestres/${semestre.id}/editar`}
        aria-label={`Editar semestre ${semestre.nome}`}
        className={`flex size-10 items-center justify-center rounded-xl bg-pet-destaque-1/15 lg:size-11 ${HOVER} ${FOCO}`}
      >
        <IconeEdit tamanho={22} />
      </Link>
      {futuro && (
        <form action={excluirSemestre.bind(null, semestre.id)}>
          <ModalConfirmacao
            gatilho={<IconeTrash tamanho={22} />}
            rotuloGatilho={`Excluir semestre ${semestre.nome}`}
            classeGatilho={`flex size-10 items-center justify-center rounded-xl bg-pet-erro/15 text-pet-erro lg:size-11 ${HOVER}`}
            eyebrow="Confirmar exclusão"
            titulo={`Excluir o semestre ${semestre.nome}?`}
            descricao="Só semestres que ainda não começaram podem ser excluídos."
            aviso="Essa ação não pode ser desfeita."
            tipoAviso="alerta"
            textoConfirmar="Excluir semestre"
            iconeConfirmar={<IconeTrash tamanho={22} />}
            variante="perigo"
            textoEnviando="Excluindo..."
          />
        </form>
      )}
    </div>
  )
}

export default async function SemestresPage({ searchParams }) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const { erro: erroDeAcao } = await searchParams
  const hoje = hojeEmFortaleza()

  const [{ data, error }, { data: foraDeSemestre }, { count: pendentes }] = await Promise.all([
    supabase
      .from("semestres")
      .select("id, nome, data_inicio, data_fim, zerar_ranking, publicar_podio, lembrar_membros, encerrado_em")
      .order("data_inicio", { ascending: false }),
    supabase.rpc("lancamentos_fora_de_semestre"),
    supabase.from("solicitacoes_ajuste").select("id", { count: "exact", head: true }).eq("status", "pendente"),
  ])

  const semestres = data ?? []
  const atual = semestres.find((s) => situacao(s, hoje) === "andamento") ?? null
  const outros = semestres.filter((s) => s !== atual)

  const campeoes = {}
  await Promise.all(
    outros
      .filter((s) => situacao(s, hoje) === "encerrado")
      .map(async (s) => {
        const { data: ranking } = await supabase.rpc("ranking_periodo", { p_inicio: s.data_inicio, p_fim: s.data_fim })
        const primeiro = (ranking ?? []).find((item) => item.posicao === 1 && item.pontos > 0)
        if (primeiro) campeoes[s.id] = primeiro
      }),
  )

  let podio = []
  if (atual) {
    const { data: rankingAtual } = await supabase.rpc("ranking_periodo", {
      p_inicio: atual.data_inicio,
      p_fim: atual.data_fim,
    })
    podio = (rankingAtual ?? []).filter((item) => item.posicao <= 3 && item.pontos > 0)
  }

  const totalDias = atual ? Math.max(1, diasEntre(atual.data_inicio, atual.data_fim)) : 1
  const diasRestantes = atual ? Math.max(0, diasEntre(hoje, atual.data_fim)) : 0
  const progresso = atual ? Math.min(100, Math.round(((totalDias - diasRestantes) / totalDias) * 100)) : 0
  const soPassados = outros.every((s) => situacao(s, hoje) === "encerrado")

  return (
    <CascaApp
      eyebrow="Configurações"
      titulo="Semestre letivo"
      descricao={
        atual
          ? "Defina o ciclo atual. Ao encerrar, o pódio é publicado e o ranking reinicia."
          : "Nenhum semestre em andamento. Cadastre o próximo para o ranking voltar a contar."
      }
      voltarMobile="/mais"
      acoes={
        <>
          {atual && (
            <Botao variante="secundario" href="/semestres/novo" icone={IconePlus}>
              Novo semestre
            </Botao>
          )}
          <Botao type="submit" form={FORMULARIO} icone={atual ? <IconeCheck tamanho={22} /> : IconePlus}>
            {atual ? "Salvar configurações" : "Cadastrar semestre"}
          </Botao>
        </>
      }
    >
      {erroDeAcao && <Aviso>{erroDeAcao}</Aviso>}
      {error && <Aviso>Erro ao carregar os semestres: {error.message}</Aviso>}
      {foraDeSemestre > 0 && (
        <Aviso tipo="alerta">
          Existem lançamentos com data fora de qualquer semestre cadastrado. Eles não entram no ranking de nenhum
          período.
        </Aviso>
      )}

      <div className="flex flex-col gap-4 lg:gap-5 3xl:grid 3xl:grid-cols-[924fr_470fr] 3xl:items-stretch 3xl:gap-[29px]">
        {atual && (
          <section className="order-1 flex flex-col gap-4 rounded-2xl bg-pet-escuro p-4 text-pet-branco 3xl:order-2 lg:gap-5 lg:rounded-[20px] lg:p-8">
            <span className="hidden size-14 items-center justify-center rounded-full bg-pet-destaque-2 text-pet-escuro lg:flex">
              <IconeTrophy tamanho={26} />
            </span>
            <div className="flex items-center justify-between gap-3 lg:hidden">
              <p className="text-[13px] font-extrabold tracking-[0.12em] text-pet-destaque-1 uppercase">
                Semestre atual
              </p>
              <p className="text-[14px] font-medium opacity-80">
                {diasRestantes} {diasRestantes === 1 ? "dia restante" : "dias restantes"}
              </p>
            </div>
            <p className="text-[38px] leading-none font-extrabold lg:hidden">{atual.nome}</p>
            <p className="text-[15px] font-bold lg:hidden">{periodoCurto(atual.data_inicio, atual.data_fim)}</p>
            <div className="h-2 overflow-hidden rounded-full bg-pet-branco/15 lg:hidden">
              <div className="barra-animada h-full rounded-full bg-pet-destaque-2" style={{ width: `${progresso}%` }} />
            </div>
            <div className="hidden flex-col gap-2 lg:flex">
              <h2 className="text-[26px] font-bold">Encerramento oficial</h2>
              <p className="text-[16px] font-medium opacity-80">
                Congela o ranking de {atual.nome}
                {atual.publicar_podio ? ", publica o pódio final" : ""} e inicia um novo ciclo com pontuação zerada.
              </p>
            </div>
            <dl className="hidden flex-col gap-2 rounded-xl bg-pet-branco/8 p-4 text-[15px] lg:flex">
              <div className="flex justify-between gap-3">
                <dt className="opacity-75">Término previsto</dt>
                <dd className="font-bold">{dataComAno(atual.data_fim)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="opacity-75">Dias restantes</dt>
                <dd className="font-bold">{diasRestantes}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="opacity-75">Solicitações pendentes</dt>
                <dd className="font-bold">{pendentes ?? 0}</dd>
              </div>
            </dl>
            <div className="mt-auto">
              <EncerrarSemestre semestre={atual} podio={podio} pendentes={pendentes ?? 0} />
            </div>
          </section>
        )}

        <form
          id={FORMULARIO}
          action={atual ? editarSemestre.bind(null, atual.id) : criarSemestre}
          className={`order-2 flex flex-col gap-4 rounded-2xl bg-pet-branco p-4 text-pet-escuro shadow-card 3xl:order-1 lg:gap-5 lg:rounded-[20px] lg:p-8 ${
            atual ? "" : "3xl:col-span-2"
          }`}
        >
          <h2 className="hidden text-[26px] font-bold lg:block">
            {atual ? "Período vigente" : "Nenhum semestre em andamento"}
          </h2>
          <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
            <div className={atual ? "hidden lg:block" : ""}>
              <Campo
                rotulo="Semestre *"
                name="nome"
                type="text"
                required
                maxLength={50}
                defaultValue={atual?.nome ?? ""}
                placeholder={atual ? "Ex.: 2026.2" : "Ex.: 2027.1"}
              />
            </div>
            <div className="grid grid-cols-2 gap-3 lg:contents">
              <Campo
                rotulo="Início *"
                name="data_inicio"
                type="date"
                required
                defaultValue={atual?.data_inicio ?? ""}
              />
              <Campo rotulo="Término *" name="data_fim" type="date" required defaultValue={atual?.data_fim ?? ""} />
            </div>
          </div>
          {atual && (
            <>
              <input type="hidden" name="configuracoes" value="1" />
              <InterruptorCampo
                name="zerar_ranking"
                rotulo="Zerar o ranking ao iniciar novo semestre"
                descricao="A pontuação do novo ciclo começa em 0; o histórico fica preservado."
                defaultChecked={atual.zerar_ranking}
              />
              <InterruptorCampo
                name="publicar_podio"
                rotulo="Publicar pódio final aos membros"
                descricao="Exibe os 3 primeiros colocados após o término do período."
                defaultChecked={atual.publicar_podio}
              />
              <InterruptorCampo
                name="lembrar_membros"
                rotulo="Lembrar membros 7 dias antes do fim"
                descricao="Envia uma notificação no sistema para consultarem a posição no ranking."
                defaultChecked={atual.lembrar_membros}
              />
            </>
          )}
          <Botao
            type="submit"
            variante="secundario"
            icone={<IconeCheck tamanho={22} />}
            larguraTotal
            className="lg:hidden"
          >
            {atual ? "Salvar configurações" : "Cadastrar semestre"}
          </Botao>
        </form>
      </div>

      {atual && (
        <Link
          href="/semestres/novo"
          className={`self-center rounded-lg text-[14px] font-semibold underline underline-offset-2 opacity-75 lg:hidden ${HOVER} ${FOCO}`}
        >
          Cadastrar novo semestre
        </Link>
      )}

      {outros.length > 0 ? (
        <section className="overflow-hidden rounded-2xl bg-pet-branco text-pet-escuro shadow-card lg:rounded-[20px]">
          <header className="flex flex-col gap-1 px-4 pt-4 pb-3 lg:px-8 lg:py-6">
            <p className="text-[12px] font-extrabold tracking-[0.12em] uppercase opacity-70 lg:text-[14px]">
              Histórico
            </p>
            <h2 className="text-[20px] font-bold lg:text-[26px]">
              {soPassados ? "Semestres anteriores" : "Outros semestres"}
            </h2>
          </header>

          <ul className="lg:hidden">
            {outros.map((s) => {
              const valor = situacao(s, hoje)
              const campeao = campeoes[s.id]
              return (
                <li key={s.id} className="flex items-center gap-3 border-t border-pet-cinza-claro px-4 py-3">
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <p className="text-[16px] font-bold">{s.nome}</p>
                      <BadgeSituacao valor={valor} />
                    </div>
                    <p className="text-[13px] font-medium opacity-70">{periodoCurto(s.data_inicio, s.data_fim)}</p>
                    {campeao && (
                      <p className="text-[13px] font-medium opacity-70">
                        Campeão: {nomeParaExibir(campeao)} · {numero(campeao.pontos)} pts
                      </p>
                    )}
                  </div>
                  <AcoesSemestre semestre={s} futuro={valor === "futuro"} />
                </li>
              )
            })}
          </ul>

          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full">
              <thead className="bg-pet-destaque-1 text-left">
                <tr>
                  <th className="py-5 pr-4 pl-8 text-table-head uppercase">Semestre</th>
                  <th className="hidden py-5 pr-4 3xl:table-cell text-table-head uppercase">Período</th>
                  <th className="py-5 pr-4 text-table-head uppercase min-w-[240px]">Campeão</th>
                  <th className="py-5 pr-4 text-table-head uppercase min-w-[90px]">Pontos</th>
                  <th className="py-5 pr-4 text-table-head uppercase">Status</th>
                  <th className="py-5 pr-8 text-table-head uppercase">Ações</th>
                </tr>
              </thead>
              <tbody>
                {outros.map((s) => {
                  const valor = situacao(s, hoje)
                  const campeao = campeoes[s.id]
                  return (
                    <tr key={s.id} className="transition-colors duration-[120ms] hover:bg-pet-destaque-1/6 border-b-[1.5px] border-pet-cinza-claro">
                      <td className="py-3 pr-4 pl-8 text-[18px] font-bold">{s.nome}</td>
                      <td className="hidden py-3 pr-4 3xl:table-cell text-[18px] font-medium">
                        {periodoCurto(s.data_inicio, s.data_fim)}
                      </td>
                      <td className="py-3 pr-4">
                        {campeao ? (
                          <div className="flex items-center gap-3">
                            <Avatar nome={nomeParaExibir(campeao)} tamanho={36} />
                            <span className="min-w-0 text-[18px] font-bold">{nomeParaExibir(campeao)}</span>
                          </div>
                        ) : (
                          <span className="text-[16px] font-medium opacity-70">—</span>
                        )}
                      </td>
                      <td className="py-3 pr-4 text-[18px] font-bold whitespace-nowrap">
                        {campeao ? `${numero(campeao.pontos)} pts` : "—"}
                      </td>
                      <td className="py-3 pr-4">
                        <BadgeSituacao valor={valor} />
                      </td>
                      <td className="py-3 pr-8">
                        <AcoesSemestre semestre={s} futuro={valor === "futuro"} />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        !atual && !error && <EstadoVazio icone={IconeCalendar} titulo="Nenhum semestre cadastrado ainda" />
      )}
    </CascaApp>
  )
}
