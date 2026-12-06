import CascaApp from "@/components/navegacao/casca-app"
import PainelFormulario from "@/components/ui/painel-formulario"
import { criarConquista } from "../actions"
import FormularioConquista from "../formulario-conquista"

export default async function NovaConquistaPage({ searchParams }) {
  const { erro, nome, descricao, pontos_meta, cor, categoria } = await searchParams

  return (
    <CascaApp eyebrow="Gamificação" titulo="Conquistas e badges" voltarMobile="/conquistas">
      <PainelFormulario
        eyebrow="Nova meta"
        titulo="Nova conquista"
        descricao="Defina a meta de pontos. O badge é concedido automaticamente quando o membro atingi-la."
        voltarPara="/conquistas"
        className="-mx-4 lg:mx-auto"
      >
        <FormularioConquista
          action={criarConquista}
          erro={erro}
          valores={{
            nome: nome ?? "",
            descricao: descricao ?? "",
            pontos_meta: pontos_meta ?? "",
            cor: cor ?? "ouro",
            categoria: categoria ?? "Geral",
          }}
          textoBotao="Criar conquista"
        />
      </PainelFormulario>
    </CascaApp>
  )
}
