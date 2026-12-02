import Link from "next/link"
import { criarConquista } from "../actions"
import FormularioConquista from "../formulario-conquista"

export default async function NovaConquistaPage({ searchParams }) {
  // No Next 16, searchParams é uma Promise.
  const { erro, nome, descricao, pontos_meta, cor } = await searchParams

  return (
    <div className="min-h-screen bg-white px-8 py-12">
      <div className="max-w-xl mx-auto">
        <Link
          href="/conquistas"
          className="text-sm text-[#8892A6] hover:text-[#12192B] underline underline-offset-2"
        >
          ← Voltar para conquistas
        </Link>

        <h1 className="mt-4 mb-8 font-bold text-3xl text-[#12192B]">
          Nova conquista
        </h1>

        <FormularioConquista
          action={criarConquista}
          erro={erro}
          valores={{
            nome: nome ?? "",
            descricao: descricao ?? "",
            pontos_meta: pontos_meta ?? "",
            cor: cor ?? "ouro",
          }}
          textoBotao="Cadastrar conquista"
        />
      </div>
    </div>
  )
}