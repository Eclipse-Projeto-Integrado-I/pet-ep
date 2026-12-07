import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import CascaApp from "@/components/navegacao/casca-app"
import Aviso from "@/components/ui/aviso"
import EstadoVazio from "@/components/ui/estado-vazio"
import { FOCO, HOVER } from "@/components/ui/estados-interacao"
import {
  IconeAlert,
  IconeAward,
  IconeBell,
  IconeCheck,
  IconeClock,
  IconeClose,
  IconeInbox,
  IconePlus,
  IconeUsers,
} from "@/components/icones"
import { dataCurta, diaDoMomento, diasEntre, hojeEmFortaleza } from "@/components/formatos"
import { marcarTodasLidas } from "./actions"

const VISUAL = {
  lancamento: { icone: IconePlus, fundo: "bg-pet-destaque-1 text-pet-escuro" },
  penalidade: { icone: IconeAlert, fundo: "bg-pet-erro text-pet-branco" },
  solicitacao_aprovada: { icone: IconeCheck, fundo: "bg-pet-sucesso text-pet-branco" },
  solicitacao_rejeitada: { icone: IconeClose, fundo: "bg-pet-erro text-pet-branco" },
  solicitacao_nova: { icone: IconeInbox, fundo: "bg-pet-destaque-2 text-pet-escuro" },
  conquista: { icone: IconeAward, fundo: "bg-pet-destaque-2 text-pet-escuro" },
  membro_status: { icone: IconeUsers, fundo: "bg-pet-escuro text-pet-branco" },
}
const PADRAO = { icone: IconeClock, fundo: "bg-pet-escuro text-pet-branco" }

function quando(momento, hoje) {
  const dia = diaDoMomento(momento)
  const dias = diasEntre(dia, hoje)
  if (dias === 0) return "hoje"
  if (dias === 1) return "ontem"
  return dataCurta(dia)
}

export default async function NotificacoesPage({ searchParams }) {
  const sp = await searchParams
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const { data, error } = await supabase
    .from("notificacoes")
    .select("id, criado_em, tipo, titulo, detalhe, link, lida_em")
    .eq("usuario_id", user.id)
    .order("criado_em", { ascending: false })
    .limit(50)

  const notificacoes = data ?? []
  const naoLidas = notificacoes.filter((n) => !n.lida_em).length
  const hoje = hojeEmFortaleza()

  return (
    <CascaApp
      eyebrow="Avisos"
      titulo="Notificações"
      descricao="Novidades sobre seus pontos, conquistas e prazos."
      voltarMobile="/"
    >
      {sp?.erro && <Aviso>{sp.erro}</Aviso>}
      {error && <Aviso>Erro ao carregar as notificações: {error.message}</Aviso>}

      <div className="flex items-center gap-3">
        <p className="flex-1 text-[14px] font-semibold opacity-75 lg:text-[17px]">
          {naoLidas === 0 ? "Nenhuma não lida" : `${naoLidas} ${naoLidas === 1 ? "não lida" : "não lidas"}`}
        </p>
        {naoLidas > 0 && (
          <form action={marcarTodasLidas}>
            <button
              type="submit"
              className={`rounded text-[14px] font-bold underline underline-offset-4 lg:text-[17px] ${HOVER} ${FOCO}`}
            >
              Marcar todas como lidas
            </button>
          </form>
        )}
      </div>

      {notificacoes.length === 0 && !error ? (
        <EstadoVazio icone={IconeBell} titulo="Nenhuma notificação por enquanto" />
      ) : (
        <ul className="overflow-hidden rounded-2xl bg-pet-branco text-pet-escuro shadow-card lg:rounded-[20px]">
          {notificacoes.map((n) => {
            const { icone: Icone, fundo } = VISUAL[n.tipo] ?? PADRAO
            const conteudo = (
              <>
                <span className={`flex size-9 shrink-0 items-center justify-center rounded-full lg:size-11 ${fundo}`}>
                  <Icone tamanho={20} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                  <span className="text-[15px] font-bold lg:text-[18px]">{n.titulo}</span>
                  <span className="text-[12px] font-medium opacity-70 lg:text-[15px]">
                    {n.detalhe ? `${n.detalhe} · ` : ""}
                    {quando(n.criado_em, hoje)}
                  </span>
                </span>
                {!n.lida_em && (
                  <span
                    aria-label="Não lida"
                    className="mt-1 size-2 shrink-0 self-start rounded-full bg-pet-destaque-1"
                  />
                )}
              </>
            )
            const classe = "flex items-center gap-3 px-4 py-3 lg:gap-4 lg:px-6 lg:py-4"
            return (
              <li key={n.id} className="border-b border-pet-cinza-claro last:border-b-0">
                {n.link ? (
                  <Link href={n.link} className={`${classe} ${HOVER} ${FOCO}`}>
                    {conteudo}
                  </Link>
                ) : (
                  <div className={classe}>{conteudo}</div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </CascaApp>
  )
}
