"use client"

import { useState } from "react"
import ModalConfirmacao from "@/components/ui/modal-confirmacao"
import Avatar from "@/components/ui/avatar"
import { IconeTrophy } from "@/components/icones"
import { numero } from "@/components/formatos"
import { encerrarSemestre } from "./actions"

export default function EncerrarSemestre({ semestre, podio, pendentes }) {
  const [ciente, setCiente] = useState(false)

  const descricao = semestre.publicar_podio
    ? "O ranking será congelado, o pódio final publicado aos membros e um novo ciclo iniciado com pontuação zerada."
    : "O ranking será congelado e um novo ciclo iniciado com pontuação zerada. O pódio não será publicado aos membros."

  const aviso =
    pendentes > 0
      ? `Esta ação não pode ser desfeita. Ainda há ${pendentes} ${
          pendentes === 1 ? "solicitação de ajuste pendente" : "solicitações de ajuste pendentes"
        }.`
      : "Esta ação não pode ser desfeita."

  return (
    <form action={encerrarSemestre.bind(null, semestre.id)}>
      <ModalConfirmacao
        gatilho={
          <span className="flex items-center justify-center gap-2">
            <IconeTrophy tamanho={22} />
            Encerrar semestre {semestre.nome}
          </span>
        }
        rotuloGatilho={`Encerrar semestre ${semestre.nome}`}
        classeGatilho="w-full rounded-full bg-pet-destaque-2 px-6 py-4 text-[17px] font-bold text-pet-escuro"
        eyebrow="Ação irreversível"
        titulo={`Encerrar o semestre ${semestre.nome}?`}
        descricao={descricao}
        aviso={aviso}
        tipoAviso="erro"
        textoConfirmar="Encerrar semestre"
        iconeConfirmar={<IconeTrophy tamanho={22} />}
        variante="perigo"
        textoEnviando="Encerrando..."
        avisoPrimeiro
        desabilitado={!ciente}
      >
        <div className="flex flex-col gap-4">
          {podio.length > 0 && (
            <div className="flex flex-col gap-[10px]">
              <p className="text-[15px] font-bold lg:text-[18px]">
                {semestre.publicar_podio ? "Pódio que será publicado" : "Pódio final"}
              </p>
              <ol className="flex flex-col gap-[10px]">
                {podio.map((item) => (
                  <li
                    key={item.membro_id}
                    className="flex items-center gap-3 rounded-xl bg-pet-cinza-claro px-4 py-3 text-pet-escuro"
                  >
                    <span className="w-8 text-[18px] font-extrabold">{item.posicao}º</span>
                    <Avatar nome={item.nome} tamanho={34} />
                    <span className="min-w-0 flex-1 truncate text-[16px] font-bold">{item.nome}</span>
                    <span className="text-[16px] font-extrabold whitespace-nowrap">{numero(item.pontos)} pts</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
          <label className="flex cursor-pointer items-center gap-3 text-[15px] font-semibold lg:text-[16px]">
            <input
              type="checkbox"
              checked={ciente}
              onChange={(evento) => setCiente(evento.target.checked)}
              className="size-5 accent-pet-destaque-1"
            />
            Entendo que esta ação não pode ser desfeita
          </label>
        </div>
      </ModalConfirmacao>
    </form>
  )
}
