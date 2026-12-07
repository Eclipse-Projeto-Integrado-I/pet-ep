import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { limparBusca } from "@/lib/limpar-busca"
import { lerPagina, intervaloDaPagina, totalDePaginas } from "@/lib/paginacao"
import CascaApp from "@/components/navegacao/casca-app"
import Avatar from "@/components/ui/avatar"
import Badge from "@/components/ui/badge"
import Botao from "@/components/ui/botao"
import CardIndicador from "@/components/ui/card-indicador"
import EstadoVazio from "@/components/ui/estado-vazio"
import ModalConfirmacao from "@/components/ui/modal-confirmacao"
import Paginacao from "@/components/ui/paginacao"
import { FOCO, HOVER } from "@/components/ui/estados-interacao"
import {
  IconeCheck,
  IconeClock,
  IconeClose,
  IconeEdit,
  IconePlus,
  IconeSearch,
  IconeTrash,
  IconeUsers,
} from "@/components/icones"
import { dataComAno, dataCurta, hojeEmFortaleza, numero, semestreAtivo } from "@/components/formatos"
import { alternarStatusMembro } from "./actions"
import BuscaMembros from "./busca-membros"
import SheetMembro from "./sheet-membro"

const STATUS_VALIDOS = ["ativo", "inativo"]

