"use client"

import { Suspense, useState } from "react"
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
      className={pending ? "" : "lg:bg-pet-destaque-1"}
    >
      {pending ? "Entrando..." : "Entrar no sistema"}
    </Botao>
  )
}

function ConteudoLogin() {
  const searchParams = useSearchParams()
  const erro = searchParams.get("erro")
  const [mostrarSenha, setMostrarSenha] = useState(false)

  return (
    <div className="min-h-screen bg-pet-branco text-pet-escuro lg:grid lg:grid-cols-[946fr_974fr]">
      <div className="relative h-[330px] overflow-hidden lg:h-auto lg:min-h-screen">
        <Image
          src="/login/painel-mobile.svg"
          alt=""
          fill
          priority
          unoptimized
          className="object-cover object-right-top lg:hidden"
        />
        <Image
          src="/login/painel-desktop.svg"
          alt=""
          fill
          priority
          unoptimized
          className="hidden object-cover object-right-top lg:block"
        />

        <div className="absolute top-11 left-5 flex flex-col items-start gap-[10px] lg:top-[65px] lg:left-[82px] lg:gap-0">
          <Image
            src="/login/logo-ufc.svg"
            alt="Universidade Federal do Ceará"
            width={339}
            height={92}
            priority
            unoptimized
            style={{ width: "auto" }}
            className="h-11 lg:h-[92px]"
          />
          <Image
            src="/login/pet-producao.svg"
            alt="PET Produção"
            width={424}
            height={60}
            priority
            unoptimized
            style={{ width: "auto" }}
            className="h-[30px] lg:h-[60px]"
          />
        </div>
      </div>

      <div className="relative -mt-[34px] lg:mt-0 lg:flex lg:items-center lg:justify-center lg:py-10 lg:pl-8 lg:pr-[74px]">
        <div className="flex w-full flex-col gap-[18px] rounded-t-[28px] bg-pet-branco px-6 py-7 lg:max-w-[620px] lg:gap-[26px] lg:rounded-[30px] lg:px-[50px] lg:pt-[61px] lg:pb-[72px] lg:shadow-[0_4px_15px_rgba(0,0,0,0.25)]">
          <div className="flex flex-col gap-[18px] lg:gap-2">
            <p className="text-[12px] font-extrabold tracking-[0.14em] text-pet-escuro/60 uppercase lg:text-[14px] lg:text-pet-destaque-1">
              Bem-vindo de volta
            </p>
            <div className="flex flex-col gap-1 lg:gap-2">
              <h1 className="text-[28px] font-bold lg:text-[44px]">Acesse sua conta</h1>
              <p className="text-[15px] font-medium opacity-72 lg:hidden">
                Use seu e-mail institucional da UFC.
              </p>
              <p className="hidden text-[18px] font-medium text-pet-cinza-escuro lg:block">
                Entre com seu e-mail institucional da UFC para continuar.
              </p>
            </div>
          </div>

          {erro && (
            <div
              role="alert"
              className="flex items-start gap-[10px] rounded-xl bg-pet-erro/16 px-[14px] py-3 lg:items-center lg:gap-3 lg:bg-pet-erro/12 lg:px-4 lg:py-[14px]"
            >
              <IconeAlert tamanho={20} className="lg:size-[22px]" />
              <p className="flex-1 text-[14px] font-semibold lg:text-[15px]">{erro}</p>
            </div>
          )}

          <form action={login} className="flex flex-col gap-[18px] lg:gap-[26px]">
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

          <p className="flex items-center justify-center gap-[6px] text-[12px] font-medium text-pet-escuro/65 lg:gap-2 lg:text-[14px] lg:text-pet-cinza-escuro">
            <IconeLock tamanho={14} className="lg:size-4" />
            <span className="lg:hidden">Acesso exclusivo para membros do PET Produção</span>
            <span className="hidden lg:inline">Acesso exclusivo para membros do PET Produção UFC</span>
          </p>

          <hr className="hidden h-[1.5px] border-0 bg-pet-cinza-claro lg:block" />
          <p className="hidden justify-center gap-[6px] text-[16px] lg:flex">
            <span className="font-medium">Primeiro acesso?</span>
            <span className="font-bold">Fale com a Diretoria de Gente e Gestão</span>
          </p>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense>
      <ConteudoLogin />
    </Suspense>
  )
}
