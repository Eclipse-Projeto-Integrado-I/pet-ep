import { hojeEmFortaleza, semestreAtivo } from "@/components/formatos"

export async function saldosDoSemestre(supabase, lancamentos) {
  const { data: semestres } = await supabase.from("semestres").select("data_inicio, data_fim, encerrado_em")
  const semestre = semestreAtivo(semestres, hojeEmFortaleza())
  const ids = [...new Set((lancamentos ?? []).map((l) => l.membro_id).filter(Boolean))]

  if (!semestre || ids.length === 0) {
    return { semestre: null, saldos: {} }
  }

  const { data } = await supabase
    .from("lancamentos")
    .select("membro_id, pontos")
    .in("membro_id", ids)
    .is("excluido_em", null)
    .gte("data_execucao", semestre.data_inicio)
    .lte("data_execucao", semestre.data_fim)

  const saldos = {}
  for (const id of ids) saldos[id] = 0
  for (const linha of data ?? []) saldos[linha.membro_id] += linha.pontos ?? 0

  return { semestre, saldos }
}
