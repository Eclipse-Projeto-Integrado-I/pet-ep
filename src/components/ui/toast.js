"use client"

import { useState } from "react"
import { IconeAlert, IconeCheck, IconeClose } from "@/components/icones"
import { FOCO } from "./estados-interacao"

export default function Toast({ tipo = "sucesso", mensagem, duracao = tipo === "erro" ? null : 4000 }) {
  const [estado, setEstado] = useState("aberto")

  if (estado === "fechado" || !mensagem) return null

  const erro = tipo === "erro"
  const Icone = erro ? IconeAlert : IconeCheck
  const saindo = estado === "saindo"

  return (
    <div
      role={erro ? "alert" : "status"}
      tabIndex={-1}
      onAnimationEnd={(evento) => {
        if (evento.animationName === "toast-saida") setEstado("fechado")
      }}
      style={{
        animation: saindo
          ? "toast-saida var(--duracao-media) var(--curva-entrada) forwards"
          : "var(--toast-entrada) var(--duracao-lenta) var(--curva-saida)",
      }}
      className="group fixed inset-x-4 bottom-[114px] z-50 flex min-h-[60px] items-center gap-3 overflow-hidden rounded-[14px] bg-pet-escuro px-4 py-[14px] shadow-[0_10px_14px_rgba(0,0,0,0.25)] [--toast-entrada:toast-entrada-baixo] lg:inset-x-auto lg:right-8 lg:bottom-8 lg:w-[420px] lg:[--toast-entrada:toast-entrada-lado]"
    >
      <span
        className={`flex size-[30px] shrink-0 items-center justify-center rounded-full text-pet-branco ${
          erro ? "bg-pet-erro" : "bg-pet-sucesso"
        }`}
      >
        <Icone tamanho={18} />
      </span>

      <p className="flex-1 text-[15px] font-semibold text-pet-branco">{mensagem}</p>

      <button
        type="button"
        onClick={() => setEstado("saindo")}
        aria-label="Fechar aviso"
        className={`shrink-0 cursor-pointer rounded text-pet-cinza-claro ${FOCO}`}
      >
        <IconeClose tamanho={18} />
      </button>

      {duracao && !saindo && (
        <span
          aria-hidden="true"
          onAnimationEnd={(evento) => {
            evento.stopPropagation()
            setEstado("saindo")
          }}
          style={{
            animationName: "toast-barra",
            animationDuration: `${duracao}ms`,
            animationTimingFunction: "linear",
            animationFillMode: "forwards",
          }}
          className="toast-barra absolute inset-x-0 bottom-0 h-[3px] origin-left bg-pet-sucesso/60 group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]"
        />
      )}
    </div>
  )
}
