"use client"

import { useState } from "react"
import ModalConfirmacao from "@/components/ui/modal-confirmacao"
import Aviso from "@/components/ui/aviso"
import Campo from "@/components/ui/campo"
import { HOVER } from "@/components/ui/estados-interacao"
import { IconeArrow, IconeCheck, IconeClose, IconeSparkles } from "@/components/icones"
import { formatarData } from "@/lib/formatar-data"
import { numero, primeiroNome } from "@/components/formatos"
import { aprovarSolicitacao, rejeitarSolicitacao } from "./actions"

const LIMITE = 500

function Caixa({ rotulo, valor, destaque = false }) {
  return (
    <div
      className={`flex flex-1 flex-col gap-1 rounded-2xl px-5 py-4 ${
        destaque ? "bg-pet-escuro text-pet-destaque-2" : "bg-pet-cinza-claro text-pet-escuro"
      }`}
    >
      <p className={`text-[14px] font-semibold ${destaque ? "text-pet-branco/80" : "opacity-75"}`}>{rotulo}</p>
      {valor}
    </div>
  )
}

function gatilho(tipo, variante) {
  const aprovar = tipo === "aprovar"
  if (variante === "mobile") {
    return {
      conteudo: (
        <span className="flex items-center justify-center gap-2">
          {aprovar ? <IconeCheck tamanho={20} /> : <IconeClose tamanho={20} />}
          {aprovar ? "Aprovar" : "Rejeitar"}
        </span>
      ),
      classe: `w-full rounded-full py-3 text-[16px] font-bold text-pet-escuro ${
        aprovar ? "bg-pet-destaque-2" : "border-[1.5px] border-pet-destaque-1 bg-pet-branco"
      } ${HOVER}`,
    }
  }
  return {
    conteudo: (
      <span className="flex items-center gap-[6px]">
        {aprovar ? <IconeCheck tamanho={18} /> : <IconeClose tamanho={18} />}
        {aprovar ? "Aprovar" : "Rejeitar"}
      </span>
    ),
    classe: `flex h-10 items-center rounded-lg px-3 text-[15px] font-bold whitespace-nowrap ${
      aprovar ? "bg-pet-sucesso/15 text-pet-sucesso" : "bg-pet-erro/15 text-pet-erro"
    } ${HOVER}`,
  }
}

function subtitulo(solicitacao) {
  return `${solicitacao.membro} · ${solicitacao.atividade} (${formatarData(solicitacao.data_execucao)})`
}

export function AprovarSolicitacao({ solicitacao, saldo, variante = "desktop" }) {
  const [pontos, setPontos] = useState(
    solicitacao.pontos_sugeridos === null ? "" : String(solicitacao.pontos_sugeridos),
  )
  const { conteudo, classe } = gatilho("aprovar", variante)
  const novo = Number(pontos)
  const valido = pontos !== "" && Number.isInteger(novo)
  const nome = primeiroNome(solicitacao.membro)

  return (
    <form action={aprovarSolicitacao} className={variante === "mobile" ? "flex-1" : ""}>
      <input type="hidden" name="id" value={solicitacao.id} />
      <ModalConfirmacao
        gatilho={conteudo}
        rotuloGatilho={`Aprovar solicitação de ${solicitacao.membro}`}
        classeGatilho={classe}
        eyebrow="Confirmar decisão"
        titulo="Aprovar solicitação?"
        descricao={subtitulo(solicitacao)}
        textoConfirmar="Aprovar e atualizar pontos"
        iconeConfirmar={<IconeCheck tamanho={22} />}
        variante="primario"
        textoEnviando="Aprovando..."
        desabilitado={!valido}
      >
        <div className="flex flex-col gap-4 lg:gap-6">
          <div className="flex items-center gap-3 lg:gap-5">
            <Caixa
              rotulo="Pontuação atual"
              valor={
                <p className="text-[26px] font-extrabold lg:text-[34px]">{numero(solicitacao.pontos_atuais)} pts</p>
              }
            />
            <IconeArrow tamanho={22} />
            <Caixa
              destaque
              rotulo="Nova pontuação"
              valor={
                <label className="flex items-baseline gap-1">
                  <span className="sr-only">Nova pontuação</span>
                  <input
                    type="number"
                    name="pontos"
                    step="1"
                    required
                    value={pontos}
                    onChange={(evento) => setPontos(evento.target.value)}
                    className="w-[5ch] min-w-[2ch] bg-transparent text-[26px] font-extrabold outline-none [field-sizing:content] lg:text-[34px]"
                  />
                  <span className="text-[26px] font-extrabold lg:text-[34px]">pts</span>
                </label>
              }
            />
          </div>

          {saldo !== null && valido && (
            <Aviso tipo="info" icone={IconeSparkles}>
              Saldo de {nome} no semestre: {numero(saldo)} → {numero(saldo - solicitacao.pontos_atuais + novo)} pts. O
              ranking será atualizado em tempo real e o membro será avisado no sistema.
            </Aviso>
          )}

          <Campo
            rotulo="Comentário para o membro (opcional)"
            id={`comentario-${solicitacao.id}-${variante}`}
            name="comentario"
            como="textarea"
            maxLength={LIMITE}
            placeholder="Ex.: Pontuação corrigida conforme Art. 3º do regulamento."
          />
        </div>
      </ModalConfirmacao>
    </form>
  )
}

export function RejeitarSolicitacao({ solicitacao, variante = "desktop" }) {
  const [texto, setTexto] = useState("")
  const { conteudo, classe } = gatilho("rejeitar", variante)

  return (
    <form action={rejeitarSolicitacao} className={variante === "mobile" ? "flex-1" : ""}>
      <input type="hidden" name="id" value={solicitacao.id} />
      <ModalConfirmacao
        gatilho={conteudo}
        rotuloGatilho={`Rejeitar solicitação de ${solicitacao.membro}`}
        classeGatilho={classe}
        eyebrow="Justificativa obrigatória"
        titulo="Rejeitar solicitação"
        descricao={subtitulo(solicitacao)}
        aviso={`A pontuação original (${numero(solicitacao.pontos_atuais)} pts) será mantida e o membro receberá sua justificativa.`}
        textoConfirmar="Rejeitar solicitação"
        iconeConfirmar={<IconeClose tamanho={22} />}
        variante="perigo"
        textoEnviando="Rejeitando..."
        avisoPrimeiro
        desabilitado={texto.trim().length === 0}
      >
        <div className="flex flex-col gap-2">
          <Campo
            rotulo="Justificativa *"
            id={`justificativa-${solicitacao.id}-${variante}`}
            name="justificativa"
            como="textarea"
            required
            maxLength={LIMITE}
            value={texto}
            onChange={(evento) => setTexto(evento.target.value)}
            placeholder="Explique ao membro por que a pontuação foi mantida."
          />
          <p className="text-right text-[13px] font-medium opacity-70">
            {texto.length} / {LIMITE} caracteres
          </p>
        </div>
      </ModalConfirmacao>
    </form>
  )
}
