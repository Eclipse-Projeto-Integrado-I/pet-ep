"use client"

import { useEffect, useState } from "react"
import Toast from "@/components/ui/toast"

const CHAVE = "pet-lancamento-salvo"
const VALIDADE_MS = 60 * 1000

export function marcarLancamentoEnviado() {
  try {
    sessionStorage.setItem(CHAVE, String(Date.now()))
  } catch {}
}

function sinalRecente() {
  try {
    const valor = Number(sessionStorage.getItem(CHAVE))
    return valor > 0 && Date.now() - valor < VALIDADE_MS
  } catch {
    return false
  }
}

function apagarSinal() {
  try {
    sessionStorage.removeItem(CHAVE)
  } catch {}
}

export function DescartarSinal() {
  useEffect(() => {
    apagarSinal()
  }, [])

  return null
}

export function ToastLancamentoSalvo() {
  const [mostrar, setMostrar] = useState(false)

  useEffect(() => {
    if (!sinalRecente()) {
      apagarSinal()
      return
    }
    const espera = setTimeout(() => {
      apagarSinal()
      setMostrar(true)
    }, 0)
    return () => clearTimeout(espera)
  }, [])

  useEffect(() => {
    if (!mostrar) return
    const esconder = () => setMostrar(false)
    document.addEventListener("submit", esconder)
    return () => document.removeEventListener("submit", esconder)
  }, [mostrar])

  return mostrar ? <Toast tipo="sucesso" mensagem="Lançamento salvo." /> : null
}
