"use client"

import { useFormStatus } from "react-dom"
import { IconeCheck } from "@/components/icones"
import Botao from "./botao"

export default function BotaoEnviar({ texto, textoEnviando = "Salvando...", icone, variante = "primario", className = "w-full md:w-auto" }) {
  const { pending } = useFormStatus()

  return (
    <Botao
      type="submit"
      variante={variante}
      icone={icone ?? <IconeCheck tamanho={22} />}
      disabled={pending}
      className={className}
    >
      {pending ? textoEnviando : texto}
    </Botao>
  )
}
