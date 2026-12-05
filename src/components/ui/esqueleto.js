// Estado "carregando" do Figma: blocos cinza-claro no lugar do conteúdo.
// (O Figma não tem animação, então os blocos são estáticos.)
//
// Exemplos:
//   <Esqueleto className="h-4 w-60" />   → um bloco solto
//   <CardEsqueleto />                    → card indicador carregando

export function Esqueleto({ className = "" }) {
  return <div aria-hidden="true" className={`rounded-[10px] bg-pet-cinza-claro ${className}`} />
}

// Card indicador carregando.
// Desktop: 180×22, 220×52, 240×16. Mobile: 120×14, 180×36, 220×12.
export function CardEsqueleto({ className = "" }) {
  return (
    <div
      aria-busy="true"
      className={`flex flex-col gap-3 rounded-2xl bg-pet-branco p-5 shadow-card md:gap-[18px] md:rounded-[20px] md:p-8 ${className}`}
    >
      <Esqueleto className="h-[14px] w-[120px] md:h-[22px] md:w-[180px]" />
      <Esqueleto className="h-9 w-[180px] md:h-[52px] md:w-[220px]" />
      <Esqueleto className="h-3 w-[220px] rounded-lg md:h-4 md:w-[240px]" />
    </div>
  )
}
