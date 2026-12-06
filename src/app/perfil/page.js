import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { logout } from "@/app/login/actions"
import CascaApp from "@/components/navegacao/casca-app"
import Avatar from "@/components/ui/avatar"
import Badge from "@/components/ui/badge"
import Botao from "@/components/ui/botao"
import CardIndicador from "@/components/ui/card-indicador"
import { FOCO, HOVER } from "@/components/ui/estados-interacao"
import {
  IconeAward,
  IconeBell,
  IconeChevron,
  IconeHelp,
  IconeLogout,
  IconeMail,
  IconeSparkles,
} from "@/components/icones"
import { dataComAno, hojeEmFortaleza, nomeParaExibir, numero, semestreAtivo } from "@/components/formatos"

const EMAIL_DIRETORIA = "gg.petproducao@ufc.br"

function mesAno(dataIso) {
  if (!dataIso) return null
  const [, mes, ano] = dataComAno(dataIso).split(" ")
  return `${mes}/${ano}`
}

function LinhaLink({ href, icone: Icone, titulo, descricao, valor }) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 border-b border-pet-cinza-claro px-4 py-[14px] last:border-b-0 lg:px-8 lg:py-5 ${HOVER} ${FOCO}`}
    >
      {Icone && <Icone tamanho={22} className="lg:hidden" />}
      <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
        <span className="text-[15px] font-semibold lg:text-[18px] lg:font-bold">{titulo}</span>
        {descricao && <span className="hidden text-[15px] font-medium opacity-65 lg:block">{descricao}</span>}
      </span>
      {valor && <span className="text-[13px] font-medium opacity-65">{valor}</span>}
      <IconeChevron tamanho={20} />
    </Link>
  )
}

function Dados({ linhas }) {
  return (
    <dl className="flex w-full flex-col gap-3 border-t-[1.5px] border-pet-cinza-claro pt-4 text-[15px] lg:text-[16px]">
      {linhas.map(([rotulo, valor]) => (
        <div key={rotulo} className="flex justify-between gap-3">
          <dt className="font-medium opacity-65">{rotulo}</dt>
          <dd className="text-right font-bold">{valor}</dd>
        </div>
      ))}
    </dl>
  )
}

export default async function PerfilPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const { data: perfil } = await supabase
    .from("perfis")
    .select("nome, email, papel, curso, data_ingresso, status")
    .eq("id", user.id)
    .single()

  const nome = nomeParaExibir(perfil)
  const membro = perfil?.papel === "membro"
  const hoje = hojeEmFortaleza()

  const { data: semestresBusca } = await supabase
    .from("semestres")
    .select("id, nome, data_inicio, data_fim, encerrado_em")
    .lte("data_inicio", hoje)
    .order("data_inicio", { ascending: false })

  const semestres = semestresBusca ?? []
  const semestre = semestreAtivo(semestres, hoje)

  let eu = null
  let conquistas = []

  if (membro) {
    const [ranking, conquistasBusca] = await Promise.all([
      semestre
        ? supabase.rpc("ranking_periodo", { p_inicio: semestre.data_inicio, p_fim: semestre.data_fim })
        : Promise.resolve({ data: [] }),
      supabase.rpc("conquistas_do_membro"),
    ])
    eu = (ranking.data ?? []).find((item) => item.eh_voce) ?? null
    conquistas = conquistasBusca.data ?? []
  }

  const conquistadas = conquistas.filter((c) => c.conquistada).length
  const ativo = perfil?.status !== "inativo"

  const linhas = membro
    ? [
        ["Curso", perfil?.curso ?? "—"],
        ["Ingresso no PET", dataComAno(perfil?.data_ingresso)],
        ["Semestre atual", semestre?.nome ?? "Sem semestre ativo"],
      ]
    : [
        ["Papel", "Coordenação"],
        ["Semestre atual", semestre?.nome ?? "Sem semestre ativo"],
      ]

  const etiqueta = membro ? (
    <Badge status={ativo ? "ativo" : "inativo"}>{ativo ? "Membro ativo" : "Membro inativo"}</Badge>
  ) : (
    <Badge status="ativo">Coordenação</Badge>
  )

  const membroDesde = mesAno(perfil?.data_ingresso)

  return (
    <CascaApp
      eyebrow="Minha conta"
      titulo="Meu perfil"
      descricao="Seus dados de acesso e preferências."
      voltarMobile={membro ? undefined : "/mais"}
    >
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[470fr_924fr] lg:items-start lg:gap-5 3xl:gap-[29px]">
        <section className="flex flex-col items-center gap-3 rounded-2xl bg-pet-branco p-5 text-center text-pet-escuro shadow-card lg:gap-4 lg:rounded-[20px] lg:p-8">
          <div
            className={`flex w-full items-center gap-4 text-left lg:flex-col lg:text-center ${membro ? "" : "flex-col text-center"}`}
          >
            <Avatar nome={nome} tamanho={membro ? 72 : 88} className="lg:hidden" />
            <span className="hidden lg:block">
              <Avatar nome={nome} tamanho={112} />
            </span>
            <div className={`flex min-w-0 flex-col gap-1 lg:items-center lg:gap-3 ${membro ? "" : "items-center"}`}>
              <p className="text-[20px] font-bold lg:text-[26px]">{nome}</p>
              <p className="text-[13px] font-medium break-all opacity-65 lg:text-[16px]">
                {perfil?.email}
                {membro && membroDesde && <span className="lg:hidden"> · Membro desde {membroDesde}</span>}
              </p>
              <div className={membro ? "hidden lg:block" : ""}>{etiqueta}</div>
            </div>
          </div>
          <div className={`w-full ${membro ? "hidden lg:block" : ""}`}>
            <Dados linhas={linhas} />
          </div>
        </section>

        <div className="flex flex-col gap-4 lg:gap-5 3xl:gap-[29px]">
          {membro && (
            <>
              <div className="grid grid-cols-3 gap-[10px] lg:hidden">
                {[
                  [semestre ? numero(eu?.pontos ?? 0) : "—", "Pontos"],
                  [semestre && eu ? `${eu.posicao}º` : "—", "Posição"],
                  [String(conquistadas), "Badges"],
                ].map(([valor, rotulo]) => (
                  <div
                    key={rotulo}
                    className="flex flex-col items-center gap-1 rounded-[14px] bg-pet-branco p-3 text-pet-escuro shadow-card"
                  >
                    <span className="text-[20px] font-extrabold">{valor}</span>
                    <span className="text-[13px] font-medium opacity-70">{rotulo}</span>
                  </div>
                ))}
              </div>

              <div className="hidden grid-cols-2 gap-5 3xl:gap-[29px] lg:grid">
                <CardIndicador
                  rotulo="Pontuação"
                  valor={semestre ? `${numero(eu?.pontos ?? 0)} pts` : "—"}
                  nota={!semestre ? "Sem semestre ativo" : eu ? `${eu.posicao}º lugar no ranking` : null}
                  icone={IconeSparkles}
                />
                <CardIndicador
                  rotulo="Conquistas"
                  valor={`${conquistadas} ${conquistadas === 1 ? "badge" : "badges"}`}
                  nota={`de ${conquistas.length} ${conquistas.length === 1 ? "disponível" : "disponíveis"}`}
                  icone={IconeAward}
                />
              </div>
            </>
          )}

          <section className="overflow-hidden rounded-2xl bg-pet-branco text-pet-escuro shadow-card lg:rounded-[20px]">
            <header className="hidden flex-col gap-1 border-b-[1.5px] border-pet-cinza-claro px-8 py-6 lg:flex">
              <p className="text-[14px] font-extrabold tracking-[0.12em] uppercase opacity-60">Preferências</p>
              <h2 className="text-[26px] font-bold">Notificações e ajuda</h2>
            </header>
            {membro && (
              <div className="lg:hidden">
                <LinhaLink
                  href="/minhas-conquistas"
                  icone={IconeAward}
                  titulo="Minhas conquistas"
                  valor={`${conquistadas} ${conquistadas === 1 ? "badge" : "badges"}`}
                />
              </div>
            )}
            <LinhaLink
              href="/notificacoes"
              icone={IconeBell}
              titulo="Notificações"
              descricao="Avisos de lançamentos, solicitações, conquistas e prazos."
            />
            <LinhaLink
              href="/ajuda"
              icone={IconeHelp}
              titulo="Como funciona a pontuação"
              descricao="Regras de pontos, conquistas e ranking."
            />
            {membro && (
              <div className="lg:hidden">
                <LinhaLink href={`mailto:${EMAIL_DIRETORIA}`} icone={IconeMail} titulo="Fale com a Diretoria de GG" />
              </div>
            )}
          </section>

          <form action={logout}>
            <div className="hidden lg:block">
              <Botao type="submit" variante="perigo" pequeno icone={<IconeLogout tamanho={20} />}>
                Sair da conta
              </Botao>
            </div>
            <button
              type="submit"
              className={`flex w-full items-center justify-center gap-[10px] rounded-[14px] border-[1.5px] border-pet-erro bg-pet-branco p-[14px] text-[15px] font-bold text-pet-erro lg:hidden ${FOCO}`}
            >
              <IconeLogout tamanho={20} />
              Sair da conta
            </button>
          </form>
        </div>
      </div>
    </CascaApp>
  )
}
