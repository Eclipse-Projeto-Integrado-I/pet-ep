import { redirect } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { logout } from "./login/actions"

export default async function HomePage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const { data: perfil } = await supabase
    .from("perfis")
    .select("email, papel, status")
    .eq("id", user.id)
    .single()

  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-8">
      <div className="max-w-sm text-center">
        <p className="text-sm text-[#8892A6]">PET-EP Gamifica</p>
        <h1 className="mt-3 font-bold text-3xl text-[#12192B]">
          Bem-vindo(a)
        </h1>
        <p className="mt-4 text-[#8892A6]">
          {perfil?.email}
        </p>
        <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-gray-200 px-4 py-1.5 text-sm text-[#12192B]">
          <span className="w-2 h-2 rounded-full bg-[#E8A33D]" />
          {perfil?.papel === "coordenador" ? "Coordenador" : "Membro"} · {perfil?.status}
        </div>

        {perfil?.papel === "coordenador" && (
          <div className="mt-6 flex flex-col gap-3">
            <Link
              href="/membros"
              className="rounded-lg bg-[#12192B] text-white font-medium px-5 py-2.5 hover:bg-[#1c2740] transition-colors"
            >
              Gerenciar membros
            </Link>
            <Link
              href="/atividades"
              className="rounded-lg border border-[#12192B] text-[#12192B] font-medium px-5 py-2.5 hover:bg-gray-50 transition-colors"
            >
              Gerenciar atividades
            </Link>
            <Link
              href="/semestres"
              className="rounded-lg bg-[#12192B] text-white font-medium px-5 py-2.5 hover:opacity-90 transition-opacity"
            >
              Semestres
            </Link>
            <Link
              href="/lancamentos"
              className="rounded-lg border border-[#12192B] text-[#12192B] font-medium px-5 py-2.5 hover:bg-gray-50 transition-colors"
            >
              Gerenciar lançamentos
            </Link>
            <Link
              href="/conquistas"
              className="rounded-lg bg-[#12192B] text-white font-medium px-5 py-2.5 hover:opacity-90 transition-opacity"
            >
              Conquistas
            </Link>
          </div>
        )}
        {perfil?.papel === "membro" && (
          <div className="mt-6 flex flex-col gap-3">
            <Link
              href="/extrato"
              className="rounded-lg bg-[#12192B] text-white font-medium px-5 py-2.5 hover:bg-[#1c2740] transition-colors"
            >
              Meu extrato
            </Link>
          </div>
        )}
        <div className="mt-3 flex flex-col gap-3">
          <Link
            href="/ranking"
            className="rounded-lg border border-[#12192B] text-[#12192B] font-medium px-5 py-2.5 hover:bg-gray-50 transition-colors"
          >
            Painel de Líderes
          </Link>
          <Link
            href="/podio"
            className="rounded-lg border border-[#12192B] text-[#12192B] font-medium px-5 py-2.5 hover:bg-gray-50 transition-colors"
          >
            Pódio do Semestre
          </Link>
        </div>


        <form action={logout} className="mt-4">
          <button
            type="submit"
            className="text-sm text-[#8892A6] hover:text-[#12192B] underline underline-offset-2 transition-colors"
          >
            Sair
          </button>
        </form>
      </div>
    </div>
  )
}