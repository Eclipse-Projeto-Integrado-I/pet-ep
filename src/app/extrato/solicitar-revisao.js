"use client"

import { useState } from "react"
import ModalConfirmacao from "@/components/ui/modal-confirmacao"
import Campo from "@/components/ui/campo"
import { IconeArrow, IconeClock } from "@/components/icones"
import { formatarData } from "@/lib/formatar-data"
import { numero, pontosComSinal } from "@/components/formatos"
import { solicitarAjuste } from "./actions"
import { textoRestante } from "./revisao"

const LIMITE = 500

function CampoLeitura({ rotulo, valor }) {
  return (
    <div className="flex flex-col gap-[10px] text-pet-escuro">
      <p className="text-[15px] font-bold lg:text-[18px]">{rotulo}</p>
      <p className="rounded-xl border-[1.5px] border-pet-cinza-escuro bg-pet-cinza-claro px-4 py-3 text-[16px] font-medium lg:text-[18px]">
        {valor}
      </p>
    </div>
  )
}

export default function SolicitarRevisao({ lancamento, prazo, variante = "desktop" }) {
  const [motivo, setMotivo] = useState("")
  const atividade = lancamento.atividade?.nome ?? "—"
  const mobile = variante === "mobile"

  return (
    <form action={solicitarAjuste}>
      <input type="hidden" name="lancamento" value={lancamento.id} />
      <ModalConfirmacao
        gatilho={
          mobile ? (
            "Revisar"
          ) : (
            <>
              <span className="3xl:hidden">Revisar</span>
              <span className="hidden 3xl:inline">Solicitar revisão</span>
            </>
          )
        }
        rotuloGatilho={`Solicitar revisão de ${atividade}`}
        classeGatilho={`rounded-full border-[1.5px] border-pet-destaque-1 bg-pet-branco font-bold text-pet-escuro whitespace-nowrap ${
          mobile ? "px-4 py-2 text-[15px]" : "px-[14px] py-[6px] text-[15px]"
        }`}
        eyebrow="Revisão de lançamento"
        titulo="Solicitar revisão de pontuação"
        descricao="Explique o que está incorreto. A coordenação analisará e você será avisado da decisão."
        aviso={`Prazo: você pode solicitar a revisão até ${formatarData(prazo.limite)} (${textoRestante(prazo.restantes).toLowerCase()}).`}
        iconeAviso={IconeClock}
        textoConfirmar="Enviar solicitação"
        iconeConfirmar={<IconeArrow tamanho={22} />}
        variante="primario"
        textoEnviando="Enviando..."
        avisoPrimeiro
        desabilitado={motivo.trim().length === 0}
      >
        <div className="flex flex-col gap-4 lg:gap-6">
          <CampoLeitura
            rotulo="Lançamento contestado"
            valor={`${atividade} · ${formatarData(lancamento.data_execucao)} · ${pontosComSinal(lancamento.pontos)}`}
          />
          <div className="grid grid-cols-2 gap-4 lg:gap-6">
            <CampoLeitura rotulo="Pontuação atual" valor={`${numero(lancamento.pontos)} pts`} />
            <Campo
              rotulo="Pontuação esperada"
              id={`sugerido-${lancamento.id}-${variante}`}
              name="pontos_sugeridos"
              type="number"
              step="1"
              placeholder="Ex.: 110 pts"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Campo
              rotulo="Motivo da solicitação *"
              id={`motivo-${lancamento.id}-${variante}`}
              name="motivo"
              como="textarea"
              required
              maxLength={LIMITE}
              value={motivo}
              onChange={(evento) => setMotivo(evento.target.value)}
              placeholder="Descreva o que precisa ser revisado (ex.: carga horária da organização não considerada)…"
            />
            <p className="text-right text-[13px] font-medium opacity-70">
              {motivo.length} / {LIMITE} caracteres
            </p>
          </div>
        </div>
      </ModalConfirmacao>
    </form>
  )
}
