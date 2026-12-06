import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { formatarData } from "@/lib/formatar-data"
import CascaApp from "@/components/navegacao/casca-app"
import Podio, { juntarNomes } from "@/components/podio"
import CardIndicador from "@/components/ui/card-indicador"
import Aviso from "@/components/ui/aviso"
import EstadoVazio from "@/components/ui/estado-vazio"
import { IconeSparkles, IconeTrophy } from "@/components/icones"
import { hojeEmFortaleza, numero, pontosComSinal, primeiroNome } from "@/components/formatos"
import FiltroRanking from "../ranking/filtro-ranking"

export default async function PodioPage({ searchParams }) {
  const { semestre: parametro } = await searchParams

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const hoje = hojeEmFortaleza()

  const { data: encerradosBusca } = await supabase
    .from("semestres")
    .select("id, nome, data_inicio, data_fim")
    .lt("data_fim", hoje)
    .order("data_fim", { ascending: false })

  const encerrados = encerradosBusca ?? []

  const { count: ativos } = await supabase
    .from("semestres")
    .select("id", { count: "exact", head: true })
    .lte("data_inicio", hoje)
    .gte("data_fim", hoje)
  const temSemestreAtivo = (ativos ?? 0) > 0

  const escolhido =
    encerrados.find((s) => String(s.id) === parametro) ?? encerrados[0] ?? null

  const anteriores = encerrados.map((s) => ({ valor: String(s.id), rotulo: `Semestre ${s.nome}` }))

  let ranking = []
  let erro = null
  let pontosAnterior = null
  let semestreAnterior = null

  if (escolhido) {
    const { data, error } = await supabase.rpc("ranking_periodo", {
      p_inicio: escolhido.data_inicio,
      p_fim: escolhido.data_fim,
    })
    ranking = data ?? []
    erro = error

    semestreAnterior = encerrados[encerrados.indexOf(escolhido) + 1] ?? null
    if (semestreAnterior && ranking.some((item) => item.eh_voce)) {
      const { data: dadosAnterior } = await supabase.rpc("ranking_periodo", {
        p_inicio: semestreAnterior.data_inicio,
        p_fim: semestreAnterior.data_fim,
      })
      pontosAnterior = (dadosAnterior ?? []).find((item) => item.eh_voce)?.pontos ?? null
    }
  }

  const vencedores = ranking.filter((item) => item.posicao <= 3 && item.pontos > 0)
  const degraus = [1, 2, 3].map((posicao) => ({
    posicao,
    membros: vencedores
      .filter((item) => item.posicao === posicao)
      .map((item) => ({
        ...item,
        rotuloCurto: item.eh_voce ? "Você" : primeiroNome(item.nome),
        rotuloLongo: item.eh_voce ? `${item.nome} (você)` : item.nome,
      })),
  }))

  const campeoes = degraus[0].membros.map((m) => m.nome)
  const alguemPontuou = vencedores.length > 0
  const eu = ranking.find((item) => item.eh_voce)

  const publicadoEm = escolhido?.publicado_em
  const fimCurto = escolhido ? formatarData(escolhido.data_fim).slice(0, 5) : ""
  const descricao = !escolhido
    ? null
    : publicadoEm
      ? `Resultado oficial publicado pela Diretoria de Gente e Gestão em ${formatarData(String(publicadoEm).slice(0, 10))}.`
      : `Semestre encerrado em ${formatarData(escolhido.data_fim)}.`

  return (
    <CascaApp
      eyebrow={escolhido ? `Semestre ${escolhido.nome} encerrado` : null}
      titulo="Pódio final do semestre"
      tituloMobile={escolhido ? `Pódio final ${escolhido.nome}` : "Pódio final"}
      descricao={descricao}
      acoes={
        <FiltroRanking
          ativo="anteriores"
          anteriores={anteriores}
          anteriorAtual={escolhido ? String(escolhido.id) : null}
          temSemestreAtivo={temSemestreAtivo}
        />
      }
    >
      <FiltroRanking
        variante="mobile"
        ativo="anteriores"
        temSemestreAtivo={temSemestreAtivo}
        anteriores={anteriores}
        anteriorAtual={escolhido ? String(escolhido.id) : null}
      />

      {erro && <Aviso>Erro ao carregar o pódio: {erro.message}</Aviso>}

      {!escolhido && (
        <EstadoVazio
          icone={IconeTrophy}
          titulo="Ainda não há semestre encerrado."
          descricao="O pódio aparece quando o primeiro semestre terminar."
        />
      )}

      {escolhido && !erro && !alguemPontuou && (
        <EstadoVazio icone={IconeTrophy} titulo="Nenhum membro pontuou neste semestre." />
      )}

      {escolhido && !erro && alguemPontuou && (
        <>
          <section className="flex flex-col items-center gap-[10px] rounded-2xl bg-pet-branco p-4 text-pet-escuro shadow-card lg:gap-3 lg:rounded-[20px] lg:px-6 lg:pt-8 lg:pb-0">
            <p className="text-[12px] font-extrabold tracking-[0.1em] uppercase opacity-60 lg:hidden">
              Semestre encerrado em {fimCurto}
            </p>
            <p className="text-center text-[20px] font-bold lg:hidden">Parabéns, {juntarNomes(campeoes)}!</p>
            <p className="hidden text-center text-[28px] font-bold lg:block">
              Parabéns, {juntarNomes(campeoes)}! 1º lugar no semestre {escolhido.nome}.
            </p>
            <IconeTrophy tamanho={28} className="lg:hidden" />
            <Podio degraus={degraus} variante="final" />
          </section>

          {eu && (
            <>
              <div className="flex gap-[10px] text-pet-escuro lg:hidden">
                <div className="flex min-w-0 flex-1 flex-col gap-1 rounded-[14px] bg-pet-branco p-3 shadow-card">
                  <p className="text-[12px] font-semibold opacity-70">Sua colocação</p>
                  <p className="text-[18px] font-extrabold">{eu.posicao}º lugar</p>
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1 rounded-[14px] bg-pet-branco p-3 shadow-card">
                  <p className="text-[12px] font-semibold opacity-70">Pontuação final</p>
                  <p className="text-[18px] font-extrabold">{numero(eu.pontos)} pts</p>
                </div>
                <div className="min-w-0 flex-1" />
              </div>

              <div className="hidden grid-cols-3 gap-5 min-[1600px]:gap-[29px] lg:grid">
                <CardIndicador
                  rotulo="Sua colocação final"
                  valor={`${eu.posicao}º lugar`}
                  nota={`Entre ${ranking.length} membros ativos`}
                  icone={IconeTrophy}
                />
                <CardIndicador
                  rotulo="Sua pontuação final"
                  valor={`${numero(eu.pontos)} pts`}
                  nota={
                    pontosAnterior !== null
                      ? `${pontosComSinal(eu.pontos - pontosAnterior)} em relação a ${semestreAnterior.nome}`
                      : null
                  }
                  icone={IconeSparkles}
                />
              </div>
            </>
          )}
        </>
      )}
    </CascaApp>
  )
}
