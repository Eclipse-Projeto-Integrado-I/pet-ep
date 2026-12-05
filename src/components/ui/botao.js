import Link from "next/link"
import { FOCO, HOVER } from "./estados-interacao"

// Botão do Figma (componente "Botão"): Primário, Secundário, Perigo e
// Desabilitado. Formato pill; desktop 20px, mobile 17px.
//
// Exemplos:
//   <Botao icone={IconePlus}>Novo membro</Botao>
//   <Botao variante="secundario" href="/membros">Cancelar</Botao>
//   <Botao variante="perigo" type="submit">Excluir</Botao>
//   <Botao disabled>Salvar</Botao>          (fica com o visual "Desabilitado")
//   <Botao larguraTotal>…</Botao>           (ocupa toda a largura, como no mobile)
//
// Com `href` vira um link (next/link); sem `href`, um <button>.
// Qualquer outra prop (type, name, value, onClick…) é repassada sem mudança.

const VARIANTES = {
  primario: "bg-pet-destaque-2 text-pet-escuro",
  secundario: "border-2 border-pet-destaque-1 bg-pet-branco text-pet-escuro",
  perigo: "bg-pet-erro text-pet-branco",
  desabilitado: "cursor-not-allowed bg-pet-cinza-claro text-pet-escuro/55",
}

export default function Botao({
  variante = "primario",
  icone: Icone = null,
  href,
  larguraTotal = false,
  disabled = false,
  type = "button",
  className = "",
  children,
  ...resto
}) {
  const visual = disabled ? "desabilitado" : variante

  const classes = [
    "inline-flex items-center justify-center gap-[10px] rounded-full px-8",
    "py-[14px] text-[17px] md:py-4 md:text-[20px] font-bold whitespace-nowrap",
    VARIANTES[visual],
    disabled ? "" : HOVER,
    FOCO,
    larguraTotal ? "w-full" : "",
    className,
  ].join(" ")

  // O ícone pode vir como componente (icone={IconePlus}) ou já desenhado
  // (icone={<IconePlus tamanho={22} />}). A segunda forma é a única que
  // funciona quando o ícone passa de um Server Component para um Client Component.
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