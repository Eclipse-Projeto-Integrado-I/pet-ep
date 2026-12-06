const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"]

function partes(dataIso) {
  const [ano, mes, dia] = dataIso.split("-")
  return { ano, mes: MESES[Number(mes) - 1], dia }
}

export function dataCurta(dataIso) {
  if (!dataIso) return "—"
  const { mes, dia } = partes(dataIso)
  return `${dia} ${mes}`
}

export function dataComAno(dataIso) {
  if (!dataIso) return "—"
  const { ano, mes, dia } = partes(dataIso)
  return `${dia} ${mes} ${ano}`
}

export function periodoCurto(inicioIso, fimIso) {
  const inicio = partes(inicioIso)
  const fim = partes(fimIso)
  const comecoTexto =
    inicio.ano === fim.ano ? `${inicio.dia} ${inicio.mes}` : `${inicio.dia} ${inicio.mes} ${inicio.ano}`
  return `${comecoTexto} — ${fim.dia} ${fim.mes} ${fim.ano}`
}

export function pontosComSinal(pontos) {
  if (pontos > 0) return `+${pontos} pts`
  if (pontos < 0) return `−${Math.abs(pontos)} pts`
  return "0 pts"
}

export function corDosPontos(pontos) {
  if (pontos > 0) return "text-pet-sucesso"
  if (pontos < 0) return "text-pet-erro"
  return "text-pet-escuro"
}

export function numero(valor) {
  return Number(valor).toLocaleString("pt-BR")
}

export function primeiroNome(nome) {
  return (nome ?? "").trim().split(/\s+/)[0] || ""
}

export function hojeEmFortaleza() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "America/Fortaleza" })
}

export function diasEntre(inicioIso, fimIso) {
  const umDia = 24 * 60 * 60 * 1000
  return Math.round((Date.parse(fimIso) - Date.parse(inicioIso)) / umDia)
}

export function nomeParaExibir(perfil) {
  if (perfil?.nome) return perfil.nome
  return (perfil?.email ?? "").split("@")[0]
}
export function semestreAtivo(semestres, hoje) {
  return (semestres ?? []).find((s) => !s.encerrado_em && s.data_inicio <= hoje && s.data_fim >= hoje) ?? null
}

export function diaDoMomento(momento) {
  if (!momento) return null
  return new Date(momento).toLocaleDateString("en-CA", { timeZone: "America/Fortaleza" })
}

export function somarDias(dataIso, dias) {
  const data = new Date(`${dataIso}T12:00:00Z`)
  data.setUTCDate(data.getUTCDate() + dias)
  return data.toISOString().slice(0, 10)
}
