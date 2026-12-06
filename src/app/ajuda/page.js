import CascaApp from "@/components/navegacao/casca-app"
import { FOCO, HOVER } from "@/components/ui/estados-interacao"
import { IconeAward, IconeMail, IconePlus, IconeTrophy } from "@/components/icones"

const EMAIL_DIRETORIA = "gg.petproducao@ufc.br"

const PERGUNTAS = [
  {
    icone: IconePlus,
    titulo: "Como ganho pontos?",
    tituloMobile: "Como ganho pontos?",
    texto:
      "Cada atividade (artigo, monitoria, organização de evento…) tem uma pontuação padrão definida pela Diretoria de Gente e Gestão. Os pontos entram no seu extrato assim que a coordenação faz o lançamento.",
    textoMobile:
      "Cada atividade tem uma pontuação padrão. Os pontos entram no extrato quando a coordenação faz o lançamento.",
  },
  {
    icone: IconeAward,
    titulo: "Como funcionam as conquistas?",
    tituloMobile: "Como ganho badges?",
    texto: "Os badges são concedidos automaticamente quando o seu total acumulado de pontos atinge a meta de cada conquista.",
    textoMobile: "Automaticamente, quando seu total acumulado de pontos atinge a meta.",
  },
  {
    icone: IconeTrophy,
    titulo: "Quando o ranking reinicia?",
    tituloMobile: "Quando o ranking reinicia?",
    texto:
      "A cada semestre letivo. Ao final, o pódio é publicado e seu histórico continua disponível em “Semestres anteriores”.",
    textoMobile: "A cada semestre. O pódio final fica em “Ranking › Anteriores”.",
  },
]

export default function AjudaPage() {
  return (
    <CascaApp
      eyebrow="Central de ajuda"
      titulo="Como funciona a pontuação"
      tituloMobile="Como funciona"
      descricao="Tudo o que você precisa saber sobre pontos, conquistas e ranking."
      voltarMobile="/perfil"
    >
      <ul className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:gap-5 min-[1600px]:gap-[29px]">
        {PERGUNTAS.map(({ icone: Icone, titulo, tituloMobile, texto, textoMobile }) => (
          <li key={titulo} className="flex flex-col gap-3 rounded-2xl bg-pet-branco p-4 text-pet-escuro shadow-card lg:gap-4 lg:rounded-[20px] lg:p-7">
            <div className="flex items-center gap-3 lg:flex-col lg:items-start lg:gap-4">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-pet-destaque-2 lg:size-12">
                <Icone tamanho={18} className="lg:size-6" />
              </span>
              <h2 className="text-[17px] font-bold lg:text-[22px]">
                <span className="lg:hidden">{tituloMobile}</span>
                <span className="hidden lg:inline">{titulo}</span>
              </h2>
            </div>
            <p className="text-[15px] font-medium opacity-80 lg:text-[17px]">
              <span className="lg:hidden">{textoMobile}</span>
              <span className="hidden lg:inline">{texto}</span>
            </p>
          </li>
        ))}
      </ul>

      <a
        href={`mailto:${EMAIL_DIRETORIA}`}
        className={`flex items-center gap-4 rounded-2xl bg-pet-escuro p-5 text-pet-branco lg:rounded-[20px] lg:px-8 lg:py-6 ${HOVER} ${FOCO}`}
      >
        <IconeMail tamanho={24} className="shrink-0 text-pet-destaque-2" />
        <span className="flex flex-col gap-1">
          <span className="text-[17px] font-bold lg:text-[20px]">Ainda com dúvidas?</span>
          <span className="text-[14px] font-medium opacity-80 lg:text-[16px]">
            Fale com a Diretoria de Gente e Gestão: {EMAIL_DIRETORIA}
          </span>
        </span>
      </a>
    </CascaApp>
  )
}
