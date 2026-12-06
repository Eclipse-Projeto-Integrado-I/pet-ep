import { diaDoMomento, diasEntre, somarDias } from "@/components/formatos"

export const DIAS_PARA_REVISAO = 7

export function prazoDeRevisao(criadoEm, hoje) {
  const limite = somarDias(diaDoMomento(criadoEm), DIAS_PARA_REVISAO)
  const restantes = diasEntre(hoje, limite)
  return { limite, restantes, aberto: restantes >= 0 }
}

export function textoRestante(restantes) {
  if (restantes === 0) return "Último dia"
  return `${restantes} ${restantes === 1 ? "dia restante" : "dias restantes"}`
}

export function categoriaDoLancamento(lancamento) {
  if (lancamento.pontos < 0) return "Penalidade"
  return lancamento.atividade?.categoria ?? "—"
}
