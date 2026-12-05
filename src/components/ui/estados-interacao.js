// ============================================================================
// ESTADOS DE HOVER E FOCO — NÃO ESTÃO NO FIGMA (combinado na Tarefa 2)
//
// Foram adicionados para acessibilidade (navegação por teclado) e como teste.
// Todos os componentes de src/components/ui usam estas constantes.
//
// PARA REVERTER: troque o valor de cada constante por "" (texto vazio).
// Nenhum outro arquivo precisa mudar.
// ============================================================================

// Contorno turquesa quando o elemento recebe foco pelo teclado.
export const FOCO =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pet-destaque-1"

// Mesmo contorno, para caixas de campo (o foco está no input dentro delas).
export const FOCO_CAMPO =
  "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-pet-destaque-1"

// Hover leve nos botões.
export const HOVER = "hover:opacity-90"
