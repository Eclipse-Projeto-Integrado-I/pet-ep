"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

export async function marcarTodasLidas() {
  const supabase = await createClient()
  const { error } = await supabase.rpc("marcar_notificacoes_lidas")

  if (error) {
    redirect(`/notificacoes?erro=${encodeURIComponent(error.message)}`)
  }

  revalidatePath("/", "layout")
  redirect("/notificacoes")
}
