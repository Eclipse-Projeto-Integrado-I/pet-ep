// Badge de status do Figma (componente "Badge de status"): ponto + texto.
//
// Exemplos:
//   <Badge status="ativo" />                 → "Ativo"
//   <Badge status="inativo" />               → "Inativo"
//   <Badge status="excluido" />              → "Excluído" (cinza, §0.3 do handoff)
//   <Badge status="pendente">Em análise</Badge>   (texto próprio)
//
// "confirmado" usa a variante "Publicado" do Figma (exibida como "Confirmado").

const ESTILOS = {
  pendente: { fundo: "bg-pet-destaque-2/40", ponto: "bg-pet-escuro", texto: "Pendente" },
  aprovada: { fundo: "bg-pet-sucesso/16", ponto: "bg-pet-sucesso", texto: "Aprovada" },
  rejeitada: { fundo: "bg-pet-erro/14", ponto: "bg-pet-erro", texto: "Rejeitada" },
  ativo: { fundo: "bg-pet-sucesso/16", ponto: "bg-pet-sucesso", texto: "Ativo" },
  inativo: { fundo: "bg-pet-cinza-escuro/22", ponto: "bg-pet-cinza-escuro", texto: "Inativo" },
  excluido: { fundo: "bg-pet-cinza-escuro/22", ponto: "bg-pet-cinza-escuro", texto: "Excluído" },
  confirmado: { fundo: "bg-pet-destaque-1/20", ponto: "bg-pet-destaque-1", texto: "Confirmado" },
}

export default function Badge({ status = "pendente", children, className = "" }) {
  const estilo = ESTILOS[status] ?? ESTILOS.pendente

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-[14px] py-[6px] text-[16px] font-bold whitespace-nowrap text-pet-escuro ${estilo.fundo} ${className}`}
    >
      <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${estilo.ponto}`} />
      {children ?? estilo.texto}
    </span>
  )
}
