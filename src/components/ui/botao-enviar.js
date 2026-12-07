"use client"

import Girador from "./girador"
import { useFormStatus } from "react-dom"
import { IconeCheck } from "@/components/icones"
import Botao from "./botao"

export default function BotaoEnviar({ texto, textoEnviando = "Salvando...", icone, variante = "primario", className = "w-full lg:w-auto" }) {
  const { pending } = useFormStatus()

  return (
    <Botao
      type="submit"
      variante={variante}
      icone={pending ? <Girador tamanho={20} /> : (icone ?? <IconeCheck tamanho={22} />)}
      disabled={pending}
      className={className}
    >
      {pending ? textoEnviando : texto}
    </Botao>
  )
}
