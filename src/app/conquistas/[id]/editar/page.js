import Link from "next/link"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { editarConquista } from "../../actions"
import FormularioConquista from "../../formulario-conquista"

export default async function EditarConquistaPage({ params, searchParams }) {
  const { id } = await params
  const { erro, nome, descricao, pontos_meta, cor } = await searchParams

  const supabase = await createClient()
  const { data: conquista } = await supabase
    .from("conquistas")
    .select("id, nome, descricao, pontos_meta, cor")
    .eq("id", id)
    .maybeSingle()

  // Id inexistente ou inválido (ex: "abc") não devolve dados.
  if (!conquista) {
    notFound()
  }

  // Se voltou de um erro, mostra o que foi digitado; senão, o que está salvo.
  const valores = {
    nome: nome ?? conquista.nome,
    descricao: descricao ?? conquista.descricao ?? "",
    pontos_meta: pontos_meta ?? String(conquista.pontos_meta),
    cor: cor ?? conquista.cor,
  }

  return (
    <div className="min-h-screen bg-white px-8 py-12">
      <div className="max-w-xl mx-auto">
        <Link
          href="/conquistas"
          className="text-sm text-[#8892A6] hover:text-[#12192B] underline underline-offset-2"
        >
          ← Voltar para conquistas
        </Link>

        <h1 className="mt-4 mb-8 font-bold text-3xl text-[#12192B]">
          Editar conquista
        </h1>

        <FormularioConquista
          action={editarConquista.bind(null, id)}
          erro={erro}
          valores={valores}
          textoBotao="Salvar alterações"
          aviso="Mudar a meta reajusta imediatamente quem tem (ou deixa de ter) essa medalha."
        />
      </div>
    </div>
  )
}