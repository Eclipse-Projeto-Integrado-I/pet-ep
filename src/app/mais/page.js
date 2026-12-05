import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import CascaApp from "@/components/navegacao/casca-app"
import { rotuloPapel } from "@/components/navegacao/itens-menu"
import Avatar from "@/components/ui/avatar"
import { FOCO } from "@/components/ui/estados-interacao"
import { logout } from "@/app/login/actions"
import {
  IconeAward,
  IconeCalendar,
  IconeChevron,
  IconeFile,
  IconeLogout,
  IconePlus,
  IconeUsers,
} from "@/components/icones"

// "Mais opções" do coordenador no mobile (Figma: "Mobile — Coordenador: Mais", 168:3758).
// Só leituras com consultas que já existem no projeto (handoff §0.10).
// O item "Notificações" fica escondido até haver back-end (§0.13).
export default async function MaisPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const { data: perfil } = await supabase
    .from("perfis")
    .select("nome, email, papel")
    .eq("id", user.id)
    .single()

  // A tela é só do coordenador (no Figma ela só existe para ele).
  if (perfil?.papel !== "coordenador") {
    redirect("/")
  }

  // "Hoje" no fuso de Fortaleza, como no /ranking.
  const hoje = new Date().toLocaleDateString("en-CA", { timeZone: "America/Fortaleza" })

  const [membros, atividades, conquistas, semestres] = await Promise.all([
    supabase
      .from("perfis")
      .select("id", { count: "exact", head: true })
      .eq("papel", "membro")
      .eq("status", "ativo"),
    supabase
      .from("atividades")
      .select("id", { count: "exact", head: true })
      .eq("status", "ativo"),
    supabase
      .from("conquistas")
      .select("id", { count: "exact", head: true })
      .eq("status", "ativa"),
    // Semestre em andamento: mesma regra do /ranking.
    supabase
      .from("semestres")
      .select("id, nome, data_inicio, data_fim")
      .lte("data_inicio", hoje)
      .order("data_inicio", { ascending: false }),
  ])

  const semestreAtual = (semestres.data ?? []).find((s) => s.data_fim >= hoje)

  // Se uma contagem falhar, o número simplesmente não aparece.
  const itens = [
    {
      rotulo: "Membros",
      href: "/membros",
      icone: IconeUsers,
      detalhe: membros.count != null ? `${membros.count} ${membros.count === 1 ? "ativo" : "ativos"}` : null,
    },
    {
      rotulo: "Atividades",
      href: "/atividades",
      icone: IconeFile,
      detalhe: atividades.count != null ? `${atividades.count} ${atividades.count === 1 ? "tipo" : "tipos"}` : null,
    },
    {
      rotulo: "Lançamento em lote",
      href: "/lancamentos/novo",
      icone: IconePlus,
      detalhe: "Vários PETianos",
    },
    {
      rotulo: "Conquistas",
      href: "/conquistas",
      icone: IconeAward,
      detalhe: conquistas.count != null ? `${conquistas.count} ${conquistas.count === 1 ? "badge" : "badges"}` : null,
    },
    {
      rotulo: "Semestre letivo",
      href: "/semestres",
      icone: IconeCalendar,
      detalhe: semestreAtual?.nome ?? null,
    },
  ]

  const nome = perfil?.nome || perfil?.email || ""

  return (
    <CascaApp titulo="Mais opções">
      {/* Perfil */}
      <Link
        href="/perfil"
        className={`flex items-center gap-3 rounded-2xl bg-pet-branco p-[14px] text-pet-escuro shadow-card ${FOCO}`}
      >
        <Avatar nome={nome} />
        <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
          <span className="truncate text-[16px] font-bold">{nome}</span>
          <span className="truncate text-[13px] font-medium opacity-65">{rotuloPapel(perfil?.papel)}</span>
        </span>
        <IconeChevron tamanho={20} />
      </Link>

      <h2 className="text-[18px] font-bold">Gestão</h2>

      {/* Menu */}
      <nav aria-label="Gestão" className="flex flex-col overflow-hidden rounded-2xl bg-pet-branco text-pet-escuro shadow-card">
        {itens.map((item) => {
          const Icone = item.icone
          return (
            <Link
              key={item.rotulo}
              href={item.href}
              className={`flex items-center gap-3 border-b border-pet-cinza-claro px-4 py-[14px] last:border-b-0 ${FOCO}`}
            >
              <Icone tamanho={22} />
              <span className="flex-1 text-[15px] font-semibold">{item.rotulo}</span>
              {item.detalhe && (
                <span className="text-[13px] font-medium whitespace-nowrap opacity-60">{item.detalhe}</span>
              )}
              <IconeChevron tamanho={18} />
            </Link>
          )
        })}
      </nav>

      {/* Sair */}
      <form action={logout}>
        <button
          type="submit"
          className={`flex w-full items-center justify-center gap-[10px] rounded-[14px] border-[1.5px] border-pet-erro bg-pet-branco p-[14px] text-[15px] font-bold text-pet-erro ${FOCO}`}
        >
          <IconeLogout tamanho={20} />
          Sair da conta
        </button>
      </form>
    </CascaApp>
  )
}