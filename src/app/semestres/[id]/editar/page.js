import Link from "next/link"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { editarSemestre } from "../../actions"
import FormularioSemestre from "../../formulario-semestre"

export default async function EditarSemestrePage({ params, searchParams }) {
  const { id } = await params
  const { erro, nome, data_inicio, data_fim } = await searchParams

  const supabase = await createClient()
  const { data: semestre } = await supabase
    .from("semestres")
    .select("id, nome, data_inicio, data_fim")
    .eq("id", id)
    .maybeSingle()

  if (!semestre) {
    notFound()
  }

  // Se voltou de um erro, mostra o que foi digitado; senão, os dados salvos.
  const valores = {
    nome: nome ?? semestre.nome,
    data_inicio: data_inicio ?? semestre.data_inicio,
    data_fim: data_fim ?? semestre.data_fim,
  }

  return (
    <div className="min-h-screen bg-white px-8 py-12">
      <div className="max-w-xl mx-auto">
        <Link
          href="/semestres"
          className="text-sm text-[#8892A6] hover:text-[#12192B] underline underline-offset-2"
        >
          ← Voltar para semestres
        </Link>

        <h1 className="mt-4 mb-8 font-bold text-3xl text-[#12192B]">
          Editar semestre
        </h1>

        <FormularioSemestre
          action={editarSemestre.bind(null, id)}
          erro={erro}
          valores={valores}
          textoBotao="Salvar alterações"
          aviso="Alterar as datas muda quais lançamentos entram no ranking deste semestre. Lançamentos que ficarem fora do período deixam de contar."
        />
      </div>
    </div>
  )
}