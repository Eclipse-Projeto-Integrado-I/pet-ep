"use client"

import { useState } from "react"
import { useFormStatus } from "react-dom"
import Avatar from "@/components/ui/avatar"
import Botao from "@/components/ui/botao"
import Campo from "@/components/ui/campo"
import { FOCO, FOCO_CAMPO } from "@/components/ui/estados-interacao"
import { IconeCheck, IconeSearch, IconeSparkles } from "@/components/icones"
import { nomeParaExibir, numero, pontosComSinal } from "@/components/formatos"
import { cadastrarLancamentos } from "./actions"
import { marcarLancamentoEnviado } from "../sinal-lancamento"

function normalizar(texto) {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
}

function BotaoEnviar({ texto, desabilitado }) {
  const { pending } = useFormStatus()

  return (
    <Botao
      type="submit"
      icone={<IconeCheck tamanho={22} />}
      disabled={pending || desabilitado}
      className="w-full lg:w-auto"
    >
      {pending ? "Salvando..." : texto}
    </Botao>
  )
}

function CampoPontuacao({ rotulo, texto }) {
  return (
    <div className="flex flex-col gap-[10px]">
      <p className="text-[15px] font-bold text-pet-escuro lg:text-[18px]">{rotulo}</p>
      <div className="flex items-center gap-3 rounded-xl border-[1.5px] border-pet-cinza-escuro bg-pet-cinza-claro px-5 py-[13px] lg:py-4">
        <span className="flex-1 text-[16px] font-medium opacity-75 lg:text-[18px]">{texto}</span>
        <IconeSparkles tamanho={22} />
      </div>
    </div>
  )
}

