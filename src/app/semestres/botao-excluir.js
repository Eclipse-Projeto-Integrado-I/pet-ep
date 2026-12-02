"use client"

import { useFormStatus } from "react-dom"

// Pede confirmação antes de enviar o formulário. Se o coordenador cancelar,
// o preventDefault() impede o envio e nada é excluído.
export default function BotaoExcluir({ nome }) {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(evento) => {
        const confirmou = window.confirm(
          `Excluir o semestre ${nome}? Essa ação não pode ser desfeita.`
        )
        if (!confirmou) evento.preventDefault()
      }}
      className="text-sm text-red-600 underline underline-offset-2 hover:opacity-70 disabled:opacity-50"
    >
      {pending ? "Excluindo..." : "Excluir"}
    </button>
  )
}