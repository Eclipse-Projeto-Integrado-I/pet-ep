// Avatar do Figma: iniciais sobre turquesa.
// As iniciais ocupam 36% do diâmetro (handoff §2).
//
// Exemplos:
//   <Avatar nome="Lucas Almeida" />            → "LA", 48px
//   <Avatar nome="Mariana Costa" tamanho={36} />

// Pega a primeira letra do primeiro e do último nome.
function iniciaisDe(nome = "") {
  const partes = nome.trim().split(/\s+/).filter(Boolean)
  if (partes.length === 0) return "?"
  const primeira = partes[0][0]
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : ""
  return (primeira + ultima).toUpperCase()
}

export default function Avatar({ nome, tamanho = 48, className = "" }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-pet-destaque-1 font-bold text-pet-escuro ${className}`}
      style={{ width: tamanho, height: tamanho, fontSize: Math.round(tamanho * 0.36) }}
    >
      {iniciaisDe(nome)}
    </span>
  )
}
