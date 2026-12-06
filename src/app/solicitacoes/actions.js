"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

function voltarComErro(mensagem) {
  redirect(`/solicitacoes?erro=${encodeURIComponent(mensagem)}`)
}

export async function aprovarSolicitacao(formData) {
  const id = Number(formData.get("id"))
  const pontos = Number(String(formData.get("pontos") ?? "").trim())
  const comentario = String(formData.get("comentario") ?? "").trim()

  if (!Number.isInteger(id) || id <= 0) voltarComErro("Solicitação inválida.")
  if (!Number.isInteger(pontos)) voltarComErro("Informe a nova pontuação.")

  const supabase = await createClient()
  const { error } = await supabase.rpc("aprovar_solicitacao", {
    p_id: id,
    p_pontos: pontos,
    p_comentario: comentario || null,
  })

  if (error) voltarComErro(error.message)

  revalidatePath("/solicitacoes")
  revalidatePath("/ranking")
  redirect("/solicitacoes?ok=solicitacao-aprovada")
}

export async function rejeitarSolicitacao(formData) {
  const id = Number(formData.get("id"))
  const justificativa = String(formData.get("justificativa") ?? "").trim()

  if (!Number.isInteger(id) || id <= 0) voltarComErro("Solicitação inválida.")
  if (!justificativa) voltarComErro("A justificativa é obrigatória para rejeitar.")
  if (justificativa.length > 500) voltarComErro("A justificativa deve ter no máximo 500 caracteres.")

  const supabase = await createClient()
  const { error } = await supabase.rpc("rejeitar_solicitacao", { p_id: id, p_justificativa: justificativa })

  if (error) voltarComErro(error.message)

  revalidatePath("/solicitacoes")
  redirect("/solicitacoes?ok=solicitacao-rejeitada")
}
