import { IconeAlert, IconeChevronDown } from "@/components/icones"
import { FOCO_CAMPO } from "./estados-interacao"

export default function Campo({
  rotulo,
  id,
  como = "input",
  icone: Icone = null,
  acessorio = null,
  erro,
  children,
  className = "",
  ...resto
}) {
  const idCampo = id ?? resto.name

  const borda = erro ? "border-2 border-pet-erro" : "border-[1.5px] border-pet-cinza-escuro"

  const classesControle =
    "min-w-0 flex-1 bg-transparent text-[16px] md:text-[18px] font-medium text-pet-escuro outline-none placeholder:text-pet-escuro/55"

  let controle
  if (como === "select") {
    controle = (
      <select id={idCampo} className={`${classesControle} appearance-none`} {...resto}>
        {children}
      </select>
    )
  } else if (como === "textarea") {
    controle = (
      <textarea
        id={idCampo}
        className={`${classesControle} h-[46px] md:h-[56px] resize-none`}
        {...resto}
      />
    )
  } else {
    controle = <input id={idCampo} className={classesControle} {...resto} />
  }

  return (
    <div className={`flex flex-col gap-[6px] ${className}`}>
      <div className="flex flex-col gap-[10px]">
        <label htmlFor={idCampo} className="text-[15px] md:text-[18px] font-bold text-pet-escuro">
          {rotulo}
        </label>

        <div
          className={`flex items-center gap-3 rounded-xl bg-pet-branco px-5 py-[13px] md:py-4 ${
            como === "textarea" ? "items-start" : ""
          } ${borda} ${FOCO_CAMPO}`}
        >
          {controle}
          {como === "select" && (
            <IconeChevronDown tamanho={22} className="pointer-events-none" />
          )}
          {Icone && <Icone tamanho={22} />}
          {acessorio}
        </div>
      </div>

      {typeof erro === "string" && erro && (
        <p className="flex items-center gap-[6px] text-[13px] md:text-[14px] font-semibold text-pet-erro">
          <IconeAlert tamanho={14} className="md:size-4" />
          {erro}
        </p>
      )}
    </div>
  )
}