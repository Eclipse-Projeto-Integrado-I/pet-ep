export function codigoAtividade(id) {
  const texto = String(id ?? "")
  if (/^\d+$/.test(texto)) return `#AT-${texto.padStart(3, "0")}`
  return `#AT-${texto.slice(0, 6).toUpperCase()}`
}
