import Link from "next/link"
import { IconeBell } from "@/components/icones"
import { FOCO } from "@/components/ui/estados-interacao"

export default function Sino({ naoLidas = 0, variante = "mobile" }) {
  const desktop = variante === "desktop"
  const rotulo = naoLidas > 0 ? `Notificações (${naoLidas} não lidas)` : "Notificações"

  return (
    <Link
      href="/notificacoes"
      aria-label={rotulo}
      title="Notificações"
      className={`relative flex shrink-0 items-center justify-center rounded-full ${FOCO} ${
        desktop ? "size-16 bg-pet-branco text-pet-escuro shadow-card" : "size-9 text-pet-branco"
      }`}
    >
      <IconeBell tamanho={desktop ? 26 : 24} />
      {naoLidas > 0 && (
        <span
          aria-hidden="true"
          className={`absolute flex items-center justify-center rounded-full bg-pet-destaque-2 font-extrabold text-pet-escuro ${
            desktop ? "top-2 right-2 size-[22px] text-[12px]" : "top-0 right-0 size-[10px]"
          }`}
        >
          {desktop ? (naoLidas > 9 ? "9+" : naoLidas) : null}
        </span>
      )}
    </Link>
  )
}
