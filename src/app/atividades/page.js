import CascaApp from "@/components/navegacao/casca-app"
import Botao from "@/components/ui/botao"
import Aviso from "@/components/ui/aviso"
import CardIndicador from "@/components/ui/card-indicador"
import { FOCO, HOVER } from "@/components/ui/estados-interacao"
import { IconeAlert, IconeFile, IconeGrid, IconePlus } from "@/components/icones"
import { CATEGORIAS } from "@/components/categorias"
import { diaDoMomento, hojeEmFortaleza, numero, semestreAtivo } from "@/components/formatos"
import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import ListaAtividades from "./lista-atividades"

export default async function AtividadesPage() {
  const supabase = await createClient()

  const [{ data, error }, { data: semestres }] = await Promise.all([
    supabase
      .from("atividades")
      .select("id, nome, descricao, foto_url, pontuacao, status, categoria, created_at, atualizado_em")
      .order("nome", { ascending: true }),
    supabase.from("semestres").select("nome, data_inicio, data_fim, encerrado_em"),
  ])

  const atividades = data ?? []
  const semestre = semestreAtivo(semestres, hojeEmFortaleza())
  const novas = semestre
    ? atividades.filter((a) => {
        const dia = diaDoMomento(a.created_at)
        return dia >= semestre.data_inicio && dia <= semestre.data_fim
      }).length
    : 0
  const penalidades = atividades.filter((a) => a.pontuacao < 0).length
  const categorias = CATEGORIAS.filter((c) => atividades.some((a) => a.categoria === c))
  const notaCategorias = categorias.length > 3 ? `${categorias.slice(0, 3).join(", ")}…` : categorias.join(", ")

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

      <div className="hidden grid-cols-3 gap-5 3xl:gap-[29px] lg:grid">
        <CardIndicador
          rotulo="Atividades cadastradas"
          valor={numero(atividades.length)}
          nota={semestre ? `${numero(novas)} ${novas === 1 ? "adicionada" : "adicionadas"} em ${semestre.nome}` : null}
          icone={IconeFile}
        />
        <CardIndicador
          rotulo="Categorias"
          valor={numero(categorias.length)}
          nota={notaCategorias || null}
          icone={IconeGrid}
        />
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
