import CascaApp from "@/components/navegacao/casca-app"
import PainelFormulario from "@/components/ui/painel-formulario"
import FormularioCadastro from "./formulario-cadastro"

export default async function NovoMembroPage({ searchParams }) {
  const params = await searchParams
  const erro = params?.erro

  return (
    <CascaApp eyebrow="Gestão do grupo" titulo="Membros PET" voltarMobile="/membros">
      <PainelFormulario
        eyebrow="Novo cadastro"
        titulo={
          <>
            <span className="md:hidden">Cadastrar membro</span>
            <span className="hidden md:inline">Cadastrar novo membro</span>
          </>
        }
        descricao={
          <>
            <span className="md:hidden">O acesso é feito com o e-mail institucional da UFC.</span>
            <span className="hidden md:inline">O membro acessará a plataforma com o e-mail institucional da UFC.</span>
          </>
        }
        voltarPara="/membros"
        className="-mx-4 md:mx-auto"
      >
        <FormularioCadastro erroServidor={erro} />
      </PainelFormulario>
    </CascaApp>
  )
}
