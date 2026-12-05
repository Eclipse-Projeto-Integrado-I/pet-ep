import Image from "next/image"
import Link from "next/link"
import { IconeLogout, IconeSettings, IconeUsers } from "@/components/icones"
import Avatar from "@/components/ui/avatar"
import { FOCO } from "@/components/ui/estados-interacao"
import { logout } from "@/app/login/actions"
import MenuSidebar from "./menu-sidebar"
import { rotuloPapel } from "./itens-menu"

// Sidebar do desktop (componente "Sidebar" 151:256, perfis Membro e Coordenador).
// Largura 355px, fundo escuro, fixa na altura da tela.
export default function Sidebar({ nome, papel }) {
  const coordenador = papel === "coordenador"
  const IconePerfil = coordenador ? IconeSettings : IconeUsers

  return (
    <aside className="sticky top-0 hidden h-screen w-[355px] flex-col bg-pet-escuro px-8 pt-11 pb-8 text-pet-branco shadow-[0_0_4.3px_rgba(0,0,0,0.3)] md:flex">
      <Image
        src="/logo/logo-pet-producao.svg"
        alt="PET Produção"
        width={220}
        height={60}
        priority
        unoptimized
      />

      {/* Perfil de acesso */}
      <div className="mt-10 flex w-full items-center gap-[10px] rounded-xl bg-pet-branco/8 px-4 py-[10px]">
        <IconePerfil tamanho={20} />
        <p className="text-[16px] font-bold">
          {coordenador ? "Painel do coordenador" : "Área do membro"}
        </p>
      </div>

      <p className="mt-8 mb-[14px] text-[14px] font-bold tracking-[0.1em] uppercase">
        Menu principal
      </p>

      <MenuSidebar papel={papel} />

      {/* Espaçador: empurra o bloco do usuário para o rodapé */}
      <div className="flex-1" />

      {/* Bloco do usuário: abre o Perfil; o ícone ao lado faz logout */}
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
  )
}
