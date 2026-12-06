"use client"

import { useState } from "react"
import Campo from "@/components/ui/campo"
import { FOCO } from "@/components/ui/estados-interacao"

export default function CamposAtividade({ nome = "", descricao = "", pontuacao = "" }) {
  const inicial = pontuacao === "" ? "" : Number(pontuacao)
  const [debito, setDebito] = useState(inicial !== "" && inicial < 0)
  const [valor, setValor] = useState(inicial === "" ? "" : String(Math.abs(inicial)))

  const numero = parseInt(valor, 10)
  const enviado = Number.isNaN(numero) ? "" : String(debito ? -Math.abs(numero) : Math.abs(numero))

  function classeOpcao(ativa) {
    return `flex-1 rounded-[10px] px-4 py-[10px] text-[15px] lg:text-[16px] ${
      ativa ? "bg-pet-branco font-bold shadow-card" : "font-medium opacity-75"
    } ${FOCO}`
  }

  return (
    <>
      <Campo
        rotulo="Nome da atividade *"
        name="nome"
        type="text"
        required
        defaultValue={nome}
        placeholder="Ex.: Apresentação em congresso"
      />

      <Campo
        rotulo="Pontuação padrão *"
        id="pontuacaoValor"
        type="number"
        min="0"
        step="1"
        required
        value={valor}
        onChange={(evento) => setValor(evento.target.value)}
        placeholder="Ex.: 100"
      />
      <input type="hidden" name="pontuacao" value={enviado} />

      <div className="flex flex-col gap-[10px]">
        <p className="text-[15px] font-bold text-pet-escuro lg:text-[18px]">Tipo *</p>
        <div role="group" aria-label="Tipo" className="flex gap-1 rounded-xl bg-pet-cinza-claro p-1 text-pet-escuro">
          <button type="button" aria-pressed={!debito} onClick={() => setDebito(false)} className={classeOpcao(!debito)}>
            Crédito (+)
          </button>
          <button type="button" aria-pressed={debito} onClick={() => setDebito(true)} className={classeOpcao(debito)}>
            Débito / penalidade (−)
          </button>
        </div>
      </div>

      <Campo
        rotulo="Descrição (opcional)"
        name="descricao"
        como="textarea"
        defaultValue={descricao ?? ""}
        placeholder="Critérios para validar a atividade, comprovantes aceitos…"
      />
    </>
  )
}
