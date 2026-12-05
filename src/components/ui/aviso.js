import { IconeAlert } from "@/components/icones"

// Aviso dentro de modais e formulários (camada "Aviso" do Figma).
//   tipo="erro"   → fundo vermelho translúcido (ex.: "Corrija os 2 campos…")
//   tipo="alerta" → fundo amarelo translúcido (ex.: aviso de auditoria)
// Desktop: ícone 24, texto 17. Mobile: ícone 20, texto 14.

const FUNDOS = {
  erro: "bg-pet-erro/16 md:bg-pet-erro/12",
  alerta: "bg-pet-destaque-2/35",
}

export default function Aviso({ tipo = "erro", children, className = "" }) {
  return (
    <div
      role={tipo === "erro" ? "alert" : undefined}
      className={`flex items-center gap-[10px] md:gap-[14px] rounded-xl md:rounded-[14px] px-[14px] py-3 md:px-5 md:py-4 ${FUNDOS[tipo]} ${className}`}
    >
      <IconeAlert tamanho={20} className="md:size-6" />
      <p className="flex-1 text-[14px] md:text-[17px] font-semibold text-pet-escuro">{children}</p>
    </div>
  )
}
