import CascaApp from "@/components/navegacao/casca-app"
import Botao from "@/components/ui/botao"
import Aviso from "@/components/ui/aviso"
import CardIndicador from "@/components/ui/card-indicador"
import { FOCO, HOVER } from "@/components/ui/estados-interacao"
import { IconeAlert, IconeFile, IconePlus } from "@/components/icones"
import { numero } from "@/components/formatos"
import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import ListaAtividades from "./lista-atividades"

export default async function AtividadesPage() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("atividades")
    .select("id, nome, descricao, foto_url, pontuacao, status")
    .order("nome", { ascending: true })

  const atividades = data ?? []
  const penalidades = atividades.filter((a) => a.pontuacao < 0).length

  return (
    <CascaApp
      eyebrow="Catálogo de pontuação"
      titulo="Tipos de atividades"
      descricao="Defina as atividades válidas no semestre e suas pontuações padrão."
      voltarMobile="/mais"
      acoes={
        <Botao href="/atividades/novo" icone={IconePlus}>
          Nova atividade
        </Botao>
      }
    >
      {error && <Aviso>Erro ao carregar as atividades: {error.message}</Aviso>}

      <div className="hidden grid-cols-3 gap-5 min-[1600px]:gap-[29px] lg:grid">
        <CardIndicador rotulo="Atividades cadastradas" valor={numero(atividades.length)} icone={IconeFile} />
        <div />
        <CardIndicador rotulo="Penalidades" valor={numero(penalidades)} nota="Pontuação negativa" icone={IconeAlert} />
      </div>

      <div className="flex items-center gap-[10px] lg:hidden">
        <p className="flex-1 text-[14px] font-semibold opacity-75">
          {atividades.length} {atividades.length === 1 ? "atividade" : "atividades"}
        </p>
        <Link
          href="/atividades/novo"
          className={`inline-flex items-center gap-[10px] rounded-full bg-pet-destaque-2 px-4 py-[10px] text-[15px] font-bold text-pet-escuro ${HOVER} ${FOCO}`}
        >
          <IconePlus tamanho={22} />
          Nova
        </Link>
      </div>

      <ListaAtividades atividades={atividades} />
    </CascaApp>
  )
}
