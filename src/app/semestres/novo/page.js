import Link from "next/link"
import { criarSemestre } from "../actions"
import FormularioSemestre from "../formulario-semestre"

export default async function NovoSemestrePage({ searchParams }) {
  // No Next 16, searchParams é uma Promise.
  const { erro, nome, data_inicio, data_fim } = await searchParams

  return (
    <div className="min-h-screen bg-white px-8 py-12">
      <div className="max-w-xl mx-auto">
        <Link
          href="/semestres"
          className="text-sm text-[#8892A6] hover:text-[#12192B] underline underline-offset-2"
        >
          ← Voltar para semestres
        </Link>

        <h1 className="mt-4 mb-8 font-bold text-3xl text-[#12192B]">
          Novo semestre
        </h1>

        <FormularioSemestre
          action={criarSemestre}
          erro={erro}
          valores={{
            nome: nome ?? "",
            data_inicio: data_inicio ?? "",
            data_fim: data_fim ?? "",
          }}
          textoBotao="Cadastrar semestre"
        />
      </div>
    </div>
  )
}