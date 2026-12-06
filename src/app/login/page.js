"use client"

import { useState } from "react"
import Image from "next/image"
import { useSearchParams } from "next/navigation"
import { useFormStatus } from "react-dom"
import { login } from "./actions"
import Campo from "@/components/ui/campo"
import Botao from "@/components/ui/botao"
import { FOCO } from "@/components/ui/estados-interacao"
import { IconeAlert, IconeArrow, IconeEye, IconeLock, IconeMail } from "@/components/icones"

function BotaoEntrar() {
  const { pending } = useFormStatus()

  return (
    <Botao
      type="submit"
      icone={IconeArrow}
      disabled={pending}
      larguraTotal
      className={pending ? "" : "md:bg-pet-destaque-1"}
    >
      {pending ? "Entrando..." : "Entrar no sistema"}
    </Botao>
  )
}

export default function LoginPage() {
  const searchParams = useSearchParams()
  const erro = searchParams.get("erro")
  const [mostrarSenha, setMostrarSenha] = useState(false)

  return (
    <div className="min-h-screen bg-pet-branco text-pet-escuro md:grid md:grid-cols-[946fr_974fr]">
      <div className="relative h-[330px] overflow-hidden md:h-auto md:min-h-screen">
        <Image
          src="/login/painel-mobile.svg"
          alt=""
          fill
          priority
          unoptimized
          className="object-cover object-right-top md:hidden"
        />
        <Image
          src="/login/painel-desktop.svg"
          alt=""
          fill
          priority
          unoptimized
          className="hidden object-cover object-right-top md:block"
        />

        <div className="absolute top-11 left-5 flex flex-col items-start gap-[10px] md:top-[65px] md:left-[82px] md:gap-0">
          <Image
            src="/login/logo-ufc.svg"
            alt="Universidade Federal do Ceará"
            width={339}
            height={92}
            priority
            unoptimized
            style={{ width: "auto" }}
            className="h-11 md:h-[92px]"
          />
          <Image
            src="/login/pet-producao.svg"
            alt="PET Produção"
            width={424}
            height={60}
            priority
            unoptimized
            style={{ width: "auto" }}
            className="h-[30px] md:h-[60px]"
          />
        </div>
      </div>

      <div className="relative -mt-[34px] md:mt-0 md:flex md:items-center md:justify-center md:py-10 md:pl-8 md:pr-[74px]">
        <div className="flex w-full flex-col gap-[18px] rounded-t-[28px] bg-pet-branco px-6 py-7 md:max-w-[620px] md:gap-[26px] md:rounded-[30px] md:px-[50px] md:pt-[61px] md:pb-[72px] md:shadow-[0_4px_15px_rgba(0,0,0,0.25)]">
          <div className="flex flex-col gap-[18px] md:gap-2">
            <p className="text-[12px] font-extrabold tracking-[0.14em] text-pet-escuro/60 uppercase md:text-[14px] md:text-pet-destaque-1">
              Bem-vindo de volta
            </p>
            <div className="flex flex-col gap-1 md:gap-2">
              <h1 className="text-[28px] font-bold md:text-[44px]">Acesse sua conta</h1>
              <p className="text-[15px] font-medium opacity-72 md:hidden">
                Use seu e-mail institucional da UFC.
              </p>
              <p className="hidden text-[18px] font-medium text-pet-cinza-escuro md:block">
                Entre com seu e-mail institucional da UFC para continuar.
              </p>
            </div>
          </div>

          {erro && (
            <div
              role="alert"
              className="flex items-start gap-[10px] rounded-xl bg-pet-erro/16 px-[14px] py-3 md:items-center md:gap-3 md:bg-pet-erro/12 md:px-4 md:py-[14px]"
            >
              <IconeAlert tamanho={20} className="md:size-[22px]" />
              <p className="flex-1 text-[14px] font-semibold md:text-[15px]">{erro}</p>
            </div>
          )}

          <form action={login} className="flex flex-col gap-[18px] md:gap-[26px]">
            <Campo
              rotulo="E-mail institucional"
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="seu.nome@alu.ufc.br"
              icone={IconeMail}
              erro={Boolean(erro)}
            />

            <Campo
              rotulo="Senha"
              id="senha"
              name="senha"
              type={mostrarSenha ? "text" : "password"}
              required
              autoComplete="current-password"
              placeholder="••••••••••"
              erro={Boolean(erro)}
              acessorio={
                <button
                  type="button"
                  onClick={() => setMostrarSenha(!mostrarSenha)}
                  aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                  aria-pressed={mostrarSenha}
                  className={`flex shrink-0 rounded ${FOCO}`}
                >
                  <IconeEye tamanho={22} />
                </button>
              }
            />

            <BotaoEntrar />
          </form>

          <p className="flex items-center justify-center gap-[6px] text-[12px] font-medium text-pet-escuro/65 md:gap-2 md:text-[14px] md:text-pet-cinza-escuro">
            <IconeLock tamanho={14} className="md:size-4" />
            <span className="md:hidden">Acesso exclusivo para membros do PET Produção</span>
            <span className="hidden md:inline">Acesso exclusivo para membros do PET Produção UFC</span>
          </p>

          <hr className="hidden h-[1.5px] border-0 bg-pet-cinza-claro md:block" />
          <p className="hidden justify-center gap-[6px] text-[16px] md:flex">
            <span className="font-medium">Primeiro acesso?</span>
            <span className="font-bold">Fale com a Diretoria de Gente e Gestão</span>
          </p>
        </div>
      </div>
    </div>
  )
}