import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { formatarData } from "@/lib/formatar-data"
import { excluirSemestre } from "./actions"
import BotaoExcluir from "./botao-excluir"

// Lista de semestres letivos (somente coordenadores, garantido pelo proxy).
export default async function SemestresPage({ searchParams }) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const { erro: erroDeAcao } = await searchParams

  // "Hoje" no fuso de Fortaleza (AAAA-MM-DD). Como as datas também são
  // AAAA-MM-DD, a comparação de texto equivale à comparação de datas.
  const hoje = new Date().toLocaleDateString("en-CA", {
    timeZone: "America/Fortaleza",
  })

  const [{ data: semestres, error }, { data: foraDeSemestre }] =
    await Promise.all([
      supabase
        .from("semestres")
        .select("id, nome, data_inicio, data_fim")
        .order("data_inicio", { ascending: false }),
      supabase.rpc("lancamentos_fora_de_semestre"),
    ])

  function situacao(semestre) {
    if (semestre.data_inicio > hoje) return "futuro"
    if (semestre.data_fim < hoje) return "encerrado"
    return "andamento"
  }

  const rotulos = {
    futuro: { texto: "Futuro", classe: "bg-blue-50 text-blue-700" },
    andamento: { texto: "Em andamento", classe: "bg-green-50 text-green-700" },
    encerrado: { texto: "Encerrado", classe: "bg-gray-100 text-gray-500" },
  }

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
              Semestres letivos
            </h1>
          </div>
          <Link
            href="/semestres/novo"
            className="shrink-0 rounded-lg bg-[#12192B] text-white font-medium px-5 py-2.5 hover:opacity-90 transition-opacity"
          >
            Novo semestre
          </Link>
        </div>

        <div className="mb-6 rounded-lg bg-[#E8A33D]/10 px-4 py-3 text-sm text-[#12192B]">
          O ranking zera automaticamente a cada semestre: cada um soma apenas os
          lançamentos com data de execução dentro do seu período. Nada é
          apagado, os pontos antigos continuam guardados no semestre anterior.
        </div>

        {foraDeSemestre > 0 && (
          <div className="mb-6 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Existem {foraDeSemestre}{" "}
            {foraDeSemestre === 1
              ? "lançamento com data fora"
              : "lançamentos com data fora"}{" "}
            de qualquer semestre cadastrado. Eles não entram no ranking de
            nenhum período.
          </div>
        )}

        {erroDeAcao && (
          <p className="mb-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {erroDeAcao}
          </p>
        )}
        {error && (
          <p className="mb-6 text-sm text-red-600">
            Erro ao carregar os semestres: {error.message}
          </p>
        )}

        {!error && semestres?.length === 0 && (
          <p className="text-[#8892A6] py-10">
            Nenhum semestre cadastrado ainda.
          </p>
        )}

        {semestres?.length > 0 && (
          <ul className="border border-gray-200 rounded-xl overflow-hidden divide-y divide-gray-100">
            {semestres.map((semestre) => {
              const rotulo = rotulos[situacao(semestre)]
              return (
                <li
                  key={semestre.id}
                  className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-[#12192B]">
                      {semestre.nome}
                    </p>
                    <p className="text-sm text-[#8892A6]">
                      {formatarData(semestre.data_inicio)} a{" "}
                      {formatarData(semestre.data_fim)}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${rotulo.classe}`}
                  >
                    {rotulo.texto}
                  </span>

                  <Link
                    href={`/semestres/${semestre.id}/editar`}
                    className="text-sm text-[#12192B] underline underline-offset-2 hover:opacity-70"
                  >
                    Editar
                  </Link>

                  {situacao(semestre) === "futuro" && (
                    <form action={excluirSemestre.bind(null, semestre.id)}>
                      <BotaoExcluir nome={semestre.nome} />
                    </form>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}