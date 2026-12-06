import Link from "next/link"
import Avatar from "@/components/ui/avatar"
import ModalConfirmacao from "@/components/ui/modal-confirmacao"
import { FOCO, HOVER } from "@/components/ui/estados-interacao"
import { IconeEdit, IconeTrash } from "@/components/icones"
import { corDosPontos, dataComAno, dataCurta, nomeParaExibir, pontosComSinal } from "@/components/formatos"
import { formatarData } from "@/lib/formatar-data"
import { excluirLancamento } from "./actions"

function Acoes({ lancamento, tamanho = "size-11" }) {
  const membro = nomeParaExibir(lancamento.membro)
  const atividade = lancamento.atividade?.nome ?? "—"

  return (
    <div className="flex shrink-0 items-center gap-2 md:gap-3">
      <Link
        href={`/lancamentos/${lancamento.id}/editar`}
        aria-label={`Editar lançamento de ${membro}`}
        className={`flex ${tamanho} items-center justify-center rounded-xl bg-pet-destaque-1/15 ${HOVER} ${FOCO}`}
      >
        <IconeEdit tamanho={22} />
      </Link>
      <form action={excluirLancamento}>
        <input type="hidden" name="id" value={lancamento.id} />
        <ModalConfirmacao
          gatilho={<IconeTrash tamanho={22} />}
          rotuloGatilho={`Excluir lançamento de ${membro}`}
          classeGatilho={`flex ${tamanho} items-center justify-center rounded-xl bg-pet-erro/15 text-pet-erro ${HOVER}`}
          eyebrow="Confirmar exclusão"
          titulo="Excluir lançamento?"
          descricao={`“${atividade}” de ${membro} (${formatarData(lancamento.data_execucao)} · ${pontosComSinal(lancamento.pontos)}) será removido e o saldo do membro, recalculado.`}
          aviso="A exclusão fica registrada com seu nome e a data."
          tipoAviso="alerta"
          textoConfirmar="Excluir lançamento"
          iconeConfirmar={<IconeTrash tamanho={22} />}
          variante="perigo"
          textoEnviando="Excluindo..."
        />
      </form>
    </div>
  )
}

export default function TabelaLancamentos({ lancamentos, variante = "desktop" }) {
  if (variante === "mobile") {
    return (
      <ul className="overflow-hidden rounded-2xl bg-pet-branco text-pet-escuro shadow-card md:hidden">
        {lancamentos.map((lancamento) => (
          <li
            key={lancamento.id}
            className="flex items-center gap-3 border-b border-pet-cinza-claro px-[14px] py-3 last:border-b-0"
          >
            <Avatar nome={nomeParaExibir(lancamento.membro)} tamanho={40} />
            <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
              <p className="text-[15px] font-bold">{nomeParaExibir(lancamento.membro)}</p>
              <p className="text-[12px] font-medium opacity-65">
                {lancamento.atividade?.nome ?? "—"} · {dataCurta(lancamento.data_execucao)}
              </p>
            </div>
            <p className={`text-[16px] font-extrabold whitespace-nowrap ${corDosPontos(lancamento.pontos)}`}>
              {pontosComSinal(lancamento.pontos).replace(" pts", "")}
            </p>
            <Acoes lancamento={lancamento} tamanho="size-10" />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <table className="w-full table-fixed text-pet-escuro">
      <colgroup>
        <col style={{ width: "28%" }} />
        <col />
        <col style={{ width: "160px" }} />
        <col style={{ width: "150px" }} />
        <col style={{ width: "150px" }} />
      </colgroup>
      <thead className="bg-pet-destaque-1 text-left">
        <tr>
          <th className="py-5 pl-8 text-table-head uppercase">Membro</th>
          <th className="py-5 text-table-head uppercase">Atividade</th>
          <th className="py-5 text-table-head uppercase">Data</th>
          <th className="py-5 text-table-head uppercase">Pontos</th>
          <th className="py-5 pr-8 text-table-head uppercase">Ações</th>
        </tr>
      </thead>
      <tbody>
        {lancamentos.map((lancamento) => (
          <tr key={lancamento.id} className="border-b-[1.5px] border-pet-cinza-claro">
            <td className="py-3 pr-4 pl-8">
              <div className="flex items-center gap-3">
                <Avatar nome={nomeParaExibir(lancamento.membro)} tamanho={36} />
                <span className="min-w-0 text-[18px] font-bold">{nomeParaExibir(lancamento.membro)}</span>
              </div>
            </td>
            <td className="py-3 pr-4 text-[18px] font-medium">{lancamento.atividade?.nome ?? "—"}</td>
            <td className="py-3 pr-4 text-[18px] font-medium">{dataComAno(lancamento.data_execucao)}</td>
            <td className={`py-3 pr-4 text-[18px] font-extrabold whitespace-nowrap ${corDosPontos(lancamento.pontos)}`}>
              {pontosComSinal(lancamento.pontos)}
            </td>
            <td className="py-3 pr-8">
              <Acoes lancamento={lancamento} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
