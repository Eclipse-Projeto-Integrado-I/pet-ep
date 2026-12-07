export default function CardIndicador({
  rotulo,
  rotuloMobile,
  valor,
  nota,
  icone: Icone,
  iconeMobile,
  className = "",
}) {
  const IconeMobile = iconeMobile ?? Icone

  return (
    <div className={`rounded-2xl lg:rounded-[20px] bg-pet-branco text-pet-escuro shadow-card ${className}`}>
      <div className="flex flex-col gap-2 p-[14px] lg:hidden">
        {IconeMobile && (
          <span className="flex size-9 items-center justify-center rounded-full bg-pet-destaque-2">
            <IconeMobile tamanho={18} />
          </span>
        )}
        <p className="text-[13px] font-semibold opacity-70">{rotuloMobile ?? rotulo}</p>
        <p className="text-[20px] font-extrabold">{valor}</p>
      </div>

      <div className="hidden flex-col gap-3 p-6 lg:flex 3xl:gap-[18px] 3xl:p-8">
        <div className="flex items-start gap-3">
          <p className="min-w-0 flex-1 text-[20px] leading-tight font-medium 3xl:text-[24px]">{rotulo}</p>
          {Icone && (
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-pet-destaque-1/20 3xl:size-[52px]">
              <Icone tamanho={24} />
            </span>
          )}
        </div>
        <p className="text-[44px] leading-tight font-extrabold whitespace-nowrap 3xl:text-display">{valor}</p>
        {nota && <p className="text-[16px] font-medium opacity-70 3xl:text-[18px]">{nota}</p>}
      </div>
    </div>
  )
}
