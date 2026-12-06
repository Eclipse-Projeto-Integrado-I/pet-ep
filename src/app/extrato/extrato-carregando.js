import { CardEsqueleto, Esqueleto } from "@/components/ui/esqueleto"

const LINHAS = [1, 2, 3, 4, 5]

export default function ExtratoCarregando() {
  return (
    <div aria-busy="true" aria-label="Carregando extrato" className="flex flex-col gap-[14px] lg:gap-7">
      <div className="flex flex-col gap-3 rounded-2xl bg-pet-branco p-4 shadow-card lg:hidden">
        <Esqueleto className="h-[14px] w-[120px] rounded-[7px]" />
        <Esqueleto className="h-9 w-[180px] rounded-lg" />
        <Esqueleto className="h-3 w-[220px] rounded-md" />
      </div>

      <div className="hidden grid-cols-3 gap-5 min-[1600px]:gap-[29px] lg:grid">
        <CardEsqueleto />
        <CardEsqueleto />
        <CardEsqueleto />
      </div>

      <div className="flex gap-1 rounded-[14px] bg-pet-branco p-1 text-pet-escuro lg:hidden">
        <p className="flex flex-1 items-center justify-center rounded-[10px] bg-pet-destaque-1 p-[10px] text-[14px] font-extrabold">
          Lançamentos
        </p>
        <div className="flex-1" />
      </div>

      <div className="flex flex-col gap-[14px] lg:hidden">
        {LINHAS.map((linha) => (
          <div key={linha} className="flex items-center gap-3 rounded-2xl bg-pet-branco p-4 shadow-card">
            <Esqueleto className="size-10 rounded-lg" />
            <div className="flex flex-1 flex-col gap-2">
              <Esqueleto className="h-[14px] w-[180px] rounded-[7px]" />
              <Esqueleto className="h-[10px] w-[110px] rounded-[5px]" />
            </div>
            <Esqueleto className="h-[18px] w-[52px] rounded-lg" />
          </div>
        ))}
      </div>

      <div className="hidden overflow-hidden rounded-[20px] bg-pet-branco shadow-card lg:block">
        <div className="h-[68px] bg-pet-destaque-1/35" />
        {LINHAS.map((linha) => (
          <div key={linha} className="flex items-center gap-10 border-b-[1.5px] border-pet-cinza-claro px-8 py-[22px]">
            <Esqueleto className="h-[18px] w-[120px] rounded-[9px]" />
            <Esqueleto className="h-[18px] w-[340px] rounded-[9px]" />
            <Esqueleto className="h-[18px] w-[90px] rounded-[9px]" />
          </div>
        ))}
      </div>
    </div>
  )
}
