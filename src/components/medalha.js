import { IconeAward } from "@/components/icones"

const CORES_FIGMA = {
  ouro: "bg-pet-destaque-2 text-pet-escuro",
  verde: "bg-pet-sucesso text-pet-branco",
  azul: "bg-pet-destaque-1 text-pet-escuro",
  prata: "bg-pet-cinza-escuro text-pet-escuro",
  bronze: "bg-pet-marca-verde text-pet-branco",
  vermelho: "bg-pet-erro text-pet-branco",
}

export default function Medalha({ cor, conquistada = true, tamanho = 48 }) {
  const visual = conquistada
    ? (CORES_FIGMA[cor] ?? "bg-pet-cinza-escuro text-pet-escuro")
    : "bg-pet-cinza-claro text-pet-cinza-escuro"

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full ${visual}`}
      style={{ width: tamanho, height: tamanho }}
    >
      <IconeAward tamanho={Math.round(tamanho * 0.5)} />
    </span>
  )
}