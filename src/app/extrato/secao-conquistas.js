import { createClient } from "@/lib/supabase/server"
import Medalha from "@/components/medalha"

// Seção "Minhas conquistas" do extrato. As medalhas ativas vêm da função
// conquistas_do_membro(), que compara o total acumulado do membro com a meta
// de cada uma. Como é sempre calculada na hora, a medalha acompanha os pontos:
// se o total cair abaixo da meta, ela volta a aparecer como não conquistada.
export default async function SecaoConquistas() {
  const supabase = await createClient()
  const { data: conquistas, error } = await supabase.rpc("conquistas_do_membro")

  if (error) {
    return (
      <p className="mb-8 text-sm text-red-600">
        Erro ao carregar as conquistas: {error.message}
      </p>
    )
  }

  // Sem nenhuma medalha ativa cadastrada, não há o que mostrar.
  if (!conquistas || conquistas.length === 0) {
    return null
  }

  const total = conquistas.filter((c) => c.conquistada).length

  return (
    <section className="mb-8">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 className="font-bold text-xl text-[#12192B]">Minhas conquistas</h2>
        <p className="text-sm text-[#8892A6]">
          {total} de {conquistas.length}{" "}
          {conquistas.length === 1 ? "conquistada" : "conquistadas"}
        </p>
      </div>

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {conquistas.map((conquista) => {
          const faltam = conquista.pontos_meta - conquista.pontos_atuais
          // Barra de progresso: de 0 a 100%.
          const progresso = Math.min(
            100,
            Math.round((conquista.pontos_atuais / conquista.pontos_meta) * 100)
          )

          return (
            <li
              key={conquista.id}
              className={`flex items-start gap-4 rounded-xl border px-4 py-4 ${
                conquista.conquistada
                  ? "border-[#E8A33D] bg-[#E8A33D]/10"
                  : "border-gray-200 bg-white"
              }`}
            >
              <Medalha
                cor={conquista.cor}
                conquistada={conquista.conquistada}
              />

              <div className="min-w-0 flex-1">
                <p
                  className={`font-medium ${
                    conquista.conquistada ? "text-[#12192B]" : "text-[#8892A6]"
                  }`}
                >
                  {conquista.nome}
                </p>

                {conquista.descricao && (
                  <p className="text-sm text-[#8892A6]">{conquista.descricao}</p>
                )}

                {conquista.conquistada ? (
                  <p className="mt-2 text-xs font-medium text-green-700">
                    Conquistada · meta de {conquista.pontos_meta} pts
                  </p>
                ) : (
                  <div className="mt-2">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-[#E8A33D]"
                        style={{ width: `${progresso}%` }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-[#8892A6]">
                      {faltam === 1 ? "Falta" : "Faltam"} {faltam}{" "}
                      {faltam === 1 ? "ponto" : "pontos"} para {conquista.pontos_meta} pts
                    </p>
                  </div>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}