import Image from "next/image"
import Link from "next/link"
import Avatar from "@/components/ui/avatar"
import { FOCO } from "@/components/ui/estados-interacao"

// Topo do mobile (camada "Topo" das telas mobile). Só aparece abaixo de 768px.
//
// Duas variantes do Figma:
//   "titulo"   → logo 104px + título da página (ex.: "Mais opções"), cantos retos
//   "saudacao" → logo 130px + eyebrow, título grande e frase (ex.: Início),
//                cantos de baixo arredondados
// O sino de notificações fica escondido até haver back-end (§0.13).
export default function TopoMobile({ nome, variante = "titulo", eyebrow, titulo, descricao }) {
  const saudacao = variante === "saudacao"

  return (
    <header
      className={`sticky top-0 z-30 flex flex-col gap-[14px] bg-pet-escuro px-5 pt-[14px] text-pet-branco md:hidden ${
        saudacao ? "rounded-b-3xl pb-[22px]" : "pb-4"
      }`}
    >
      <div className="flex items-center gap-[10px]">
        <Image
          src="/logo/logo-pet-producao.svg"
          alt="PET Produção"
          width={saudacao ? 130 : 104}
          height={saudacao ? 35 : 28}
          priority
          unoptimized
        />
        <div className="flex-1" />
        <Link href="/perfil" aria-label="Meu perfil" className={`rounded-full ${FOCO}`}>
          <Avatar nome={nome} tamanho={36} />
        </Link>
      </div>

      {saudacao ? (
        <div className="flex flex-col gap-1">
          {eyebrow && (
            <p className="text-[12px] font-extrabold tracking-[0.12em] text-pet-destaque-1 uppercase">
              {eyebrow}
            </p>
          )}
          <h1 className="text-[26px] font-bold">{titulo}</h1>
          {descricao && <p className="text-[14px] font-medium opacity-75">{descricao}</p>}
        </div>
      ) : (
        <h1 className="text-[24px] font-bold">{titulo}</h1>
      )}
    </header>
  )
}
