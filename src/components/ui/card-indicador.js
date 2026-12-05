// Card indicador do Figma.
//
// Desktop (componente "Card indicador"): rótulo + ícone em círculo turquesa
// claro, valor grande e nota.
// Mobile (cards de "Indicadores" das telas mobile): ícone em círculo amarelo,
// rótulo pequeno e valor; a nota não aparece no mobile.
//
// Exemplo:
//   <CardIndicador rotulo="Sua pontuação" valor="740 pts" nota="No semestre 2026.2" icone={IconeSparkles} />

export default function CardIndicador({ rotulo, valor, nota, icone: Icone, className = "" }) {
  return (
    <div className={`rounded-2xl md:rounded-[20px] bg-pet-branco text-pet-escuro shadow-card ${className}`}>
      {/* Mobile */}
      <div className="flex flex-col gap-2 p-[14px] md:hidden">
        {Icone && (
          <span className="flex size-9 items-center justify-center rounded-full bg-pet-destaque-2">
            <Icone tamanho={18} />
          </span>
        )}
        <p className="text-[13px] font-semibold opacity-70">{rotulo}</p>
        <p className="text-[20px] font-extrabold">{valor}</p>
      </div>

      {/* Desktop */}
      <div className="hidden flex-col gap-[18px] p-8 md:flex">
        <div className="flex items-center">
          <p className="flex-1 text-[24px] font-medium">{rotulo}</p>
          {Icone && (
            <span className="flex size-[52px] items-center justify-center rounded-full bg-pet-destaque-1/20">
              <Icone tamanho={26} />
            </span>
          )}
        </div>
        <p className="text-display">{valor}</p>
        {nota && <p className="text-[18px] font-medium opacity-70">{nota}</p>}
      </div>
    </div>
  )
}
