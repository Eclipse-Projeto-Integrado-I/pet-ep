import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import CascaApp from "@/components/navegacao/casca-app"
import Aviso from "@/components/ui/aviso"
import Badge from "@/components/ui/badge"
import CardIndicador from "@/components/ui/card-indicador"
import EstadoVazio from "@/components/ui/estado-vazio"
import Medalha from "@/components/medalha"
import { IconeAward, IconeChart, IconeCheck, IconeSparkles } from "@/components/icones"
import { dataCurta, diaDoMomento, hojeEmFortaleza, numero, semestreAtivo } from "@/components/formatos"

function progressoDe(conquista) {
  if (!conquista.pontos_meta) return 100
  return Math.max(0, Math.min(100, Math.round((conquista.pontos_atuais / conquista.pontos_meta) * 100)))
}

function Barra({ valor, className = "" }) {
  return (
    <div className={`h-[6px] overflow-hidden rounded-full bg-pet-cinza-claro ${className}`}>
      <div className="barra-animada h-full rounded-full bg-pet-destaque-2" style={{ width: `${valor}%` }} />
    </div>
  )
}

export default async function MinhasConquistasPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const { data: perfil } = await supabase.from("perfis").select("papel").eq("id", user.id).single()

  if (perfil?.papel !== "membro") {
    redirect("/")
  }

  const hoje = hojeEmFortaleza()
  const { data: semestresBusca } = await supabase
    .from("semestres")
    .select("id, nome, data_inicio, data_fim, encerrado_em")
    .lte("data_inicio", hoje)
    .order("data_inicio", { ascending: false })

  const semestres = semestresBusca ?? []
  const semestre = semestreAtivo(semestres, hoje)

  const [{ data, error }, ranking] = await Promise.all([
    supabase.rpc("conquistas_do_membro"),
    semestre
      ? supabase.rpc("ranking_periodo", { p_inicio: semestre.data_inicio, p_fim: semestre.data_fim })
      : Promise.resolve({ data: [] }),
  ])

  const conquistas = [...(data ?? [])].sort((a, b) => a.pontos_meta - b.pontos_meta)
  const conquistadas = conquistas.filter((c) => c.conquistada)
  const proxima = conquistas.find((c) => !c.conquistada)
  const faltam = proxima ? proxima.pontos_meta - proxima.pontos_atuais : 0
  const eu = (ranking.data ?? []).find((item) => item.eh_voce)

  return (
    <CascaApp
      eyebrow="Gamificação"
      titulo="Minhas conquistas"
      descricao="Os badges são concedidos automaticamente quando você atinge a meta de pontos."
      voltarMobile="/perfil"
    >
      {error && <Aviso>Erro ao carregar as conquistas: {error.message}</Aviso>}

      {!error && conquistas.length === 0 ? (
        <EstadoVazio icone={IconeAward} titulo="Nenhuma conquista disponível ainda" />
      ) : (
        <>
          <div className="hidden grid-cols-3 gap-5 3xl:gap-[29px] lg:grid">
            <CardIndicador
              rotulo="Conquistadas"
              valor={`${conquistadas.length} de ${conquistas.length}`}
              nota="Continue pontuando!"
              icone={IconeAward}
            />
            {proxima ? (
              <CardIndicador
                rotulo="Próxima conquista"
                valor={`${progressoDe(proxima)}%`}
                nota={`${proxima.nome} · faltam ${numero(faltam)} pts`}
                icone={IconeSparkles}
              />
            ) : (
              <div />
            )}
            <CardIndicador
              rotulo="Sua pontuação"
              valor={semestre ? `${numero(eu?.pontos ?? 0)} pts` : "—"}
              nota={semestre ? `No semestre ${semestre.nome}` : "Sem semestre ativo"}
              icone={IconeChart}
            />
          </div>

          <section className="flex items-center gap-3 rounded-2xl bg-pet-branco p-4 text-pet-escuro shadow-card lg:hidden">
            <Medalha cor="ouro" tamanho={48} />
            <div className="flex min-w-0 flex-col gap-[2px]">
              <p className="text-[17px] font-bold">
                {conquistadas.length} de {conquistas.length} conquistadas
              </p>
              {proxima && (
                <p className="text-[13px] font-medium opacity-70">
                  Próxima: {proxima.nome} · faltam {numero(faltam)} pts
                </p>
              )}
            </div>
          </section>

          <ul className="overflow-hidden rounded-2xl bg-pet-branco text-pet-escuro shadow-card lg:hidden">
            {conquistas.map((conquista) => (
              <li
                key={conquista.id}
                className="flex items-center gap-3 border-b border-pet-cinza-claro px-4 py-3 last:border-b-0"
              >
                <Medalha cor={conquista.cor} conquistada={conquista.conquistada} tamanho={40} />
                <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
                  <p className="text-[16px] font-bold">{conquista.nome}</p>
                  <p className="text-[13px] font-medium opacity-70">
                    Meta: {conquista.categoria} · {numero(conquista.pontos_meta)} pts
                  </p>
                  {!conquista.conquistada && <Barra valor={progressoDe(conquista)} className="mt-1" />}
                </div>
                {conquista.conquistada ? (
                  <span
                    aria-label="Conquistada"
                    className="flex size-8 shrink-0 items-center justify-center rounded-full bg-pet-sucesso text-pet-branco"
                  >
                    <IconeCheck tamanho={18} />
                  </span>
                ) : (
                  <Badge status="pendente">{progressoDe(conquista)}%</Badge>
                )}
              </li>
            ))}
          </ul>

          <ul className="hidden grid-cols-2 gap-5 3xl:gap-[29px] lg:grid xl:grid-cols-3">
            {conquistas.map((conquista) => (
              <li
                key={conquista.id}
                className="flex flex-col gap-4 rounded-[20px] bg-pet-branco p-6 text-pet-escuro shadow-card"
              >
                <div className="flex items-center gap-4">
                  <Medalha cor={conquista.cor} conquistada={conquista.conquistada} tamanho={56} />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="text-[22px] font-bold">{conquista.nome}</p>
                    <p className="text-[15px] font-medium opacity-70">
                      Meta: {conquista.categoria} · {numero(conquista.pontos_meta)} pts
                    </p>
                  </div>
                </div>
                {conquista.conquistada ? (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <Badge status="ativo">Conquistada</Badge>
                    {conquista.conquistado_em && (
                      <span className="text-[15px] font-medium opacity-70">
                        Conquistada em {dataCurta(diaDoMomento(conquista.conquistado_em))}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    <Barra valor={progressoDe(conquista)} />
                    <div className="flex items-center gap-3">
                      <Badge status="pendente">Em progresso</Badge>
                      <span className="text-[15px] font-medium opacity-70">
                        Faltam {numero(conquista.pontos_meta - conquista.pontos_atuais)} pts
                      </span>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </CascaApp>
  )
}
