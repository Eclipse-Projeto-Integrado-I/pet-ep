import { IconeCheck } from "@/components/icones"

export default function EstadoVazio({ icone: Icone = IconeCheck, titulo, descricao, acao }) {
  return (
    <div className="flex flex-col items-center gap-[10px] rounded-2xl bg-pet-branco px-5 py-9 text-center text-pet-escuro shadow-card lg:gap-3 lg:rounded-none lg:bg-transparent lg:px-8 lg:py-14 lg:shadow-none">
      <span className="flex size-14 items-center justify-center rounded-full bg-pet-destaque-2 lg:size-16">
        <Icone tamanho={25} className="lg:size-[29px]" />
      </span>
      <p className="text-[18px] lg:text-[24px] font-bold">{titulo}</p>
      {descricao && <p className="text-[14px] lg:text-[18px] font-medium opacity-70">{descricao}</p>}
      {acao && <div className="mt-2">{acao}</div>}
    </div>
  )
}
