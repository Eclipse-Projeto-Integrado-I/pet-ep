import { IconeCheck } from "@/components/icones"

export default function EstadoVazio({ icone: Icone = IconeCheck, titulo, descricao, acao }) {
  return (
    <div className="flex flex-col items-center gap-[10px] rounded-2xl bg-pet-branco px-5 py-9 text-center text-pet-escuro shadow-card md:gap-3 md:rounded-none md:bg-transparent md:px-8 md:py-14 md:shadow-none">
      <span className="flex size-14 items-center justify-center rounded-full bg-pet-destaque-2 md:size-16">
        <Icone tamanho={25} className="md:size-[29px]" />
      </span>
      <p className="text-[18px] md:text-[24px] font-bold">{titulo}</p>
      {descricao && <p className="text-[14px] md:text-[18px] font-medium opacity-70">{descricao}</p>}
      {acao && <div className="mt-2">{acao}</div>}
    </div>
  )
}
