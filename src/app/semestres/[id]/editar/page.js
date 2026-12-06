import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import CascaApp from "@/components/navegacao/casca-app"
import PainelFormulario from "@/components/ui/painel-formulario"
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

  const valores = {
    nome: nome ?? semestre.nome,
    data_inicio: data_inicio ?? semestre.data_inicio,
    data_fim: data_fim ?? semestre.data_fim,
  }

  return (
    <CascaApp eyebrow="Configurações" titulo="Semestre letivo" voltarMobile="/semestres">
      <PainelFormulario
        eyebrow="Edição"
        titulo={`Editar semestre ${semestre.nome}`}
        descricao="Corrija o nome ou as datas do semestre."
        voltarPara="/semestres"
        className="-mx-4 lg:mx-auto"
      >
        <FormularioSemestre
          action={editarSemestre.bind(null, id)}
          erro={erro}
          valores={valores}
          textoBotao="Salvar alterações"
          aviso="Alterar as datas muda quais lançamentos entram no ranking deste semestre. Lançamentos que ficarem fora do período deixam de contar."
        />
      </PainelFormulario>
    </CascaApp>
  )
}
