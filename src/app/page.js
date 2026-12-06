import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import VisaoMembro from "./visao-membro"
import VisaoCoordenador from "./visao-coordenador"

export default async function HomePage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const { data: perfil } = await supabase
    .from("perfis")
    .select("nome, email, papel")
    .eq("id", user.id)
    .single()

  const nome = perfil?.nome || perfil?.email || ""

  if (perfil?.papel === "coordenador") {
    return <VisaoCoordenador nome={nome} />
  }

  return <VisaoMembro userId={user.id} nome={nome} />
}
