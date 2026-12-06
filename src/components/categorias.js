export const CATEGORIAS = ["Ensino", "Pesquisa", "Extensão", "Gestão", "Geral"]

export function categoriaValida(valor) {
  return CATEGORIAS.includes(valor) ? valor : null
}
