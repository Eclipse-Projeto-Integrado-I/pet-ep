import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import Avatar from "@/components/ui/avatar"
import { FOCO } from "@/components/ui/estados-interacao"
import Sidebar from "./sidebar"
import TopoMobile from "./topo-mobile"
import BarraAbas from "./barra-abas"
import { nomeParaExibir } from "@/components/formatos"

export default async function CascaApp({
  eyebrow,
  titulo,
  tituloMobile,
  descricao,
  acoes,
  topoMobile = "titulo",
  voltarMobile,
  acaoTituloMobile,
  children,
}) {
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

  const nome = nomeParaExibir(perfil)
  const papel = perfil?.papel

  return (
    <div className="flex min-h-screen w-full md:grid md:grid-cols-[355px_1fr]">
      <Sidebar nome={nome} papel={papel} />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopoMobile
          nome={nome}
          variante={topoMobile}
          eyebrow={eyebrow}
          titulo={tituloMobile ?? titulo}
          descricao={descricao}
          voltar={voltarMobile}
          acaoTitulo={acaoTituloMobile}
        />

        <main className="flex w-full flex-col gap-4 px-4 pt-[50px] pb-[110px] md:max-w-[1565px] md:gap-7 md:pt-11 md:pr-16 md:pb-11 md:pl-[78px]">
          <header className="hidden items-center gap-6 md:flex">
            <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
              {eyebrow && (
                <p className="text-[15px] font-extrabold tracking-[0.12em] uppercase opacity-60">
                  {eyebrow}
                </p>
              )}
              <h1 className="text-h1">{titulo}</h1>
              {descricao && <p className="text-[20px] font-medium opacity-72">{descricao}</p>}
            </div>
            {acoes}
            <Link href="/perfil" aria-label="Meu perfil" className={`rounded-full ${FOCO}`}>
              <Avatar nome={nome} tamanho={64} />
            </Link>
          </header>

          {children}
        </main>
      </div>

      <BarraAbas papel={papel} />
    </div>
  )
}