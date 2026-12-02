// Calcula o mês civil que contém a data de hoje.
// "hoje" chega como texto AAAA-MM-DD (já no fuso de Fortaleza).
// Usamos Date.UTC para o resultado não depender do fuso do servidor.
export function periodoDoMes(hoje) {
  const [ano, mes] = hoje.split("-").map(Number)

  // Dia 0 do mês seguinte = último dia do mês atual.
  const ultimoDia = new Date(Date.UTC(ano, mes, 0)).getUTCDate()
  const mm = String(mes).padStart(2, "0")

  return {
    inicio: `${ano}-${mm}-01`,
    fim: `${ano}-${mm}-${String(ultimoDia).padStart(2, "0")}`,
    // Ex: "dezembro de 2026"
    nome: new Date(Date.UTC(ano, mes - 1, 1)).toLocaleDateString("pt-BR", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }),
  }
}