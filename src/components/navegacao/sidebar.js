import Image from "next/image"
import Link from "next/link"
import { IconeLogout, IconeSettings, IconeUsers } from "@/components/icones"
import Avatar from "@/components/ui/avatar"
import { FOCO } from "@/components/ui/estados-interacao"
import { logout } from "@/app/login/actions"
import MenuSidebar from "./menu-sidebar"
import { rotuloPapel } from "./itens-menu"

export default function Sidebar({ nome, papel, pendentes = 0 }) {
  const coordenador = papel === "coordenador"
  const IconePerfil = coordenador ? IconeSettings : IconeUsers

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-[88px] flex-col items-center gap-2 bg-pet-escuro pt-7 pb-7 text-pet-branco shadow-[0_0_4.3px_rgba(0,0,0,0.3)] lg:flex xl:hidden">
        <Image
          src="/logo/logo-pet-producao.svg"
          alt="PET Produção"
          width={56}
          height={15}
          priority
          unoptimized
          className="mb-5"
        />
        <MenuSidebar papel={papel} pendentes={pendentes} compacto />
        <div className="flex-1" />
        <Link href="/perfil" aria-label="Meu perfil" title={nome} className={`rounded-full ${FOCO}`}>
          <Avatar nome={nome} tamanho={40} />
        </Link>
      </aside>

      <aside className="sticky top-0 hidden h-screen w-[300px] flex-col overflow-y-auto bg-pet-escuro px-8 pt-11 pb-8 [scrollbar-width:thin] [scrollbar-color:rgb(255_255_255/0.2)_transparent] [@media(max-height:860px)]:pt-7 text-pet-branco shadow-[0_0_4.3px_rgba(0,0,0,0.3)] xl:flex 3xl:w-[355px]">
        <Image src="/logo/logo-pet-producao.svg" alt="PET Produção" width={220} height={60} priority unoptimized />

        <div className="mt-10 flex w-full items-center [@media(max-height:860px)]:mt-6 gap-[10px] rounded-xl bg-pet-branco/8 px-4 py-[10px]">
          <IconePerfil tamanho={20} />
          <p className="text-[16px] font-bold">{coordenador ? "Painel do coordenador" : "Área do membro"}</p>
        </div>

        <p className="mt-8 mb-[14px] text-[14px] [@media(max-height:860px)]:mt-5 font-bold tracking-[0.1em] uppercase">Menu principal</p>

        <MenuSidebar papel={papel} pendentes={pendentes} />

        <div className="flex-1" />

        <div className="flex w-full items-center gap-[14px] border-t border-pet-branco pt-5">
          <Link href="/perfil" className={`flex min-w-0 flex-1 items-center gap-[14px] rounded-xl ${FOCO}`}>
            <Avatar nome={nome} />
            <span className="flex min-w-0 flex-col gap-[2px]">
              <span className="truncate text-[18px] font-bold">{nome}</span>
              <span className="truncate text-[14px] font-medium">{rotuloPapel(papel)}</span>
            </span>
          </Link>

          <form action={logout}>
            <button type="submit" aria-label="Sair da conta" className={`flex rounded ${FOCO}`}>
              <IconeLogout tamanho={22} />
            </button>
          </form>
        </div>
      </aside>
    </>
  )
}
