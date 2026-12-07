export function Esqueleto({ className = "" }) {
  return <div aria-hidden="true" className={`esqueleto-brilho rounded-[10px] bg-pet-cinza-claro ${className}`} />
}

export function CardEsqueleto({ className = "" }) {
  return (
    <div
      aria-busy="true"
      className={`flex flex-col gap-3 rounded-2xl bg-pet-branco p-5 shadow-card lg:gap-[18px] lg:rounded-[20px] lg:p-8 ${className}`}
    >
      <Esqueleto className="h-[14px] w-[120px] lg:h-[22px] lg:w-[180px]" />
      <Esqueleto className="h-9 w-[180px] lg:h-[52px] lg:w-[220px]" />
      <Esqueleto className="h-3 w-[220px] rounded-lg lg:h-4 lg:w-[240px]" />
    </div>
  )
}
