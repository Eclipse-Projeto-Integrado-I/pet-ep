"use client"

import { useRef } from "react"
import { useFormStatus } from "react-dom"
import { IconeClose } from "@/components/icones"
import Botao from "./botao"
import Aviso from "./aviso"
import { FOCO } from "./estados-interacao"

// Modal de confirmação do Figma (ex.: "Excluir lançamento?"), no lugar do
// window.confirm. Desktop: modal centralizado. Mobile: bottom sheet.
//
// COMO FUNCIONA: este componente fica DENTRO do <form> que já existe.
// O botão de confirmar é type="submit", então o formulário e a action
// continuam exatamente os mesmos; só a pergunta mudou de visual.
// Esc, clique fora, X e "Cancelar" fecham sem enviar.
//
// Exemplo:
//   <form action={excluirLancamento}>
//     <input type="hidden" name="id" value={l.id} />
//     <ModalConfirmacao
//       gatilho={<IconeTrash tamanho={20} />}
//       rotuloGatilho="Excluir lançamento"
//       classeGatilho="…"
//       eyebrow="Confirmar exclusão"
//       titulo="Excluir lançamento?"
//       descricao="Os pontos deixarão de contar para o membro."
//       aviso="A exclusão fica registrada no histórico de auditoria."
//       textoConfirmar="Excluir lançamento"
//       iconeConfirmar={<IconeTrash tamanho={22} />}
//       textoEnviando="Excluindo..."
//     />
//   </form>
//
// ATENÇÃO: os ícones (gatilho e iconeConfirmar) devem ir JÁ DESENHADOS,
// como <IconeTrash tamanho={22} />, e não como IconeTrash. Este é um Client
// Component, e o Next.js não deixa uma página (Server Component) passar
// funções para ele.

// Botão de confirmar: precisa ser filho do <form> para o useFormStatus funcionar.
function BotaoConfirmar({ variante, icone, texto, textoEnviando }) {
  const { pending } = useFormStatus()
  return (
    <Botao type="submit" variante={variante} icone={icone} disabled={pending} className="w-full md:w-auto">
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
  textoConfirmar,
  iconeConfirmar,
  variante = "perigo",
  textoEnviando = "Enviando...",
}) {
  const dialogo = useRef(null)

  const abrir = () => dialogo.current?.showModal()
  const fechar = () => dialogo.current?.close()

  // Clique no fundo escuro (fora da caixa) fecha o modal.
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
        aria-labelledby="titulo-modal-confirmacao"
        className="mx-0 mt-auto mb-0 w-full max-w-none rounded-t-3xl bg-pet-branco p-0 text-pet-escuro backdrop:bg-pet-escuro/60 md:m-auto md:max-w-[640px] md:rounded-3xl md:shadow-[0_20px_60px_rgba(0,0,0,0.25)]"
      >
        <div className="flex flex-col gap-4 px-5 pt-3 pb-[34px] md:gap-6 md:p-10">
          {/* Alça (só mobile, decorativa) */}
          <div aria-hidden="true" className="flex justify-center md:hidden">
            <span className="h-[5px] w-10 rounded-[3px] bg-pet-cinza-escuro/60" />
          </div>

          <header className="flex items-start gap-4">
            <div className="flex flex-1 flex-col gap-1 md:gap-[6px]">
              {eyebrow && (
                <p className="text-[12px] md:text-[14px] font-extrabold uppercase tracking-[0.12em] opacity-60">
                  {eyebrow}
                </p>
              )}
              <h2 id="titulo-modal-confirmacao" className="text-[22px] md:text-[30px] font-bold">
                {titulo}
              </h2>
              {descricao && (
                <p className="text-[15px] md:text-[18px] font-medium opacity-72">{descricao}</p>
              )}
            </div>
            <button
              type="button"
              onClick={fechar}
              aria-label="Fechar"
              className={`hidden size-11 shrink-0 items-center justify-center rounded-xl bg-pet-cinza-claro md:flex ${FOCO}`}
            >
              <IconeClose tamanho={22} />
            </button>
          </header>

          {aviso && <Aviso tipo={tipoAviso}>{aviso}</Aviso>}

          {/* Mobile: confirmar em cima, cancelar embaixo. Desktop: lado a lado, à direita. */}
          <div className="flex flex-col gap-3 md:flex-row-reverse md:justify-start md:gap-4">
            <BotaoConfirmar
              variante={variante}
              icone={iconeConfirmar}
              texto={textoConfirmar}
              textoEnviando={textoEnviando}
            />
            <Botao variante="secundario" onClick={fechar} className="w-full md:w-auto">
              Cancelar
            </Botao>
          </div>
        </div>
      </dialog>
    </>
  )
}