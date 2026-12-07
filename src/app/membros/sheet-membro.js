"use client"

import { useRef } from "react"
import Link from "next/link"
import { useFormStatus } from "react-dom"
import Avatar from "@/components/ui/avatar"
import Badge from "@/components/ui/badge"
import Botao from "@/components/ui/botao"
import { FOCO, HOVER } from "@/components/ui/estados-interacao"
import { IconeActivity, IconeCheck, IconeChevron, IconeEdit, IconeTrash } from "@/components/icones"
import { alternarStatusMembro } from "./actions"

function BotaoConfirmar({ ativo }) {
  const { pending } = useFormStatus()

  if (ativo) {
    return (
      <Botao type="submit" variante="perigo" icone={<IconeTrash tamanho={22} />} disabled={pending} larguraTotal>
        {pending ? "Desativando..." : "Desativar membro"}
      </Botao>
    )
  }

  return (
    <Botao type="submit" icone={<IconeCheck tamanho={22} />} disabled={pending} larguraTotal>
      {pending ? "Reativando..." : "Reativar membro"}
    </Botao>
  )
}

export default function SheetMembro({ membro, detalhe }) {
  const dialogo = useRef(null)
  const ativo = membro.status === "ativo"

  const abrir = () => dialogo.current?.showModal()
  const fechar = () => dialogo.current?.close()

  const aoClicar = (evento) => {
    if (evento.target === dialogo.current) fechar()
  }

  return (
    <>
      <button
        type="button"
        onClick={abrir}
        className={`flex w-full items-center gap-3 px-[14px] py-3 text-left text-pet-escuro ${FOCO}`}
      >
        <Avatar nome={membro.nome} tamanho={40} />
        <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
          <span className="text-[15px] font-bold">{membro.nome}</span>
          <span className="text-[12px] font-medium break-words opacity-70">{detalhe}</span>
        </span>
        <Badge status={ativo ? "ativo" : "inativo"} />
      </button>

      <dialog
        ref={dialogo}
        onClick={aoClicar}
        aria-label={`Ações para ${membro.nome}`}
        className="modal-pet mx-0 mt-auto mb-0 w-full max-w-none rounded-t-3xl bg-pet-branco p-0 text-pet-escuro backdrop:bg-pet-escuro/60"
      >
        <div className="flex flex-col gap-4 px-5 pt-3 pb-[34px]">
          <div aria-hidden="true" className="flex justify-center">
            <span className="h-[5px] w-10 rounded-[3px] bg-pet-cinza-escuro/60" />
          </div>

          <div className="flex items-center gap-3">
            <Avatar nome={membro.nome} tamanho={48} />
            <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
              <p className="text-[17px] font-bold">{membro.nome}</p>
              <p className="text-[12px] font-medium break-words opacity-70">
                {detalhe}
                {!ativo && " · Inativo"}
              </p>
            </div>
          </div>

          <div className="flex flex-col overflow-hidden rounded-2xl border-[1.5px] border-pet-cinza-claro">
            <Link
              href={`/membros/${membro.id}/editar`}
              className={`flex items-center gap-3 border-b border-pet-cinza-claro px-[14px] py-3 ${HOVER} ${FOCO}`}
            >
              <IconeEdit tamanho={20} />
              <span className="flex-1 text-[15px] font-semibold">Editar dados</span>
              <IconeChevron tamanho={18} />
            </Link>
            <Link href={`/membros/${membro.id}`} className={`flex items-center gap-3 px-[14px] py-3 ${HOVER} ${FOCO}`}>
              <IconeActivity tamanho={20} />
              <span className="flex-1 text-[15px] font-semibold">Ver extrato do membro</span>
              <IconeChevron tamanho={18} />
            </Link>
          </div>

          <div className="flex flex-col gap-1">
            <p className="text-[12px] font-extrabold tracking-[0.12em] uppercase opacity-70">Confirmar ação</p>
            <p className="text-[22px] font-bold">
              {ativo ? `Desativar ${membro.nome}?` : `Reativar ${membro.nome}?`}
            </p>
            <p className="text-[15px] font-medium opacity-72">
              {ativo
                ? "Ele deixa de pontuar e sai do ranking. O histórico é mantido e ele pode ser reativado depois."
                : "Ele volta a pontuar e a aparecer no ranking a partir de hoje. O histórico anterior continua disponível."}
            </p>
          </div>

          <form action={alternarStatusMembro} className="flex flex-col gap-3">
            <input type="hidden" name="id" value={membro.id} />
            <input type="hidden" name="statusAtual" value={membro.status} />
            <BotaoConfirmar ativo={ativo} />
            <Botao variante="secundario" onClick={fechar} larguraTotal>
              Cancelar
            </Botao>
          </form>
        </div>
      </dialog>
    </>
  )
}
