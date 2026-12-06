import Image from "next/image"
import Link from "next/link"
import Avatar from "@/components/ui/avatar"
import { FOCO } from "@/components/ui/estados-interacao"
import { IconeChevron } from "@/components/icones"
import Sino from "./sino"

export default function TopoMobile({
  nome,
  variante = "titulo",
  eyebrow,
  titulo,
  descricao,
  voltar,
  acaoTitulo,
  naoLidas = 0,
}) {
  const saudacao = variante === "saudacao"

  return (
    <header
      className={`sticky top-0 z-30 flex flex-col gap-[14px] bg-pet-escuro px-5 ${voltar ? "pt-[18px]" : "pt-[14px]"} text-pet-branco lg:hidden ${
        saudacao ? "rounded-b-3xl pb-[22px]" : "pb-4"
      }`}
    >
      <div className="flex items-center gap-[10px]">
        {voltar && (
          <Link
            href={voltar}
            aria-label="Voltar"
            className={`flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-pet-branco/12 ${FOCO}`}
          >
            <IconeChevron tamanho={20} className="rotate-180" />
          </Link>
        )}
        <Image
          src="/logo/logo-pet-producao.svg"
          alt="PET Produção"
          width={saudacao ? 130 : 104}
          height={saudacao ? 35 : 28}
          priority
          unoptimized
        />
        <div className="flex-1" />
        <Sino naoLidas={naoLidas} />
        <Link href="/perfil" aria-label="Meu perfil" className={`rounded-full ${FOCO}`}>
          <Avatar nome={nome} tamanho={36} />
        </Link>
      </div>

      {saudacao ? (
        <div className="flex flex-col gap-1">
          {eyebrow && (
            <p className="text-[12px] font-extrabold tracking-[0.12em] text-pet-destaque-1 uppercase">{eyebrow}</p>
          )}
          <h1 className="text-[26px] font-bold">{titulo}</h1>
          {descricao && <p className="text-[14px] font-medium opacity-75">{descricao}</p>}
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <h1 className="min-w-0 flex-1 text-[24px] font-bold">{titulo}</h1>
          {acaoTitulo}
        </div>
      )}
    </header>
  )
}
