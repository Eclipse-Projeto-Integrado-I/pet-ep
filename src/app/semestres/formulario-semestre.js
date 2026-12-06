import Aviso from "@/components/ui/aviso"
import Botao from "@/components/ui/botao"
import BotaoEnviar from "@/components/ui/botao-enviar"
import Campo from "@/components/ui/campo"

export default function FormularioSemestre({ action, valores, erro, textoBotao, aviso }) {
  return (
    <form action={action} className="flex flex-col gap-4 md:gap-6">
      {erro && <Aviso>{erro}</Aviso>}

      <Campo
        rotulo="Semestre *"
        name="nome"
        type="text"
        required
        maxLength={50}
        defaultValue={valores.nome}
        placeholder="Ex.: 2026.2"
      />

      <div className="flex flex-col gap-4 md:flex-row md:gap-5">
        <Campo rotulo="Início *" name="data_inicio" type="date" required defaultValue={valores.data_inicio} className="md:flex-1" />
        <Campo rotulo="Término *" name="data_fim" type="date" required defaultValue={valores.data_fim} className="md:flex-1" />
      </div>

      {aviso && <Aviso tipo="info">{aviso}</Aviso>}

      <div className="flex flex-col gap-3 md:flex-row-reverse md:justify-start md:gap-4">
        <BotaoEnviar texto={textoBotao} />
        <Botao variante="secundario" href="/semestres" className="w-full md:w-auto">
          Cancelar
        </Botao>
      </div>
    </form>
  )
}
