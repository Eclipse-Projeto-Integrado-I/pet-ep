import Link from "next/link"
import { IconeClose } from "@/components/icones"
import { FOCO } from "./estados-interacao"

export default function PainelFormulario({ eyebrow, titulo, descricao, voltarPara, className = "", children }) {
  return (
    <section className={`flex min-h-full flex-col gap-4 rounded-t-3xl bg-pet-branco px-5 pt-3 pb-[34px] text-pet-escuro md:mx-auto md:my-10 md:min-h-0 md:w-full md:max-w-[760px] md:gap-6 md:rounded-3xl md:p-10 md:shadow-[0_20px_60px_rgba(0,0,0,0.25)] ${className}`}>
      <div aria-hidden="true" className="flex justify-center md:hidden">
        <span className="h-[5px] w-10 rounded-[3px] bg-pet-cinza-escuro/60" />
      </div>

      <header className="flex items-start gap-4">
        <div className="flex flex-1 flex-col gap-1 md:gap-[6px]">
          {eyebrow && (
            <p className="text-[12px] md:text-[14px] font-extrabold uppercase tracking-[0.12em] opacity-60">
              {eyebrow}
            </p>
          )}
          <h1 className="text-[22px] md:text-[30px] font-bold">{titulo}</h1>
          {descricao && (
            <p className="text-[15px] md:text-[18px] font-medium opacity-72">{descricao}</p>
          )}
        </div>

        {voltarPara && (
          <Link
            href={voltarPara}
            aria-label="Fechar e voltar"
            className={`hidden size-11 shrink-0 items-center justify-center rounded-xl bg-pet-cinza-claro md:flex ${FOCO}`}
          >
            <IconeClose tamanho={22} />
          </Link>
        )}
      </header>

      {children}
    </section>
  )
}