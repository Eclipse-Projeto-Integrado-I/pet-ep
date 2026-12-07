"use client"

import Girador from "@/components/ui/girador"
import { useFormStatus } from "react-dom"
import Botao from "@/components/ui/botao"
import { IconeCheck } from "@/components/icones"

export default function BotaoSalvar({ texto = "Salvar alterações" }) {
  const { pending } = useFormStatus()

  return (
    <Botao type="submit" icone={pending ? <Girador tamanho={20} /> : <IconeCheck tamanho={22} />} disabled={pending} className="w-full lg:w-auto">
      {pending ? "Salvando..." : texto}
    </Botao>
  )
}
