import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import CascaApp from "@/components/navegacao/casca-app"
import Aviso from "@/components/ui/aviso"
import Botao from "@/components/ui/botao"
import CardIndicador from "@/components/ui/card-indicador"
import EstadoVazio from "@/components/ui/estado-vazio"
import Medalha from "@/components/medalha"
import { FOCO, HOVER } from "@/components/ui/estados-interacao"
import { IconeAward, IconeEdit, IconePlus, IconeSparkles, IconeTrophy, IconeUsers } from "@/components/icones"
import { numero } from "@/components/formatos"
import { alterarStatusConquista } from "./actions"
import InterruptorStatus from "./interruptor-status"

function textoMembros(quantidade) {
  return `${quantidade} ${quantidade === 1 ? "membro conquistou" : "membros conquistaram"}`
}

export default async function ConquistasPage({ searchParams }) {
  const { erro: erroDeAcao } = await searchParams

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const [{ data, error }, { data: membrosAtivos }, { data: lancamentos }] = await Promise.all([
    supabase
      .from("conquistas")
      .select("id, nome, descricao, pontos_meta, cor, status")
      .order("pontos_meta", { ascending: true })
      .order("nome", { ascending: true }),
    supabase.from("perfis").select("id").eq("papel", "membro").eq("status", "ativo"),
    supabase.from("lancamentos").select("membro_id, pontos").is("excluido_em", null),
  ])

  const conquistas = data ?? []
  const ativas = conquistas.filter((c) => c.status === "ativa")

  const totais = {}
  for (const membro of membrosAtivos ?? []) totais[membro.id] = 0
  for (const l of lancamentos ?? []) {
    if (l.membro_id in totais) totais[l.membro_id] += l.pontos
  }
  const listaTotais = Object.values(totais)

  const conquistaram = {}
  for (const conquista of conquistas) {
    conquistaram[conquista.id] = listaTotais.filter((total) => total >= conquista.pontos_meta).length
  }

  const desbloqueios = ativas.reduce((soma, c) => soma + conquistaram[c.id], 0)
  const maisComum = ativas.reduce(
    (melhor, c) => (melhor === null || conquistaram[c.id] > conquistaram[melhor.id] ? c : melhor),
    null
  )

  return (
    <CascaApp
      eyebrow="Gamificação"
      titulo="Conquistas e badges"
      descricao="Configure metas que reconhecem a evolução dos PETianos. Os badges são concedidos automaticamente."
      voltarMobile="/mais"
      acoes={
        <Botao href="/conquistas/novo" icone={IconePlus}>
          Nova conquista
        </Botao>
      }
    >
      {erroDeAcao && <Aviso>{erroDeAcao}</Aviso>}
      {error && <Aviso>Erro ao carregar as conquistas: {error.message}</Aviso>}

      <div className="hidden grid-cols-3 gap-5 min-[1600px]:gap-[29px] lg:grid">
        <CardIndicador rotulo="Badges ativos" valor={numero(ativas.length)} icone={IconeAward} />
        <CardIndicador rotulo="Conquistas desbloqueadas" valor={numero(desbloqueios)} icone={IconeTrophy} />
        {maisComum && conquistaram[maisComum.id] > 0 ? (
          <CardIndicador
            rotulo="Badge mais comum"
            valor={
              <span className="text-h2 whitespace-nowrap">
                {numero(conquistaram[maisComum.id])} {conquistaram[maisComum.id] === 1 ? "membro" : "membros"}
              </span>
            }
            nota={maisComum.nome}
            icone={IconeSparkles}
          />
        ) : (
          <div />
        )}
      </div>

      <div className="flex items-center gap-[10px] lg:hidden">
        <p className="flex-1 text-[14px] font-semibold opacity-75">
          {ativas.length} {ativas.length === 1 ? "badge" : "badges"} · {desbloqueios}{" "}
          {desbloqueios === 1 ? "desbloqueio" : "desbloqueios"}
        </p>
        <Link
          href="/conquistas/novo"
          className={`inline-flex items-center gap-[10px] rounded-full bg-pet-destaque-2 px-4 py-[10px] text-[15px] font-bold text-pet-escuro ${HOVER} ${FOCO}`}
        >
          <IconePlus tamanho={22} />
          Nova
        </Link>
      </div>

      {!error && conquistas.length === 0 && (
        <EstadoVazio icone={IconeAward} titulo="Nenhuma conquista cadastrada ainda" />
      )}

      {conquistas.length > 0 && (
        <>
          <ul className="overflow-hidden rounded-2xl bg-pet-branco text-pet-escuro shadow-card lg:hidden">
            {conquistas.map((conquista) => {
              const ativa = conquista.status === "ativa"
              return (
                <li key={conquista.id} className="flex items-center gap-3 border-b border-pet-cinza-claro px-[14px] py-3 last:border-b-0">
                  <Link href={`/conquistas/${conquista.id}/editar`} className={`flex min-w-0 flex-1 items-center gap-3 rounded-lg ${FOCO}`}>
                    <Medalha cor={conquista.cor} conquistada={ativa} tamanho={40} />
                    <span className="flex min-w-0 flex-col gap-[2px]">
                      <span className="text-[15px] font-bold">{conquista.nome}</span>
                      <span className="text-[12px] font-medium opacity-65">
                        Meta: {numero(conquista.pontos_meta)} pts · {conquistaram[conquista.id]}{" "}
                        {conquistaram[conquista.id] === 1 ? "membro" : "membros"}
                        {!ativa && " · Inativa"}
                      </span>
                    </span>
                  </Link>
                  <InterruptorStatus
                    ativa={ativa}
                    nome={conquista.nome}
                    action={alterarStatusConquista.bind(null, conquista.id, ativa ? "inativa" : "ativa")}
                  />
                </li>
              )
            })}
          </ul>
          <p className="text-center text-[13px] font-medium opacity-65 lg:hidden">
            O botão liga e desliga a concessão automática do badge.
          </p>

          <ul className="hidden grid-cols-3 gap-5 min-[1600px]:gap-[29px] lg:grid">
            {conquistas.map((conquista) => {
              const ativa = conquista.status === "ativa"
              return (
                <li key={conquista.id} className="flex flex-col gap-4 rounded-[20px] bg-pet-branco p-6 text-pet-escuro shadow-card">
                  <div className="flex items-center gap-4">
                    <Medalha cor={conquista.cor} conquistada={ativa} tamanho={56} />
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <p className="text-[22px] font-bold">{conquista.nome}</p>
                      <p className="text-[15px] font-medium opacity-65">
                        Meta: {numero(conquista.pontos_meta)} pts{!ativa && " · Inativa"}
                      </p>
                    </div>
                    <Link
                      href={`/conquistas/${conquista.id}/editar`}
                      aria-label={`Editar ${conquista.nome}`}
                      className={`flex size-11 shrink-0 items-center justify-center rounded-xl bg-pet-destaque-1/15 ${HOVER} ${FOCO}`}
                    >
                      <IconeEdit tamanho={22} />
                    </Link>
                  </div>
                  <div className="flex items-center gap-2 border-t-[1.5px] border-pet-cinza-claro pt-4">
                    <IconeUsers tamanho={20} />
                    <span className="flex-1 text-[15px] font-medium opacity-75">{textoMembros(conquistaram[conquista.id])}</span>
                    <span className="text-[14px] font-semibold opacity-65">{ativa ? "Ativa" : "Inativa"}</span>
                    <InterruptorStatus
                      ativa={ativa}
                      nome={conquista.nome}
                      action={alterarStatusConquista.bind(null, conquista.id, ativa ? "inativa" : "ativa")}
                    />
                  </div>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </CascaApp>
  )
}
