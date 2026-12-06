"use client"

import { useFormStatus } from "react-dom"
import Botao from "@/components/ui/botao"
import { IconeCheck } from "@/components/icones"

export default function BotaoSalvar({ texto = "Salvar alterações" }) {
  const { pending } = useFormStatus()

  return (
    <Botao type="submit" icone={<IconeCheck tamanho={22} />} disabled={pending} className="w-full md:w-auto">
      {pending ? "Salvando..." : texto}
    </Botao>
  )
}
