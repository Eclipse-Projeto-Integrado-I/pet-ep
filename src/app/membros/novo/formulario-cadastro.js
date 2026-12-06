"use client"

import { useState } from "react"
import { useFormStatus } from "react-dom"
import Aviso from "@/components/ui/aviso"
import Botao from "@/components/ui/botao"
import Campo from "@/components/ui/campo"
import { IconeCheck, IconeMail } from "@/components/icones"
import { cadastrarMembro } from "./actions"

const DOMINIO_UFC = /@(alu\.)?ufc\.br$/i

function validar(formulario) {
  const dados = new FormData(formulario)
  const nome = String(dados.get("nome") ?? "").trim()
  const email = String(dados.get("email") ?? "").trim()
  const dataIngresso = String(dados.get("dataIngresso") ?? "")
  const senha = String(dados.get("senha") ?? "")

  const erros = {}
  if (!nome) erros.nome = "Informe o nome completo."
  if (!email) erros.email = "Informe o e-mail institucional."
  else if (!DOMINIO_UFC.test(email)) erros.email = "Use um e-mail @ufc.br ou @alu.ufc.br."
  if (!dataIngresso) erros.dataIngresso = "Informe a data de ingresso no PET."
  if (senha.length < 6) erros.senha = "A senha precisa ter pelo menos 6 caracteres."
  return erros
}

function BotaoCadastrar() {
  const { pending } = useFormStatus()

  return (
    <Botao type="submit" icone={<IconeCheck tamanho={22} />} disabled={pending} className="w-full md:w-auto">
      {pending ? "Cadastrando..." : "Cadastrar membro"}
    </Botao>
  )
}

export default function FormularioCadastro({ erroServidor }) {
  const [erros, setErros] = useState({})
  const quantidade = Object.keys(erros).length

  function aoEnviar(evento) {
    const novosErros = validar(evento.currentTarget)
    setErros(novosErros)
    if (Object.keys(novosErros).length > 0) evento.preventDefault()
  }

  return (
    <form action={cadastrarMembro} onSubmit={aoEnviar} noValidate className="flex flex-col gap-4 md:gap-6">
      {quantidade > 0 ? (
        <Aviso>
          {quantidade === 1
            ? "Corrija o campo destacado para concluir o cadastro."
            : `Corrija os ${quantidade} campos destacados para concluir o cadastro.`}
        </Aviso>
      ) : (
        erroServidor && <Aviso>{erroServidor}</Aviso>
      )}

      <Campo rotulo="Nome completo *" name="nome" type="text" placeholder="Ex.: Lucas Almeida" erro={erros.nome} required />

      <Campo
        rotulo="E-mail institucional *"
        name="email"
        type="email"
        placeholder="nome.sobrenome@alu.ufc.br"
        icone={IconeMail}
        erro={erros.email}
        required
      />

      <div className="flex flex-col gap-4 md:flex-row md:gap-5">
        <Campo rotulo="Curso *" name="curso" como="select" defaultValue="Engenharia de Produção" required className="md:flex-1">
          <option value="Engenharia de Produção">Engenharia de Produção</option>
        </Campo>
        <Campo
          rotulo="Ingresso no PET *"
          name="dataIngresso"
          id="dataIngresso"
          type="date"
          erro={erros.dataIngresso}
          required
          className="md:flex-1"
        />
      </div>

      <Campo rotulo="Senha provisória *" name="senha" type="password" minLength={6} erro={erros.senha} required />

      <Aviso tipo="info">
        Apenas e-mails @ufc.br ou @alu.ufc.br são aceitos. O membro poderá alterar a senha depois do primeiro acesso.
      </Aviso>

      <div className="flex flex-col gap-3 md:flex-row-reverse md:justify-start md:gap-4">
        <BotaoCadastrar />
        <Botao variante="secundario" href="/membros" className="w-full md:w-auto">
          Cancelar
        </Botao>
      </div>
    </form>
  )
}
