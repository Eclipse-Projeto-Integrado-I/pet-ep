"use client"

import { useFormStatus } from "react-dom"
import ModalConfirmacao from "@/components/ui/modal-confirmacao"
import { FOCO } from "@/components/ui/estados-interacao"

function Trilho({ ligado }) {
  return (
    <span
      aria-hidden="true"
      className={`relative flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
        ligado ? "bg-pet-destaque-1" : "bg-pet-cinza-escuro/50"
      }`}
    >
      <span
        className={`absolute size-[22px] rounded-full bg-pet-branco shadow-card transition-all ${ligado ? "left-[23px]" : "left-[3px]"}`}
      />
    </span>
  )
}

function BotaoReativar({ nome }) {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      role="switch"
      aria-checked="false"
      aria-label={`Reativar ${nome}`}
      disabled={pending}
      className={`rounded-full ${FOCO}`}
    >
      <Trilho ligado={pending} />
    </button>
  )
}

export default function InterruptorStatus({ ativa, nome, action }) {
  return (
    <form action={action} className="flex shrink-0">
      {ativa ? (
        <ModalConfirmacao
          gatilho={<Trilho ligado />}
          rotuloGatilho={`Inativar ${nome}`}
          classeGatilho="rounded-full"
          eyebrow="Confirmar ação"
          titulo={`Inativar ${nome}?`}
          descricao="O badge deixa de ser concedido e de aparecer para os membros. Ele pode ser reativado depois."
          textoConfirmar="Inativar conquista"
          variante="perigo"
          textoEnviando="Inativando..."
        />
      ) : (
        <BotaoReativar nome={nome} />
      )}
    </form>
  )
}
