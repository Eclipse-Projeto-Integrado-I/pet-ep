import Aviso from "@/components/ui/aviso"
import Botao from "@/components/ui/botao"
import BotaoEnviar from "@/components/ui/botao-enviar"
import Campo from "@/components/ui/campo"
import Medalha from "@/components/medalha"
import { IconeCheck } from "@/components/icones"
import { CORES_CONQUISTA, LISTA_CORES } from "@/lib/cores-conquistas"
import { CATEGORIAS } from "@/components/categorias"

export default function FormularioConquista({ action, valores, erro, textoBotao, aviso }) {
  return (
    <form action={action} className="flex flex-col gap-4 lg:gap-6">
      {erro && <Aviso>{erro}</Aviso>}

      <Campo
        rotulo="Nome do badge *"
        name="nome"
        type="text"
        required
        maxLength={60}
        defaultValue={valores.nome}
        placeholder="Ex.: Pesquisador de Elite"
      />

      <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
        <Campo
          rotulo="Categoria considerada *"
          name="categoria"
          como="select"
          required
          defaultValue={valores.categoria || "Geral"}
        >
          {CATEGORIAS.map((opcao) => (
            <option key={opcao} value={opcao}>
              {opcao === "Geral" ? "Geral (todos os pontos)" : opcao}
            </option>
          ))}
        </Campo>

        <Campo
          rotulo="Meta de pontos (total acumulado) *"
          name="pontos_meta"
          type="number"
          required
          min={1}
          step={1}
          defaultValue={valores.pontos_meta}
          placeholder="Ex.: 300"
        />
      </div>

      <Campo
        rotulo="Descrição (opcional)"
        name="descricao"
        como="textarea"
        maxLength={200}
        defaultValue={valores.descricao}
        placeholder="Ex.: Para quem chegou a 300 pontos acumulados"
      />

      <div className="flex flex-col gap-[10px] text-pet-escuro">
        <p id="rotulo-cor" className="text-[15px] font-bold lg:text-[18px]">
          Cor da medalha
        </p>
        <div role="radiogroup" aria-labelledby="rotulo-cor" className="flex flex-wrap gap-3">
          {LISTA_CORES.map((chave) => (
            <label key={chave} className="relative cursor-pointer" title={CORES_CONQUISTA[chave].rotulo}>
              <input
                type="radio"
                name="cor"
                value={chave}
                required
                defaultChecked={valores.cor === chave}
                aria-label={CORES_CONQUISTA[chave].rotulo}
                className="peer sr-only"
              />
              <span className="block rounded-full ring-offset-2 peer-checked:ring-2 peer-checked:ring-pet-escuro peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-pet-destaque-1">
                <Medalha cor={chave} tamanho={40} />
              </span>
              <span className="pointer-events-none absolute inset-0 hidden items-center justify-center peer-checked:flex">
                <span className="flex size-6 items-center justify-center rounded-full bg-pet-branco text-pet-escuro">
                  <IconeCheck tamanho={16} />
                </span>
              </span>
            </label>
          ))}
        </div>
      </div>

      {aviso && <Aviso tipo="info">{aviso}</Aviso>}

      <div className="flex flex-col gap-3 lg:flex-row-reverse lg:justify-start lg:gap-4">
        <BotaoEnviar texto={textoBotao} />
        <Botao variante="secundario" href="/conquistas" className="w-full lg:w-auto">
          Cancelar
        </Botao>
      </div>
    </form>
  )
}
