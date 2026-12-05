import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import Avatar from "@/components/ui/avatar"
import { FOCO } from "@/components/ui/estados-interacao"
import Sidebar from "./sidebar"
import TopoMobile from "./topo-mobile"
import BarraAbas from "./barra-abas"

// Esqueleto de toda tela logada (handoff §10.2):
//   Desktop: grid [sidebar 355px | conteúdo]. O conteúdo começa a 78px da
//            sidebar e 44px do topo, até 1423px de largura, com 28px entre blocos.
//            O cabeçalho (eyebrow, título, descrição, ações e avatar) fica no topo.
//   Mobile:  topo escuro fixo, conteúdo rolando (margens de 16px) e barra de
//            abas fixa embaixo.
//
// Uso em uma página:
//   <CascaApp eyebrow="Gestão do grupo" titulo="Membros PET"
//     descricao="Cadastre, edite e desative membros."
//     acoes={<Botao href="/membros/novo" icone={IconePlus}>Cadastrar membro</Botao>}>
//     …conteúdo da tela…
//   </CascaApp>
//
// topoMobile="saudacao" usa o topo grande do Início (eyebrow + título + descrição).
// As `acoes` só aparecem no desktop; no mobile cada tela põe as suas no conteúdo.
export default async function CascaApp({
  eyebrow,
  titulo,
  descricao,
  acoes,
  topoMobile = "titulo",
  children,
}) {
  // Mesma consulta que o /extrato já usa para os dados do usuário logado.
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

  const nome = perfil?.nome || perfil?.email || ""
  const papel = perfil?.papel

  return (
    <div className="flex min-h-screen w-full md:grid md:grid-cols-[355px_1fr]">
      <Sidebar nome={nome} papel={papel} />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopoMobile
          nome={nome}
          variante={topoMobile}
          eyebrow={eyebrow}
          titulo={titulo}
          descricao={descricao}
        />

        <main className="flex w-full flex-col gap-4 px-4 pt-[50px] pb-[110px] md:max-w-[1565px] md:gap-7 md:pt-11 md:pr-16 md:pb-11 md:pl-[78px]">
          {/* Cabeçalho do desktop */}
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
