import { CORES_CONQUISTA } from "@/lib/cores-conquistas"

// Medalha: círculo colorido com uma estrela. Quando não conquistada, aparece
// em cinza (usada no extrato do membro).
export default function Medalha({ cor, conquistada = true, tamanho = 48 }) {
  const fundo = conquistada
    ? (CORES_CONQUISTA[cor]?.fundo ?? "bg-gray-300")
    : "bg-gray-200"

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full ${fundo}`}
      style={{ width: tamanho, height: tamanho }}
    >
      <svg
        viewBox="0 0 24 24"
        width={tamanho * 0.55}
        height={tamanho * 0.55}
        fill={conquistada ? "white" : "#9CA3AF"}
      >
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    </span>
  )
}