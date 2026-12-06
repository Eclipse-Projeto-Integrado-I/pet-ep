import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import CascaApp from "@/components/navegacao/casca-app"
import PainelFormulario from "@/components/ui/painel-formulario"
import Aviso from "@/components/ui/aviso"
import Botao from "@/components/ui/botao"
import Campo from "@/components/ui/campo"
import { IconeMail } from "@/components/icones"
import { atualizarMembro } from "../../actions"
import BotaoSalvar from "./botao-salvar"

export default async function EditarMembroPage({ params, searchParams }) {
  const { id } = await params
  const sp = await searchParams
  const erro = sp?.erro

  const supabase = await createClient()

  const { data: membro } = await supabase
    .from("perfis")
    .select("id, nome, email, curso, data_ingresso")
    .eq("id", id)
    .single()

  if (!membro) {
    notFound()
  }

  return (
    <CascaApp eyebrow="Gestão do grupo" titulo="Membros PET" voltarMobile="/membros">
      <PainelFormulario
        eyebrow="Edição"
        titulo="Editar membro"
        descricao={`Atualize os dados de ${membro.nome}. O histórico de pontos não muda.`}
        voltarPara="/membros"
        className="-mx-4 lg:mx-auto"
      >
        <form action={atualizarMembro} className="flex flex-col gap-4 lg:gap-6">
          <input type="hidden" name="id" value={membro.id} />

          {erro && <Aviso>{erro}</Aviso>}

          <Campo rotulo="Nome completo *" name="nome" type="text" required defaultValue={membro.nome} />

          <Campo
            rotulo="E-mail institucional *"
            name="email"
            type="email"
            required
            defaultValue={membro.email}
            icone={IconeMail}
          />

          <div className="flex flex-col gap-4 lg:flex-row lg:gap-5">
            <Campo
              rotulo="Curso *"
              name="curso"
              como="select"
              required
              defaultValue={membro.curso ?? "Engenharia de Produção"}
              className="lg:flex-1"
            >
              <option value="Engenharia de Produção">Engenharia de Produção</option>
            </Campo>
            <Campo
              rotulo="Ingresso no PET *"
              name="dataIngresso"
              id="dataIngresso"
              type="date"
              required
              defaultValue={membro.data_ingresso}
              className="lg:flex-1"
            />
          </div>

          <Aviso tipo="info">Se o e-mail mudar, o membro passa a entrar com o novo endereço.</Aviso>

          <div className="flex flex-col gap-3 lg:flex-row-reverse lg:justify-start lg:gap-4">
            <BotaoSalvar />
            <Botao variante="secundario" href="/membros" className="w-full lg:w-auto">
              Cancelar
            </Botao>
          </div>
        </form>
      </PainelFormulario>
    </CascaApp>
  )
}
