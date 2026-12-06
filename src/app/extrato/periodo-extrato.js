import { periodoDoMes } from "@/lib/periodos"
import { hojeEmFortaleza } from "@/components/formatos"

export async function resolverPeriodoExtrato(supabase, valorPedido) {
  const hoje = hojeEmFortaleza()
  const mes = periodoDoMes(hoje)
  const nomeMes = mes.nome.split(" de ")[0]

  const { data: semestresBusca } = await supabase
    .from("semestres")
    .select("id, nome, data_inicio, data_fim")
    .lte("data_inicio", hoje)
    .order("data_inicio", { ascending: false })

  const semestres = semestresBusca ?? []
  const semestreAtual = semestres.find((s) => s.data_fim >= hoje)
  const padrao = semestreAtual ?? semestres[0] ?? null

  let semestre = null
  let ehMes = false
  if (valorPedido === "mes") {
    ehMes = true
  } else {
    semestre = semestres.find((s) => String(s.id) === valorPedido) ?? padrao
    ehMes = !semestre
  }

  const periodo = ehMes
    ? { inicio: mes.inicio, fim: mes.fim, valor: "mes", noPeriodo: "mês" }
    : { inicio: semestre.data_inicio, fim: semestre.data_fim, valor: String(semestre.id), noPeriodo: "semestre" }

  const opcoes = [
    { valor: "mes", rotulo: `Mês atual (${nomeMes})` },
    ...semestres.map((s) => ({
      valor: String(s.id),
      rotulo: s.data_fim >= hoje ? `Semestre corrente (${s.nome})` : `Semestre ${s.nome}`,
    })),
  ]

  return { periodo, ehMes, nomeMes, semestre, opcoes }
}
