import CascaApp from "@/components/navegacao/casca-app"
import PainelFormulario from "@/components/ui/painel-formulario"
import { criarSemestre } from "../actions"
import FormularioSemestre from "../formulario-semestre"

export default async function NovoSemestrePage({ searchParams }) {
  const { erro, nome, data_inicio, data_fim } = await searchParams

  return (
    <CascaApp eyebrow="Configurações" titulo="Semestre letivo" voltarMobile="/semestres">
      <PainelFormulario
        eyebrow="Novo cadastro"
        titulo="Novo semestre"
        descricao="Cada semestre soma só os lançamentos com data de execução dentro do seu período."
        voltarPara="/semestres"
        className="-mx-4 lg:mx-auto"
      >
        <FormularioSemestre
          action={criarSemestre}
          erro={erro}
          valores={{
            nome: nome ?? "",
            data_inicio: data_inicio ?? "",
            data_fim: data_fim ?? "",
          }}
          textoBotao="Cadastrar semestre"
        />
      </PainelFormulario>
    </CascaApp>
  )
}
