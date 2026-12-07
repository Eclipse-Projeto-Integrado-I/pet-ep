"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

export default function AtualizarRanking() {
  const router = useRouter()
  const [estado, setEstado] = useState("conectando")
  const temporizador = useRef(null)

  useEffect(() => {
    const supabase = createClient()
    let canal = null
    let ativo = true

    function agendarAtualizacao() {
      clearTimeout(temporizador.current)
      temporizador.current = setTimeout(() => router.refresh(), 500)
    }

    async function conectar() {
      await supabase.realtime.setAuth()
      if (!ativo) return

      canal = supabase
        .channel("ranking", { config: { private: true } })
        .on("broadcast", { event: "mudou" }, agendarAtualizacao)
        .subscribe((status) => {
          if (!ativo) return
          if (status === "SUBSCRIBED") setEstado("ativo")
          else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
            setEstado("erro")
          }
        })
    }

    function aoVoltarParaAba() {
      if (document.visibilityState === "visible") router.refresh()
    }

    conectar()
    document.addEventListener("visibilitychange", aoVoltarParaAba)

    return () => {
      ativo = false
      clearTimeout(temporizador.current)
      document.removeEventListener("visibilitychange", aoVoltarParaAba)
      if (canal) supabase.removeChannel(canal)
    }
  }, [router])

  if (estado !== "erro") return null

  return (
    <p role="alert" className="flex items-center gap-[6px] text-[12px] font-extrabold text-pet-escuro/80 lg:gap-2 lg:text-[14px]">
      <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-pet-erro lg:size-[10px]" />
      Atualização automática indisponível. Recarregue a página.
    </p>
  )
}
