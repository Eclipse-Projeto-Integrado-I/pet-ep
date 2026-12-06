"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { LISTA_CORES } from "@/lib/cores-conquistas"
import { categoriaValida } from "@/components/categorias"

const META_MAXIMA = 1000000

// Volta ao formulário com a mensagem e os valores digitados.
function voltarComErro(caminho, mensagem, campos) {
  const params = new URLSearchParams({
    erro: mensagem,
    nome: campos.nome,
    descricao: campos.descricao,
    pontos_meta: campos.pontos_meta,
    cor: campos.cor,
    categoria: campos.categoria,
  })
  redirect(`${caminho}?${params.toString()}`)
}

function lerCampos(formData) {
  return {
    nome: String(formData.get("nome") ?? "").trim(),
    descricao: String(formData.get("descricao") ?? "").trim(),
    pontos_meta: String(formData.get("pontos_meta") ?? "").trim(),
    cor: String(formData.get("cor") ?? ""),
    categoria: String(formData.get("categoria") ?? ""),
  }
}

// Validações rápidas. As regras de verdade (meta positiva, cor válida, nome
// único) continuam garantidas pelas constraints do banco.
function validar(campos) {
  if (!campos.nome) return "Informe o nome da medalha."

  const pontos = Number(campos.pontos_meta)
  if (!campos.pontos_meta || !Number.isInteger(pontos) || pontos < 1) {
    return "A meta deve ser um número inteiro maior que zero."
  }
  if (pontos > META_MAXIMA) {
    return `A meta deve ser de no máximo ${META_MAXIMA.toLocaleString("pt-BR")} pontos.`
  }
  if (!categoriaValida(campos.categoria)) return "Escolha a categoria considerada."
  if (!LISTA_CORES.includes(campos.cor)) return "Escolha uma cor para a medalha."

  return null
}

// Converte os textos do formulário nos tipos da tabela.
function paraBanco(campos) {
  return {
    nome: campos.nome,
    descricao: campos.descricao || null,
    pontos_meta: Number(campos.pontos_meta),
    cor: campos.cor,
    categoria: campos.categoria,
  }
}

function traduzirErro(error) {
  if (error.code === "23505") return "Já existe uma medalha com esse nome."
  if (error.code === "23514") return "Algum dos valores informados não é válido."
  if (error.code === "22003") return "A meta informada é alta demais."
  if (error.code === "42501") return "Você não tem permissão para fazer isso."
  return `Não foi possível salvar: ${error.message}`
}

export async function criarConquista(formData) {
  const campos = lerCampos(formData)

  const erroDeValidacao = validar(campos)
  if (erroDeValidacao) {
    voltarComErro("/conquistas/novo", erroDeValidacao, campos)
  }

  const supabase = await createClient()
  const { error } = await supabase.from("conquistas").insert(paraBanco(campos))

  if (error) {
    voltarComErro("/conquistas/novo", traduzirErro(error), campos)
  }

  // As medalhas aparecem no extrato dos membros.
  revalidatePath("/conquistas")
  revalidatePath("/extrato")
  redirect("/conquistas?ok=conquista-cadastrada")
}

// O id chega por bind() na página: editarConquista.bind(null, id).
export async function editarConquista(id, formData) {
  const campos = lerCampos(formData)
  const caminho = `/conquistas/${id}/editar`

  const erroDeValidacao = validar(campos)
  if (erroDeValidacao) {
    voltarComErro(caminho, erroDeValidacao, campos)
  }

  const supabase = await createClient()
  const { data, error } = await supabase.from("conquistas").update(paraBanco(campos)).eq("id", id).select("id")

  if (error) {
    voltarComErro(caminho, traduzirErro(error), campos)
  }

  // Com RLS, um update sem permissão (ou de id inexistente) afeta zero linhas.
  if (!data || data.length === 0) {
    voltarComErro(caminho, "Medalha não encontrada ou sem permissão.", campos)
  }

  revalidatePath("/conquistas")
  revalidatePath("/extrato")
  redirect("/conquistas?ok=conquista-salva")
}

// Inativa ou reativa uma medalha. Não há exclusão: a policy do banco não
// permite DELETE em `conquistas`.
export async function alterarStatusConquista(id, novoStatus) {
  if (novoStatus !== "ativa" && novoStatus !== "inativa") {
    redirect("/conquistas")
  }

  const supabase = await createClient()
  const { data, error } = await supabase.from("conquistas").update({ status: novoStatus }).eq("id", id).select("id")

  if (error || !data || data.length === 0) {
    const mensagem = error ? traduzirErro(error) : "Medalha não encontrada ou sem permissão."
    redirect(`/conquistas?erro=${encodeURIComponent(mensagem)}`)
  }

  revalidatePath("/conquistas")
  revalidatePath("/extrato")
  redirect(`/conquistas?ok=${novoStatus === "ativa" ? "conquista-ativada" : "conquista-inativada"}`)
}
