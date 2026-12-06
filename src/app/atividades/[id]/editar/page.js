import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import CascaApp from "@/components/navegacao/casca-app"
import PainelFormulario from "@/components/ui/painel-formulario"
import Aviso from "@/components/ui/aviso"
import Botao from "@/components/ui/botao"
import { atualizarAtividade } from "../../actions"
import CamposAtividade from "../../campos-atividade"
import BotaoSalvar from "./botao-salvar"

export default async function EditarAtividadePage({ params, searchParams }) {
  const { id } = await params
  const sp = await searchParams
  const erro = sp?.erro

  const supabase = await createClient()

  const { data: atividade } = await supabase
    .from("atividades")
    .select("id, nome, descricao, foto_url, pontuacao, categoria")
    .eq("id", id)
    .single()

  if (!atividade) {
    notFound()
  }

  return (
    <CascaApp eyebrow="Catálogo de pontuação" titulo="Tipos de atividades" voltarMobile="/atividades">
      <PainelFormulario
        eyebrow="Edição"
        titulo="Editar atividade"
        descricao="A nova pontuação vale para os próximos lançamentos; os já feitos não mudam."
        voltarPara="/atividades"
        className="-mx-4 lg:mx-auto"
      >
        <form action={atualizarAtividade} className="flex flex-col gap-4 lg:gap-6">
          <input type="hidden" name="id" value={atividade.id} />
          {erro && <Aviso>{erro}</Aviso>}
          <CamposAtividade
            nome={atividade.nome}
            descricao={atividade.descricao}
            pontuacao={atividade.pontuacao}
            categoria={atividade.categoria}
          />
          <div className="flex flex-col gap-3 lg:flex-row-reverse lg:justify-start lg:gap-4">
            <BotaoSalvar />
            <Botao variante="secundario" href="/atividades" className="w-full lg:w-auto">
              Cancelar
            </Botao>
          </div>
        </form>
      </PainelFormulario>
    </CascaApp>
  )
}
