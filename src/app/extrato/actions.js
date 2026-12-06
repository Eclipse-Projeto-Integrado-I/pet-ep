"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

export async function solicitarAjuste(formData) {
  const lancamento = Number(formData.get("lancamento"))
  const motivo = String(formData.get("motivo") ?? "").trim()
  const sugeridoTexto = String(formData.get("pontos_sugeridos") ?? "").trim()
  const sugerido = sugeridoTexto === "" ? null : Number(sugeridoTexto)

  const voltarComErro = (mensagem) => redirect(`/extrato?erro=${encodeURIComponent(mensagem)}`)

  if (!Number.isInteger(lancamento) || lancamento <= 0) {
    voltarComErro("Lançamento inválido.")
  }

  if (!motivo) {
    voltarComErro("Informe o motivo da solicitação.")
  }

  if (motivo.length > 500) {
    voltarComErro("O motivo deve ter no máximo 500 caracteres.")
  }

  if (sugerido !== null && !Number.isInteger(sugerido)) {
    voltarComErro("A pontuação esperada deve ser um número inteiro.")
  }

  const supabase = await createClient()
  const { error } = await supabase.rpc("solicitar_ajuste", {
    p_lancamento: lancamento,
    p_motivo: motivo,
    p_pontos_sugeridos: sugerido,
  })

  if (error) {
    voltarComErro(error.message)
  }

  revalidatePath("/extrato")
  redirect("/extrato/solicitacoes?ok=solicitacao-enviada")
}
