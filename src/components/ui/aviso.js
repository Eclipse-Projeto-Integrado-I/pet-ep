import { IconeAlert } from "@/components/icones"

const FUNDOS = {
  erro: "bg-pet-erro/16 lg:bg-pet-erro/12",
  alerta: "bg-pet-destaque-2/35",
  info: "bg-pet-destaque-1/14",
}

export default function Aviso({ tipo = "erro", icone: Icone = IconeAlert, children, className = "" }) {
  return (
    <div
      role={tipo === "erro" ? "alert" : undefined}
      className={`flex items-center gap-[10px] lg:gap-[14px] rounded-xl lg:rounded-[14px] px-[14px] py-3 lg:px-5 lg:py-4 ${FUNDOS[tipo]} ${className}`}
    >
      <Icone tamanho={20} className="shrink-0 lg:size-6" />
      <p className="flex-1 text-[14px] lg:text-[17px] font-semibold text-pet-escuro">{children}</p>
    </div>
  )
}
