"use client"

import Girador from "./girador"
import { useId, useRef } from "react"
import { useFormStatus } from "react-dom"
import { IconeClose } from "@/components/icones"
import Botao from "./botao"
import Aviso from "./aviso"
import { FOCO } from "./estados-interacao"

function BotaoConfirmar({ variante, icone, texto, textoEnviando, desabilitado }) {
  const { pending } = useFormStatus()
  return (
    <Botao type="submit" variante={variante} icone={pending ? <Girador tamanho={20} /> : icone} disabled={pending || desabilitado} className="w-full lg:w-auto">
      {pending ? textoEnviando : texto}
    </Botao>
  )
}

export default function ModalConfirmacao({
  gatilho,
  rotuloGatilho,
  classeGatilho = "",
  eyebrow,
  titulo,
  descricao,
  aviso,
  tipoAviso = "alerta",
  iconeAviso,
  avisoPrimeiro = false,
  desabilitado = false,
  textoConfirmar,
  iconeConfirmar,
  variante = "perigo",
  textoEnviando = "Enviando...",
  children,
}) {
  const dialogo = useRef(null)
  const idTitulo = useId()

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
        aria-label={rotuloGatilho}
        className={`${classeGatilho} ${FOCO}`}
      >
        {gatilho}
      </button>

      <dialog
        ref={dialogo}
        onClick={aoClicar}
        aria-labelledby={idTitulo}
        className="modal-pet mx-0 mt-auto mb-0 w-full max-w-none rounded-t-3xl bg-pet-branco p-0 text-pet-escuro backdrop:bg-pet-escuro/60 lg:m-auto lg:max-w-[640px] lg:rounded-3xl lg:shadow-[0_20px_60px_rgba(0,0,0,0.25)]"
      >
        <div className="flex flex-col gap-4 px-5 pt-3 pb-[34px] lg:gap-6 lg:p-10">
          <div aria-hidden="true" className="flex justify-center lg:hidden">
            <span className="h-[5px] w-10 rounded-[3px] bg-pet-cinza-escuro/60" />
          </div>

          <header className="flex items-start gap-4">
            <div className="flex flex-1 flex-col gap-1 lg:gap-[6px]">
              {eyebrow && (
                <p className="text-[12px] lg:text-[14px] font-extrabold uppercase tracking-[0.12em] opacity-70">
                  {eyebrow}
                </p>
              )}
              <h2 id={idTitulo} className="text-[22px] lg:text-[30px] font-bold">
                {titulo}
              </h2>
              {descricao && (
                <p className="text-[15px] lg:text-[18px] font-medium opacity-72">{descricao}</p>
              )}
            </div>
            <button
              type="button"
              onClick={fechar}
              aria-label="Fechar"
              className={`hidden size-11 shrink-0 items-center justify-center rounded-xl bg-pet-cinza-claro lg:flex ${FOCO}`}
            >
              <IconeClose tamanho={22} />
            </button>
          </header>

          {(aviso || children) && (
            <div className="flex flex-col gap-4 lg:gap-6">
              {aviso && (
                <Aviso tipo={tipoAviso} icone={iconeAviso}>
                  {aviso}
                </Aviso>
              )}
              {children && <div className={avisoPrimeiro ? "" : "order-first lg:order-last"}>{children}</div>}
            </div>
          )}

          <div className="flex flex-col gap-3 lg:flex-row-reverse lg:justify-start lg:gap-4">
            <BotaoConfirmar
              variante={variante}
              icone={iconeConfirmar}
              texto={textoConfirmar}
              textoEnviando={textoEnviando}
              desabilitado={desabilitado}
            />
            <Botao variante="secundario" onClick={fechar} className="w-full lg:w-auto">
              Cancelar
            </Botao>
          </div>
        </div>
      </dialog>
    </>
  )
}