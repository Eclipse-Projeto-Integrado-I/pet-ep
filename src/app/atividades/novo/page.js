import CascaApp from "@/components/navegacao/casca-app"
import PainelFormulario from "@/components/ui/painel-formulario"
import Aviso from "@/components/ui/aviso"
import Botao from "@/components/ui/botao"
import CamposAtividade from "../campos-atividade"
import BotaoSalvar from "../[id]/editar/botao-salvar"
import { cadastrarAtividade } from "./actions"

export default async function NovaAtividadePage({ searchParams }) {
  const params = await searchParams
  const erro = params?.erro

  return (
    <CascaApp eyebrow="Catálogo de pontuação" titulo="Tipos de atividades" voltarMobile="/atividades">
      <PainelFormulario
        eyebrow="Novo cadastro"
        titulo="Novo tipo de atividade"
        descricao="A pontuação padrão será preenchida automaticamente nos lançamentos."
        voltarPara="/atividades"
        className="-mx-4 lg:mx-auto"
      >
        <form action={cadastrarAtividade} className="flex flex-col gap-4 lg:gap-6">
          {erro && <Aviso>{erro}</Aviso>}
          <CamposAtividade />
          <div className="flex flex-col gap-3 lg:flex-row-reverse lg:justify-start lg:gap-4">
            <BotaoSalvar texto="Salvar atividade" />
            <Botao variante="secundario" href="/atividades" className="w-full lg:w-auto">
              Cancelar
            </Botao>
          </div>
        </form>
      </PainelFormulario>
    </CascaApp>
  )
}