export default function FormularioLancamento({ membros, atividades, hoje, modoInicial = "individual" }) {
  const [modo, setModo] = useState(modoInicial)
  const [membro, setMembro] = useState("")
  const [atividade, setAtividade] = useState("")
  const [data, setData] = useState(hoje)
  const [selecionados, setSelecionados] = useState([])
  const [busca, setBusca] = useState("")

  const escolhida = atividades.find((a) => String(a.id) === atividade)
  const pontos = escolhida?.pontuacao ?? null
  const termo = normalizar(busca.trim())
  const todosSelecionados = membros.length > 0 && selecionados.length === membros.length

  function limpar() {
    setMembro("")
    setAtividade("")
    setData(hoje)
    setSelecionados([])
    setBusca("")
  }

  function alternar(id) {
    setSelecionados((atual) => (atual.includes(id) ? atual.filter((x) => x !== id) : [...atual, id]))
  }

  function alternarTodos() {
    setSelecionados(todosSelecionados ? [] : membros.map((m) => m.id))
  }

  function classeAba(ativa) {
    return `flex-1 rounded-[10px] p-[10px] text-[14px] lg:flex-none lg:rounded-none lg:border-b-4 lg:px-2 lg:pt-1 lg:pb-[10px] lg:text-[19px] ${
      ativa
        ? "bg-pet-destaque-1 font-extrabold lg:border-pet-destaque-1 lg:bg-transparent"
        : "font-semibold opacity-70 lg:border-transparent"
    } ${FOCO}`
  }

  const campoAtividade = (
    <Campo
      rotulo="Atividade *"
      name="atividade"
      como="select"
      required
      value={atividade}
      onChange={(evento) => setAtividade(evento.target.value)}
    >
      <option value="" disabled>
        Selecione...
      </option>
      {atividades.map((a) => (
        <option key={a.id} value={String(a.id)}>
          {a.nome} · {pontosComSinal(a.pontuacao)}
        </option>
      ))}
    </Campo>
  )

  const campoData = (rotulo) => (
    <Campo
      rotulo={rotulo}
      name="dataExecucao"
      id="dataExecucao"
      type="date"
      required
      max={hoje}
      value={data}
      onChange={(evento) => setData(evento.target.value)}
    />
  )

  return (
    <form
      action={cadastrarLancamentos}
      onSubmit={marcarLancamentoEnviado}
      className="flex flex-col gap-4 text-pet-escuro lg:overflow-hidden lg:rounded-[20px] lg:bg-pet-branco lg:shadow-card"
    >
      <div
        role="tablist"
        className="flex gap-1 rounded-[14px] bg-pet-branco p-1 shadow-card lg:gap-2 lg:rounded-none lg:border-b-[1.5px] lg:border-pet-cinza-claro lg:px-8 lg:pt-5 lg:pb-0 lg:shadow-none"
      >
        <button type="button" role="tab" aria-selected={modo === "individual"} onClick={() => setModo("individual")} className={classeAba(modo === "individual")}>
          <span className="lg:hidden">Individual</span>
          <span className="hidden lg:inline">Lançamento individual</span>
        </button>
        <button type="button" role="tab" aria-selected={modo === "lote"} onClick={() => setModo("lote")} className={classeAba(modo === "lote")}>
          <span className="lg:hidden">Em lote</span>
          <span className="hidden lg:inline">Lançamento em lote</span>
        </button>
      </div>

      {modo === "individual" ? (
        <div className="flex flex-col gap-4 rounded-2xl bg-pet-branco p-4 shadow-card lg:rounded-none lg:px-8 lg:pt-1 lg:pb-8 lg:shadow-none">
          <div className="grid gap-4 lg:grid-cols-2 lg:gap-x-6 lg:gap-y-5">
            <Campo
              rotulo="Membro PET *"
              name="membros"
              id="membro"
              como="select"
              required
              value={membro}
              onChange={(evento) => setMembro(evento.target.value)}
            >
              <option value="" disabled>
                Selecione...
              </option>
              {membros.map((m) => (
                <option key={m.id} value={m.id}>
                  {nomeParaExibir(m)}
                </option>
              ))}
            </Campo>
            {campoAtividade}
            {campoData("Data de execução *")}
            <CampoPontuacao rotulo="Pontuação (automática)" texto={pontos === null ? "—" : pontosComSinal(pontos)} />
          </div>

          <p className="hidden text-[14px] font-medium opacity-65 lg:block">
            A pontuação é preenchida pela pontuação padrão da atividade.
          </p>

          <div className="flex flex-col-reverse gap-3 lg:flex-row lg:justify-end lg:gap-4">
            <div className="hidden lg:block">
              <Botao variante="secundario" onClick={limpar}>
                Limpar
              </Botao>
            </div>
            <BotaoEnviar texto="Salvar lançamento" desabilitado={!membro} />
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[1fr_600px] lg:gap-6 lg:px-8 lg:pt-1 lg:pb-8">
          <div className="order-2 flex flex-col gap-4 lg:order-1">
            <div className="flex items-center gap-3">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="text-[17px] font-bold lg:text-[24px]">Selecione os PETianos</p>
                <p className="hidden text-[16px] font-medium opacity-65 lg:block">
                  A mesma atividade e pontuação serão aplicadas a todos.
                </p>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full bg-pet-destaque-1/30 px-[14px] py-[6px] text-[15px] font-bold whitespace-nowrap lg:text-[16px]">
                <span aria-hidden="true" className="size-2 rounded-full bg-pet-destaque-1" />
                {selecionados.length} {selecionados.length === 1 ? "selecionado" : "selecionados"}
              </span>
            </div>

            <label className={`hidden items-center gap-3 rounded-xl border-[1.5px] border-pet-cinza-escuro bg-pet-branco px-[18px] py-[14px] lg:flex ${FOCO_CAMPO}`}>
              <IconeSearch tamanho={22} />
              <input
                type="search"
                value={busca}
                onChange={(evento) => setBusca(evento.target.value)}
                placeholder="Buscar PETiano…"
                aria-label="Buscar PETiano"
                className="min-w-0 flex-1 bg-transparent text-[17px] font-medium outline-none placeholder:text-pet-escuro/55"
              />
            </label>

            <div className="flex flex-col overflow-hidden rounded-2xl bg-pet-branco shadow-card lg:gap-2 lg:overflow-visible lg:shadow-none">
              <label className="flex cursor-pointer items-center gap-3 border-b border-pet-cinza-claro px-4 py-3 lg:rounded-xl lg:border-b-0 lg:bg-pet-cinza-claro">
                <input
                  type="checkbox"
                  checked={todosSelecionados}
                  onChange={alternarTodos}
                  className="size-5 shrink-0 accent-pet-destaque-1"
                />
                <span className="flex flex-col">
                  <span className="text-[16px] font-bold">Selecionar todos</span>
                  <span className="text-[13px] font-medium opacity-65">
                    {membros.length} {membros.length === 1 ? "membro ativo" : "membros ativos"}
                  </span>
                </span>
              </label>

              {membros.map((m) => {
                const marcado = selecionados.includes(m.id)
                const visivel = !termo || normalizar(`${m.nome} ${m.email}`).includes(termo)
                return (
                  <label
                    key={m.id}
                    className={`cursor-pointer items-center gap-3 border-b border-pet-cinza-claro px-4 py-3 last:border-b-0 lg:rounded-xl lg:border-[1.5px] ${
                      marcado ? "lg:border-pet-destaque-1 lg:bg-pet-destaque-1/8" : "lg:border-pet-cinza-claro"
                    } ${visivel ? "flex" : "hidden"}`}
                  >
                    <input
                      type="checkbox"
                      name="membros"
                      value={m.id}
                      checked={marcado}
                      onChange={() => alternar(m.id)}
                      className="size-5 shrink-0 accent-pet-destaque-1"
                    />
                    <Avatar nome={nomeParaExibir(m)} tamanho={36} />
                    <span className="flex min-w-0 flex-col">
                      <span className="text-[16px] font-bold">{nomeParaExibir(m)}</span>
                      <span className="truncate text-[13px] font-medium opacity-65">{m.email}</span>
                    </span>
                  </label>
                )
              })}
            </div>
          </div>

          <div className="order-1 flex flex-col gap-4 rounded-2xl bg-pet-branco p-4 shadow-card lg:order-2 lg:self-start lg:bg-pet-cinza-claro/60 lg:p-7 lg:shadow-none">
            <div className="hidden flex-col gap-1 lg:flex">
              <p className="text-[24px] font-bold">Dados da atividade</p>
              <p className="text-[16px] font-medium opacity-65">Defina os dados comuns deste lançamento.</p>
            </div>
            {campoAtividade}
            <div className="grid grid-cols-[1fr_110px] gap-3 lg:grid-cols-2 lg:gap-5">
              {campoData("Data *")}
              <CampoPontuacao rotulo="Pontos por membro" texto={pontos === null ? "—" : pontosComSinal(pontos).replace(" pts", "")} />
            </div>

            <div className="hidden items-center gap-4 rounded-2xl bg-pet-escuro px-5 py-4 text-pet-branco lg:flex">
              <div className="flex flex-col">
                <span className="text-[13px] font-semibold opacity-70">PETianos</span>
                <span className="text-[26px] font-extrabold">{selecionados.length}</span>
              </div>
              <span className="opacity-60">×</span>
              <div className="flex flex-col">
                <span className="text-[13px] font-semibold opacity-70">Pontos</span>
                <span className="text-[26px] font-extrabold">{pontos ?? "—"}</span>
              </div>
              <span className="opacity-60">=</span>
              <div className="flex flex-col">
                <span className="text-[13px] font-semibold opacity-70">Total</span>
                <span className="text-[26px] font-extrabold text-pet-destaque-2">
                  {pontos === null ? "—" : `${numero(selecionados.length * pontos)} pts`}
                </span>
              </div>
            </div>

            <div className="hidden flex-col gap-3 lg:flex">
              <BotaoEnviar
                texto={`Lançar para ${selecionados.length} ${selecionados.length === 1 ? "PETiano" : "PETianos"}`}
                desabilitado={selecionados.length === 0}
              />
              <p className="text-[14px] font-medium opacity-65">
                O botão fica desabilitado até que ao menos 1 PETiano seja selecionado.
              </p>
            </div>
          </div>

          <div className="order-3 flex flex-col gap-3 lg:hidden">
            <div className="flex items-center justify-between">
              <span className="text-[14px] font-semibold opacity-75">
                {selecionados.length} {selecionados.length === 1 ? "PETiano" : "PETianos"} × {pontos ?? "—"} pts
              </span>
              <span className="text-[20px] font-extrabold">
                {pontos === null ? "—" : `${numero(selecionados.length * pontos)} pts`}
              </span>
            </div>
            <BotaoEnviar
              texto={`Lançar para ${selecionados.length} ${selecionados.length === 1 ? "PETiano" : "PETianos"}`}
              desabilitado={selecionados.length === 0}
            />
          </div>
        </div>
      )}
    </form>
  )
}
