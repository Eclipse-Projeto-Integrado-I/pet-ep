import Link from "next/link"
import { FOCO, HOVER, HOVER_SECUNDARIO } from "./estados-interacao"

const VARIANTES = {
  primario: "bg-pet-destaque-2 text-pet-escuro",
  secundario: "border-2 border-pet-destaque-1 bg-pet-branco text-pet-escuro",
  perigo: "bg-pet-erro text-pet-branco",
  desabilitado: "cursor-not-allowed bg-pet-cinza-claro text-pet-escuro/70",
}

export default function Botao({
  variante = "primario",
  icone: Icone = null,
  href,
  larguraTotal = false,
  pequeno = false,
  disabled = false,
  type = "button",
  className = "",
  children,
  ...resto
}) {
  const visual = disabled ? "desabilitado" : variante

  const classes = [
    "inline-flex items-center justify-center gap-[10px] rounded-full font-bold whitespace-nowrap",
    pequeno ? "px-[18px] py-[9px] text-[16px]" : "px-8 py-[14px] text-[17px] lg:py-4 lg:text-[20px]",
    VARIANTES[visual],
    disabled ? "" : visual === "secundario" ? HOVER_SECUNDARIO : HOVER,
    FOCO,
    larguraTotal ? "w-full" : "",
    className,
  ].join(" ")

  const iconeDesenhado = typeof Icone === "function" ? <Icone tamanho={22} /> : Icone

  const conteudo = (
    <>
      {iconeDesenhado}
      {children}
    </>
  )

  if (href && !disabled) {
    return (
      <Link href={href} className={classes} {...resto}>
        {conteudo}
      </Link>
    )
  }

  return (
    <button type={type} disabled={disabled} className={classes} {...resto}>
      {conteudo}
    </button>
  )
}