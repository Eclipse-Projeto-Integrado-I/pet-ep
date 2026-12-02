"use client"

import { useFormStatus } from "react-dom"

// Precisa ser um componente separado: useFormStatus só funciona dentro de
// um filho do <form>. Desabilita o botão enquanto o envio está em andamento.
export default function BotaoSalvar({ texto }) {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg bg-[#12192B] text-white font-medium px-5 py-2.5 hover:opacity-90 transition-opacity disabled:opacity-50"
    >
      {pending ? "Salvando..." : texto}
    </button>
  )
}