export default async function MembrosPage({ searchParams }) {
  const params = await searchParams
  const busca = limparBusca(params?.busca)
  const status = STATUS_VALIDOS.includes(params?.status) ? params.status : ""
  const paginaPedida = lerPagina(params?.pagina)

  const supabase = await createClient()
  const hoje = hojeEmFortaleza()

  const [{ data: todos }, { data: semestres }] = await Promise.all([
    supabase.from("perfis").select("id, status, data_ingresso").eq("papel", "membro"),
    supabase
      .from("semestres")
      .select("id, nome, data_inicio, data_fim, encerrado_em")
      .lte("data_inicio", hoje)
      .order("data_inicio", { ascending: false }),
  ])

  const lista = todos ?? []
  const ativos = lista.filter((m) => m.status === "ativo").length
  const inativos = lista.filter((m) => m.status !== "ativo").length

  const semestre = semestreAtivo(semestres, hoje)
  const ingressantes = semestre
    ? lista.filter(
        (m) => m.data_ingresso && m.data_ingresso >= semestre.data_inicio && m.data_ingresso <= semestre.data_fim,
      )
    : []
  const ultimoIngresso = ingressantes
    .map((m) => m.data_ingresso)
    .sort()
    .at(-1)

  const { de, ate } = intervaloDaPagina(paginaPedida)

  let query = supabase
    .from("perfis")
    .select("id, nome, email, curso, papel, status, data_ingresso", { count: "exact" })
    .eq("papel", "membro")
    .order("nome", { ascending: true })
    .range(de, ate)

  if (busca) {
    query = query.or(`nome.ilike.%${busca}%,email.ilike.%${busca}%`)
  }
  if (status) {
    query = query.eq("status", status)
  }

  const { data: membrosBusca, count } = await query
  const membros = membrosBusca ?? []
  const total = count ?? 0
  const totalPaginas = totalDePaginas(total)

  if (paginaPedida > totalPaginas) {
    const paramsUrl = new URLSearchParams()
    if (busca) paramsUrl.set("busca", busca)
    if (status) paramsUrl.set("status", status)
    if (totalPaginas > 1) paramsUrl.set("pagina", String(totalPaginas))
    const texto = paramsUrl.toString()
    redirect(texto ? `/membros?${texto}` : "/membros")
  }

  const pontosPorMembro = {}
  const idsAtivos = membros.filter((m) => m.status === "ativo").map((m) => m.id)

  if (semestre && idsAtivos.length > 0) {
    const { data: lancamentos } = await supabase
      .from("lancamentos")
      .select("membro_id, pontos")
      .in("membro_id", idsAtivos)
      .is("excluido_em", null)
      .gte("data_execucao", semestre.data_inicio)
      .lte("data_execucao", semestre.data_fim)

    for (const l of lancamentos ?? []) {
      pontosPorMembro[l.membro_id] = (pontosPorMembro[l.membro_id] ?? 0) + l.pontos
    }
  }

  function pontosDe(membro) {
    if (membro.status !== "ativo" || !semestre) return "—"
    return `${numero(pontosPorMembro[membro.id] ?? 0)} pts`
  }

  const vazio = membros.length === 0
  const acaoLimpar = busca ? (
    <Botao
      variante="secundario"
      pequeno
      icone={<IconeClose tamanho={20} />}
      href={status ? `/membros?status=${status}` : "/membros"}
    >
      Limpar busca
    </Botao>
  ) : null
  const estadoVazio = (
    <EstadoVazio
      icone={IconeSearch}
      titulo="Nenhum membro encontrado"
      descricao={busca ? `Não há resultados para “${busca}”. Confira a grafia ou busque pelo e-mail.` : null}
      acao={acaoLimpar}
    />
  )

  return (
    <CascaApp
      eyebrow="Gestão do grupo"
      titulo="Membros PET"
      descricao="Cadastre, edite e desative membros. O histórico de pontos é sempre preservado."
      voltarMobile="/mais"
      acoes={
        <Botao href="/membros/novo" icone={IconePlus}>
          Cadastrar membro
        </Botao>
      }
    >
      <div className="hidden grid-cols-3 gap-5 3xl:gap-[29px] lg:grid">
        <CardIndicador
          rotulo="Membros ativos"
          valor={numero(ativos)}
          nota="Participando do ranking"
          icone={IconeUsers}
        />
        <CardIndicador rotulo="Inativos" valor={numero(inativos)} nota="Histórico preservado" icone={IconeClock} />
        {semestre && (
          <CardIndicador
            rotulo={`Ingressaram em ${semestre.nome}`}
            valor={numero(ingressantes.length)}
            nota={ultimoIngresso ? `Último em ${dataCurta(ultimoIngresso)}` : null}
            icone={IconePlus}
          />
        )}
      </div>

      <div className="flex items-center gap-[10px] lg:hidden">
        <p className="flex-1 text-[14px] font-semibold opacity-75">
          {ativos} {ativos === 1 ? "ativo" : "ativos"} · {inativos} {inativos === 1 ? "inativo" : "inativos"}
        </p>
        <Link
          href="/membros/novo"
          className={`inline-flex items-center gap-[10px] rounded-full bg-pet-destaque-2 px-4 py-[10px] text-[15px] font-bold text-pet-escuro ${HOVER} ${FOCO}`}
        >
          <IconePlus tamanho={22} />
          Cadastrar
        </Link>
      </div>

      <BuscaMembros variante="mobile" busca={busca} status={status} total={total} />

      {vazio ? (
        <div className="lg:hidden">{estadoVazio}</div>
      ) : (
        <>
          <ul className="overflow-hidden rounded-2xl bg-pet-branco shadow-card lg:hidden">
            {membros.map((membro) => (
              <li key={membro.id} className="border-b border-pet-cinza-claro last:border-b-0">
                <SheetMembro membro={membro} detalhe={`${membro.email} · ${pontosDe(membro)}`} />
              </li>
            ))}
          </ul>
          <p className="text-center text-[13px] font-medium opacity-70 lg:hidden">
            Toque em um membro para editar, desativar ou reativar.
          </p>
          <Paginacao
            className="lg:hidden"
            caminho="/membros"
            parametros={{ busca, status }}
            pagina={paginaPedida}
            totalPaginas={totalPaginas}
            total={total}
            rotuloItens="membros"
          />
        </>
      )}

      <section className="hidden overflow-hidden rounded-[20px] bg-pet-branco text-pet-escuro shadow-card lg:block">
        <BuscaMembros busca={busca} status={status} total={total} />

        {vazio ? (
          estadoVazio
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-pet-destaque-1 text-left">
                  <tr>
                    <th className="py-5 pr-4 pl-8 text-table-head uppercase min-w-[240px]">Membro</th>
                    <th className="hidden py-5 pr-4 3xl:table-cell text-table-head uppercase">Ingresso no PET</th>
                    <th className="py-5 pr-4 text-table-head uppercase min-w-[90px]">Pontos</th>
                    <th className="py-5 pr-4 text-table-head uppercase">Status</th>
                    <th className="py-5 pr-8 text-table-head uppercase">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {membros.map((membro) => {
                    const ativo = membro.status === "ativo"
                    return (
                      <tr key={membro.id} className="transition-colors duration-[120ms] hover:bg-pet-destaque-1/6 border-b-[1.5px] border-pet-cinza-claro">
                        <td className="py-4 pr-4 pl-8">
                          <Link
                            href={`/membros/${membro.id}`}
                            className={`flex items-center gap-3 rounded-lg ${HOVER} ${FOCO}`}
                          >
                            <Avatar nome={membro.nome} tamanho={40} />
                            <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                              <span className="text-[18px] font-bold">{membro.nome}</span>
                              <span className="truncate text-[15px] font-medium opacity-70">{membro.email}</span>
                            </span>
                          </Link>
                        </td>
                        <td className="hidden py-4 pr-4 3xl:table-cell text-[18px] font-medium">{dataComAno(membro.data_ingresso)}</td>
                        <td
                          className={`py-4 pr-4 whitespace-nowrap ${ativo ? "text-[18px] font-bold" : "text-[16px] font-medium opacity-70"}`}
                        >
                          {pontosDe(membro)}
                        </td>
                        <td className="py-4 pr-4">
                          <Badge status={ativo ? "ativo" : "inativo"} />
                        </td>
                        <td className="py-4 pr-8">
                          <div className="flex items-center gap-3">
                            <Link
                              href={`/membros/${membro.id}/editar`}
                              aria-label={`Editar ${membro.nome}`}
                              title="Editar"
                              className={`flex size-11 items-center justify-center rounded-xl bg-pet-destaque-1/15 ${HOVER} ${FOCO}`}
                            >
                              <IconeEdit tamanho={22} />
                            </Link>
                            <form action={alternarStatusMembro}>
                              <input type="hidden" name="id" value={membro.id} />
                              <input type="hidden" name="statusAtual" value={membro.status} />
                              {ativo ? (
                                <ModalConfirmacao
                                  gatilho={
                                    <>
                                      <IconeTrash tamanho={20} />
                                      Desativar
                                    </>
                                  }
                                  rotuloGatilho={`Desativar ${membro.nome}`}
                                  classeGatilho={`flex h-11 items-center gap-2 rounded-xl bg-pet-erro/15 px-3 text-[15px] font-bold text-pet-erro ${HOVER}`}
                                  eyebrow="Confirmar ação"
                                  titulo={`Desativar ${membro.nome}?`}
                                  descricao="Ele deixará de pontuar e de aparecer no ranking do semestre. Todo o histórico de pontos será mantido e o membro poderá ser reativado."
                                  aviso="Esta ação será registrada no histórico de auditoria."
                                  tipoAviso="alerta"
                                  textoConfirmar="Desativar membro"
                                  iconeConfirmar={<IconeTrash tamanho={22} />}
                                  variante="perigo"
                                  textoEnviando="Desativando..."
                                />
                              ) : (
                                <ModalConfirmacao
                                  gatilho={
                                    <>
                                      <IconeCheck tamanho={20} />
                                      Reativar
                                    </>
                                  }
                                  rotuloGatilho={`Reativar ${membro.nome}`}
                                  classeGatilho={`flex h-11 items-center gap-2 rounded-xl bg-pet-sucesso/15 px-3 text-[15px] font-bold text-pet-sucesso ${HOVER}`}
                                  eyebrow="Confirmar ação"
                                  titulo={`Reativar ${membro.nome}?`}
                                  descricao="Ele volta a pontuar e a aparecer no ranking a partir de hoje. O histórico anterior continua disponível."
                                  textoConfirmar="Reativar membro"
                                  iconeConfirmar={<IconeCheck tamanho={22} />}
                                  variante="primario"
                                  textoEnviando="Reativando..."
                                />
                              )}
                            </form>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <Paginacao
              className="px-8 py-4"
              caminho="/membros"
              parametros={{ busca, status }}
              pagina={paginaPedida}
              totalPaginas={totalPaginas}
              total={total}
              rotuloItens="membros"
            />
          </>
        )}
      </section>
    </CascaApp>
  )
}
