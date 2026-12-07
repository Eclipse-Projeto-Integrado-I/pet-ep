"use client"

import { useState } from "react"
import Link from "next/link"
import Badge from "@/components/ui/badge"
import EstadoVazio from "@/components/ui/estado-vazio"
import ModalConfirmacao from "@/components/ui/modal-confirmacao"
import { FOCO, FOCO_CAMPO, HOVER } from "@/components/ui/estados-interacao"
import { IconeCheck, IconeChevronDown, IconeEdit, IconeSearch, IconeTrash } from "@/components/icones"
import { dataComAno, diaDoMomento, pontosComSinal, corDosPontos } from "@/components/formatos"
import { CATEGORIAS } from "@/components/categorias"
import { alternarStatusAtividade } from "./actions"
import { codigoAtividade } from "./codigo-atividade"

function normalizar(texto) {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
}

function BotaoStatus({ atividade }) {
  const ativa = atividade.status === "ativo"

  return (
    <form action={alternarStatusAtividade}>
      <input type="hidden" name="id" value={atividade.id} />
      <input type="hidden" name="statusAtual" value={atividade.status} />
      {ativa ? (
        <ModalConfirmacao
          gatilho={<IconeTrash tamanho={22} />}
          rotuloGatilho={`Inativar ${atividade.nome}`}
          classeGatilho={`flex size-11 shrink-0 items-center justify-center rounded-xl bg-pet-erro/15 text-pet-erro ${HOVER}`}
          eyebrow="Confirmar ação"
          titulo={`Inativar ${atividade.nome}?`}
          descricao="Ela deixa de aparecer nas opções de novos lançamentos. Os lançamentos já feitos continuam valendo e ela pode ser reativada."
          textoConfirmar="Inativar atividade"
          iconeConfirmar={<IconeTrash tamanho={22} />}
          variante="perigo"
          textoEnviando="Inativando..."
        />
      ) : (
        <ModalConfirmacao
          gatilho={<IconeCheck tamanho={22} />}
          rotuloGatilho={`Reativar ${atividade.nome}`}
          classeGatilho={`flex size-11 shrink-0 items-center justify-center rounded-xl bg-pet-sucesso/15 text-pet-sucesso ${HOVER}`}
          eyebrow="Confirmar ação"
          titulo={`Reativar ${atividade.nome}?`}
          descricao="Ela volta a aparecer nas opções de novos lançamentos."
          textoConfirmar="Reativar atividade"
          iconeConfirmar={<IconeCheck tamanho={22} />}
          variante="primario"
          textoEnviando="Reativando..."
        />
      )}
    </form>
  )
}

function BotaoEditar({ atividade }) {
  return (
    <Link
      href={`/atividades/${atividade.id}/editar`}
      aria-label={`Editar ${atividade.nome}`}
      className={`flex size-11 shrink-0 items-center justify-center rounded-xl bg-pet-destaque-1/15 ${HOVER} ${FOCO}`}
    >
      <IconeEdit tamanho={22} />
    </Link>
  )
}

