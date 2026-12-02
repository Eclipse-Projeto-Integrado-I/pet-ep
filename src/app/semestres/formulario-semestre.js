import Link from "next/link"
import BotaoSalvar from "./botao-salvar"

// Formulário usado no cadastro e na edição. Não é "use client": a action
// do servidor é passada pela página.
export default function FormularioSemestre({
  action,
  valores,
  erro,
  textoBotao,
  aviso,
}) {
  const campo =
    "w-full rounded-lg border border-gray-300 px-3 py-2 text-[#12192B] focus:outline-none focus:ring-2 focus:ring-[#E8A33D]"

  return (
    <form action={action} className="flex flex-col gap-5">
      {aviso && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {aviso}
        </div>
      )}

      {erro && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {erro}
        </p>
      )}

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-[#12192B]">Nome</span>
        <input
          name="nome"
          type="text"
          required
          maxLength={50}
          defaultValue={valores.nome}
          placeholder="Ex: 2026.2"
          className={campo}
        />
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-[#12192B]">
            Data de início
          </span>
          <input
            name="data_inicio"
            type="date"
            required
            defaultValue={valores.data_inicio}
            className={campo}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-[#12192B]">
            Data de término
          </span>
          <input
            name="data_fim"
            type="date"
            required
            defaultValue={valores.data_fim}
            className={campo}
          />
        </label>
      </div>

      <div className="flex items-center gap-4">
        <BotaoSalvar texto={textoBotao} />
        <Link
          href="/semestres"
          className="text-sm text-[#8892A6] hover:text-[#12192B] underline underline-offset-2"
        >
          Cancelar
        </Link>
      </div>
    </form>
  )
}