import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import Medalha from "@/components/medalha"
import { CORES_CONQUISTA } from "@/lib/cores-conquistas"
import { alterarStatusConquista } from "./actions"
import BotaoStatus from "./botao-status"

// Gestão de conquistas (somente coordenadores, garantido pelo proxy).
export default async function ConquistasPage({ searchParams }) {
  const { erro: erroDeAcao } = await searchParams

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  // O coordenador enxerga também as inativas (policy própria).
  const { data: conquistas, error } = await supabase
    .from("conquistas")
    .select("id, nome, descricao, pontos_meta, cor, status")
    .order("pontos_meta", { ascending: true })
    .order("nome", { ascending: true })

  return (
    <div className="min-h-screen bg-white px-8 py-12">
      <div className="max-w-3xl mx-auto">
        <Link
          href="/"
          className="text-sm text-[#8892A6] hover:text-[#12192B] underline underline-offset-2"
        >
          ← Voltar para o início
        </Link>

        <div className="mt-4 mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-[#8892A6]">PET-EP Gamifica</p>
            <h1 className="mt-1 font-bold text-3xl text-[#12192B]">
              Conquistas
            </h1>
          </div>
          <Link
            href="/conquistas/novo"
            className="shrink-0 rounded-lg bg-[#12192B] text-white font-medium px-5 py-2.5 hover:opacity-90 transition-opacity"
          >
            Nova conquista
          </Link>
        </div>

        <div className="mb-6 rounded-lg bg-[#E8A33D]/10 px-4 py-3 text-sm text-[#12192B]">
          As medalhas são concedidas automaticamente quando o total acumulado do
          membro atinge a meta. Elas acompanham o total: se os pontos caírem
          abaixo da meta (por correção ou exclusão de lançamento), a medalha
          deixa de valer. Medalhas inativas não aparecem para os membros.
        </div>

        {erroDeAcao && (
          <p className="mb-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {erroDeAcao}
          </p>
        )}

        {error && (
          <p className="mb-6 text-sm text-red-600">
            Erro ao carregar as conquistas: {error.message}
          </p>
        )}

        {!error && conquistas?.length === 0 && (
          <p className="text-[#8892A6] py-10">
            Nenhuma conquista cadastrada ainda.
          </p>
        )}

        {conquistas?.length > 0 && (
          <ul className="border border-gray-200 rounded-xl overflow-hidden divide-y divide-gray-100">
            {conquistas.map((conquista) => {
              const ativa = conquista.status === "ativa"
              return (
                <li
                  key={conquista.id}
                  className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4"
                >
                  <Medalha cor={conquista.cor} conquistada={ativa} />

                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-[#12192B]">
                      {conquista.nome}
                    </p>
                    <p className="text-sm text-[#8892A6]">
                      {conquista.pontos_meta} pts ·{" "}
                      {CORES_CONQUISTA[conquista.cor]?.rotulo}
                      {conquista.descricao ? ` · ${conquista.descricao}` : ""}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      ativa
                        ? "bg-green-50 text-green-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {ativa ? "Ativa" : "Inativa"}
                  </span>

                  <Link
                    href={`/conquistas/${conquista.id}/editar`}
                    className="text-sm text-[#12192B] underline underline-offset-2 hover:opacity-70"
                  >
                    Editar
                  </Link>

                  <form
                    action={alterarStatusConquista.bind(
                      null,
                      conquista.id,
                      ativa ? "inativa" : "ativa"
                    )}
                  >
                    <BotaoStatus
                      texto={ativa ? "Inativar" : "Reativar"}
                      confirmacao={
                        ativa
                          ? `Inativar a conquista ${conquista.nome}? Ela deixa de aparecer para os membros.`
                          : undefined
                      }
                    />
                  </form>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}