export default function ListaAtividades({ atividades }) {
  const [busca, setBusca] = useState("")
  const [categoria, setCategoria] = useState("")
  const termo = normalizar(busca.trim())
  const filtradas = atividades.filter(
    (a) =>
      (!categoria || a.categoria === categoria) &&
      (!termo || normalizar(a.nome).includes(termo) || normalizar(codigoAtividade(a.id)).includes(termo)),
  )

  const vazio = (
    <EstadoVazio
      icone={IconeSearch}
      titulo={termo || categoria ? "Nenhuma atividade encontrada" : "Nenhuma atividade cadastrada ainda"}
      descricao={termo ? `Não há resultados para “${busca.trim()}”.` : null}
    />
  )

  return (
    <>
      <label
        className={`flex items-center gap-[10px] rounded-xl border-[1.5px] border-pet-cinza-escuro bg-pet-branco px-[14px] py-3 lg:hidden ${FOCO_CAMPO}`}
      >
        <IconeSearch tamanho={20} />
        <input
          type="search"
          value={busca}
          onChange={(evento) => setBusca(evento.target.value)}
          placeholder="Buscar atividade…"
          aria-label="Buscar atividade"
          className="min-w-0 flex-1 bg-transparent text-[15px] font-medium text-pet-escuro outline-none placeholder:text-pet-escuro/70"
        />
      </label>

      {filtradas.length === 0 ? (
        <div className="lg:hidden">{vazio}</div>
      ) : (
        <ul className="overflow-hidden rounded-2xl bg-pet-branco text-pet-escuro shadow-card lg:hidden">
          {filtradas.map((atividade) => (
            <li
              key={atividade.id}
              className="flex items-center gap-3 border-b border-pet-cinza-claro px-[14px] py-3 last:border-b-0"
            >
              <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
                <p className="text-[15px] font-bold">{atividade.nome}</p>
                <p className="text-[12px] font-medium opacity-70">
                  {atividade.categoria} · {codigoAtividade(atividade.id)}
                  {atividade.status !== "ativo" && " · Inativa"}
                </p>
              </div>
              <p className={`text-[16px] font-extrabold whitespace-nowrap ${corDosPontos(atividade.pontuacao)}`}>
                {pontosComSinal(atividade.pontuacao)}
              </p>
              <BotaoEditar atividade={atividade} />
              <BotaoStatus atividade={atividade} />
            </li>
          ))}
        </ul>
      )}

      <section className="hidden overflow-hidden rounded-[20px] bg-pet-branco text-pet-escuro shadow-card lg:block">
        <div className="flex items-center gap-4 px-8 py-5">
          <label
            className={`flex h-[52px] w-full max-w-[520px] items-center gap-3 rounded-xl border-[1.5px] border-pet-cinza-escuro bg-pet-branco px-[18px] ${FOCO_CAMPO}`}
          >
            <IconeSearch tamanho={22} />
            <input
              type="search"
              value={busca}
              onChange={(evento) => setBusca(evento.target.value)}
              placeholder="Buscar atividade…"
              aria-label="Buscar atividade"
              className="min-w-0 flex-1 bg-transparent text-[17px] font-medium outline-none placeholder:text-pet-escuro/70"
            />
          </label>
          <label
            className={`relative flex h-[52px] w-[260px] shrink-0 items-center rounded-xl border-[1.5px] border-pet-cinza-escuro bg-pet-branco px-[18px] ${FOCO_CAMPO}`}
          >
            <select
              value={categoria}
              onChange={(evento) => setCategoria(evento.target.value)}
              aria-label="Filtrar por categoria"
              className="min-w-0 flex-1 appearance-none bg-transparent text-[17px] font-medium outline-none"
            >
              <option value="">Todas as categorias</option>
              {CATEGORIAS.map((opcao) => (
                <option key={opcao} value={opcao}>
                  {opcao}
                </option>
              ))}
            </select>
            <IconeChevronDown tamanho={20} />
          </label>
          <p className="ml-auto text-[16px] font-semibold whitespace-nowrap opacity-70">
            {filtradas.length} {filtradas.length === 1 ? "atividade" : "atividades"}
          </p>
        </div>

        {filtradas.length === 0 ? (
          vazio
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-pet-destaque-1 text-left">
                <tr>
                  <th className="py-5 pr-4 pl-8 text-table-head uppercase">Código</th>
                  <th className="py-5 pr-4 text-table-head uppercase min-w-[240px]">Atividade</th>
                  <th className="py-5 pr-4 text-table-head uppercase">Categoria</th>
                  <th className="py-5 pr-4 text-table-head uppercase">Pontuação padrão</th>
                  <th className="hidden py-5 pr-4 text-table-head uppercase xl:table-cell">Atualizado em</th>
                  <th className="py-5 pr-8 text-table-head uppercase">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtradas.map((atividade) => (
                  <tr
                    key={atividade.id}
                    className="transition-colors duration-[120ms] hover:bg-pet-destaque-1/6 border-b-[1.5px] border-pet-cinza-claro"
                  >
                    <td className="py-4 pr-4 pl-8 text-[16px] font-medium opacity-70">
                      {codigoAtividade(atividade.id)}
                    </td>
                    <td className="py-4 pr-4 text-[18px] font-bold">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        {atividade.nome}
                        {atividade.status !== "ativo" && <Badge status="inativo">Inativa</Badge>}
                      </div>
                    </td>
                    <td className="py-4 pr-4 text-[18px] font-medium">{atividade.categoria}</td>
                    <td className={`py-4 pr-4 text-[18px] font-extrabold ${corDosPontos(atividade.pontuacao)}`}>
                      {pontosComSinal(atividade.pontuacao)}
                    </td>
                    <td className="hidden xl:table-cell py-4 pr-4 text-[16px] font-medium whitespace-nowrap opacity-75">
                      {dataComAno(diaDoMomento(atividade.atualizado_em ?? atividade.created_at))}
                    </td>
                    <td className="py-4 pr-8">
                      <div className="flex items-center gap-3">
                        <BotaoEditar atividade={atividade} />
                        <BotaoStatus atividade={atividade} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}
