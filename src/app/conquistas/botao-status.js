"use client"

import { useFormStatus } from "react-dom"

// Botão de inativar/reativar. Pede confirmação só quando há mensagem
// (inativar afeta os membros; reativar não precisa).
export default function BotaoStatus({ texto, confirmacao }) {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(evento) => {
        if (confirmacao && !window.confirm(confirmacao)) evento.preventDefault()
      }}
      className="text-sm text-[#12192B] underline underline-offset-2 hover:opacity-70 disabled:opacity-50"
    >
      {pending ? "Salvando..." : texto}
    </button>
  )
}