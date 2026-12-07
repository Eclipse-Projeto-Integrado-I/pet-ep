import { Suspense } from "react"
import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import Avatar from "@/components/ui/avatar"
import ToastOk from "@/components/ui/toast-ok"
import { FOCO } from "@/components/ui/estados-interacao"
import Sidebar from "./sidebar"
import TopoMobile from "./topo-mobile"
import BarraAbas from "./barra-abas"
import Sino from "./sino"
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

  const { data: perfil } = await supabase.from("perfis").select("nome, email, papel").eq("id", user.id).single()

  const nome = nomeParaExibir(perfil)
  const papel = perfil?.papel

  await supabase.rpc("gerar_lembretes")
  const { count: naoLidas } = await supabase
    .from("notificacoes")
    .select("id", { count: "exact", head: true })
    .eq("usuario_id", user.id)
    .is("lida_em", null)

  let pendentes = 0
  if (papel === "coordenador") {
    const { count } = await supabase
      .from("solicitacoes_ajuste")
      .select("id", { count: "exact", head: true })
      .eq("status", "pendente")
    pendentes = count ?? 0
  }

  return (
    <div className="flex min-h-screen w-full lg:grid lg:grid-cols-[auto_1fr]">
      <Sidebar nome={nome} papel={papel} pendentes={pendentes} />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopoMobile
          nome={nome}
          variante={topoMobile}
          eyebrow={eyebrow}
          titulo={tituloMobile ?? titulo}
          descricao={descricao}
          voltar={voltarMobile}
          acaoTitulo={acaoTituloMobile}
          naoLidas={naoLidas ?? 0}
        />

        <main className="flex w-full flex-col gap-4 px-4 pt-[50px] pb-[110px] lg:max-w-[1565px] lg:gap-6 lg:px-8 lg:pt-10 lg:pb-10 xl:px-10 3xl:gap-7 3xl:pt-11 3xl:pr-16 3xl:pb-11 3xl:pl-[78px]">
          <header className="hidden flex-wrap items-center gap-x-6 gap-y-4 lg:flex">
            <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-[6px]">
              {eyebrow && (
                <p className="text-[15px] font-extrabold tracking-[0.12em] uppercase opacity-70">{eyebrow}</p>
              )}
              <h1 className="text-h1">{titulo}</h1>
              {descricao && <p className="text-[20px] font-medium opacity-72">{descricao}</p>}
            </div>
            <div className="ml-auto flex shrink-0 items-center gap-4">
              {acoes}
              <Sino naoLidas={naoLidas ?? 0} variante="desktop" />
              <Link href="/perfil" aria-label="Meu perfil" className={`rounded-full ${FOCO}`}>
                <Avatar nome={nome} tamanho={64} />
              </Link>
            </div>
          </header>

          {children}
          <Suspense>
            <ToastOk />
          </Suspense>
        </main>
      </div>

      <BarraAbas papel={papel} pendentes={pendentes} />
    </div>
  )
}
