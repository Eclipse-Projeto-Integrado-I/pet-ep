"use client"

import { useState } from "react"
import Campo from "@/components/ui/campo"
import { IconeSparkles } from "@/components/icones"
import { nomeParaExibir, pontosComSinal } from "@/components/formatos"

export default function CamposEdicao({ lancamento, membros, atividades, hoje }) {
  const [atividade, setAtividade] = useState(String(lancamento.atividade_id))

  const escolhida = atividades.find((a) => String(a.id) === atividade)
  const pontos = atividade === String(lancamento.atividade_id) ? lancamento.pontos : escolhida?.pontuacao

  return (
    <>
      <Campo rotulo="Membro PET *" name="membro" como="select" required defaultValue={lancamento.membro_id}>
        {membros.map((m) => (
          <option key={m.id} value={m.id}>
            {nomeParaExibir(m)}
            {m.status === "inativo" ? " (inativo)" : ""}
          </option>
        ))}
      </Campo>

      <div className="flex flex-col gap-4 md:flex-row md:gap-5">
        <Campo
          rotulo="Atividade *"
          name="atividade"
          como="select"
          required
          value={atividade}
          onChange={(evento) => setAtividade(evento.target.value)}
          className="md:flex-1"
        >
          {atividades.map((a) => (
            <option key={a.id} value={String(a.id)}>
              {a.nome} · {pontosComSinal(a.pontuacao)}
              {a.status === "inativo" ? " (inativa)" : ""}
            </option>
          ))}
        </Campo>
        <Campo
          rotulo="Data de execução *"
          name="dataExecucao"
          id="dataExecucao"
          type="date"
          required
          max={hoje}
          defaultValue={lancamento.data_execucao}
          className="md:flex-1"
        />
      </div>

      <div className="flex flex-col gap-[10px]">
        <p className="text-[15px] font-bold text-pet-escuro md:text-[18px]">Pontuação (automática)</p>
        <div className="flex items-center gap-3 rounded-xl border-[1.5px] border-pet-cinza-escuro bg-pet-cinza-claro px-5 py-[13px] md:py-4">
          <span className="flex-1 text-[16px] font-medium opacity-75 md:text-[18px]">
            {pontos === undefined ? "—" : pontosComSinal(pontos)}
          </span>
          <IconeSparkles tamanho={22} />
        </div>
      </div>
    </>
  )
}
