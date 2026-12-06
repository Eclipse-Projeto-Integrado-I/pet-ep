import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import CascaApp from "@/components/navegacao/casca-app"
import PainelFormulario from "@/components/ui/painel-formulario"
import { editarConquista } from "../../actions"
import FormularioConquista from "../../formulario-conquista"

export default async function EditarConquistaPage({ params, searchParams }) {
  const { id } = await params
  const { erro, nome, descricao, pontos_meta, cor, categoria } = await searchParams

  const supabase = await createClient()

  const { data: conquista } = await supabase
    .from("conquistas")
    .select("id, nome, descricao, pontos_meta, cor, categoria")
    .eq("id", id)
    .maybeSingle()

  if (!conquista) {
    notFound()
  }

  const valores = {
    nome: nome ?? conquista.nome,
    descricao: descricao ?? conquista.descricao ?? "",
    pontos_meta: pontos_meta ?? String(conquista.pontos_meta),
    cor: cor ?? conquista.cor,
    categoria: categoria ?? conquista.categoria,
  }

  return (
    <CascaApp eyebrow="Gamificação" titulo="Conquistas e badges" voltarMobile="/conquistas">
      <PainelFormulario
        eyebrow="Edição"
        titulo="Editar conquista"
        descricao={`Atualize os dados de ${conquista.nome}.`}
        voltarPara="/conquistas"
        className="-mx-4 lg:mx-auto"
      >
        <FormularioConquista
          action={editarConquista.bind(null, id)}
          erro={erro}
          valores={valores}
          textoBotao="Salvar alterações"
          aviso="Mudar a meta reajusta imediatamente quem tem (ou deixa de ter) essa medalha."
        />
      </PainelFormulario>
    </CascaApp>
  )
}
