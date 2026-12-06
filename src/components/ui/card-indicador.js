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

      <div className="hidden flex-col gap-[18px] p-8 lg:flex">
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
