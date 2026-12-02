import Link from "next/link"
import BotaoSalvar from "@/app/semestres/botao-salvar"
import Medalha from "@/components/medalha"
import { CORES_CONQUISTA, LISTA_CORES } from "@/lib/cores-conquistas"

// Formulário usado no cadastro e na edição de medalhas. O botão de envio
// reaproveita o BotaoSalvar da tela de semestres.
export default function FormularioConquista({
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
          maxLength={60}
          defaultValue={valores.nome}
          placeholder="Ex: Dedicação"
          className={campo}
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-[#12192B]">
          Descrição (opcional)
        </span>
        <textarea
          name="descricao"
          rows={3}
          maxLength={200}
          defaultValue={valores.descricao}
          placeholder="Ex: Para quem chegou a 100 pontos acumulados"
          className={campo}
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-[#12192B]">
          Meta de pontos (acumulado total)
        </span>
        <input
          name="pontos_meta"
          type="number"
          required
          min={1}
          step={1}
          defaultValue={valores.pontos_meta}
          className={campo}
        />
      </label>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-medium text-[#12192B]">Cor</legend>
        <div className="flex flex-wrap gap-3">
          {LISTA_CORES.map((chave) => (
            <label key={chave} className="cursor-pointer">
              {/* O radio fica escondido; o "peer" estiliza o quadro ao lado
                  quando ele está marcado. */}
              <input
                type="radio"
                name="cor"
                value={chave}
                required
                defaultChecked={valores.cor === chave}
                className="peer sr-only"
              />
              <span className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-[#12192B] peer-checked:border-[#12192B] peer-checked:ring-2 peer-checked:ring-[#12192B] peer-focus-visible:ring-2 peer-focus-visible:ring-[#E8A33D]">
                <Medalha cor={chave} tamanho={28} />
                {CORES_CONQUISTA[chave].rotulo}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex items-center gap-4">
        <BotaoSalvar texto={textoBotao} />
        <Link
          href="/conquistas"
          className="text-sm text-[#8892A6] hover:text-[#12192B] underline underline-offset-2"
        >
          Cancelar
        </Link>
      </div>
    </form>
  )
}