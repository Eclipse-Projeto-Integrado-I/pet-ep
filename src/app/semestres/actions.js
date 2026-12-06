"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

// Volta ao formulário com a mensagem de erro e os valores digitados, para o
// coordenador não precisar preencher tudo de novo.
function voltarComErro(caminho, mensagem, campos) {
    const params = new URLSearchParams({
        erro: mensagem,
        nome: campos.nome,
        data_inicio: campos.data_inicio,
        data_fim: campos.data_fim,
    })
    redirect(`${caminho}?${params.toString()}`)
}

function lerCampos(formData) {
    return {
        nome: String(formData.get("nome") ?? "").trim(),
        data_inicio: String(formData.get("data_inicio") ?? ""),
        data_fim: String(formData.get("data_fim") ?? ""),
    }
}

// Validações simples antes de ir ao banco. As regras de verdade (datas
// invertidas e sobreposição) continuam protegidas por constraints no banco.
function validar(campos) {
    if (!campos.nome) return "Informe o nome do semestre."
    if (!campos.data_inicio || !campos.data_fim) {
        return "Informe as datas de início e de término."
    }
    if (campos.data_fim < campos.data_inicio) {
        return "A data de término não pode ser anterior à data de início."
    }
    return null
}

// Traduz os erros do banco para mensagens que o coordenador entende.
function traduzirErro(error) {
    if (error.code === "23P01") {
        return "Essas datas se sobrepõem a outro semestre já cadastrado."
    }
    if (error.code === "23514") {
        return "A data de término não pode ser anterior à data de início."
    }
    if (error.code === "42501") {
        return "Você não tem permissão para fazer isso."
    }
    return `Não foi possível salvar: ${error.message}`
}

export async function criarSemestre(formData) {
    const campos = lerCampos(formData)

    const erroDeValidacao = validar(campos)
    if (erroDeValidacao) {
        voltarComErro("/semestres/novo", erroDeValidacao, campos)
    }

    const supabase = await createClient()
    const { error } = await supabase.from("semestres").insert(campos)

    if (error) {
        voltarComErro("/semestres/novo", traduzirErro(error), campos)
    }

    // Lista e ranking dependem dos semestres.
    revalidatePath("/semestres")
    revalidatePath("/ranking")
    redirect("/semestres?ok=semestre-cadastrado")
}

// O id chega por bind() na página: editarSemestre.bind(null, id).
function lerConfiguracoes(formData) {
    if (formData.get("configuracoes") !== "1") return {}
    return {
        zerar_ranking: formData.get("zerar_ranking") === "1",
        publicar_podio: formData.get("publicar_podio") === "1",
        lembrar_membros: formData.get("lembrar_membros") === "1",
    }
}

export async function encerrarSemestre(id) {
    const supabase = await createClient()
    const { error } = await supabase.rpc("encerrar_semestre", { p_id: id })

    if (error) {
        redirect(`/semestres?erro=${encodeURIComponent(error.message)}`)
    }

    revalidatePath("/semestres")
    revalidatePath("/ranking")
    revalidatePath("/podio")
    redirect("/semestres?ok=semestre-encerrado")
}

export async function editarSemestre(id, formData) {
    const campos = lerCampos(formData)
    const caminho = `/semestres/${id}/editar`

    const erroDeValidacao = validar(campos)
    if (erroDeValidacao) {
        voltarComErro(caminho, erroDeValidacao, campos)
    }

    const supabase = await createClient()
    const { data, error } = await supabase
        .from("semestres")
        .update({ ...campos, ...lerConfiguracoes(formData) })
        .eq("id", id)
        .select("id")

    if (error) {
        voltarComErro(caminho, traduzirErro(error), campos)
    }

    // Com RLS, um update sem permissão (ou de id inexistente) não dá erro,
    // apenas afeta zero linhas. Por isso conferimos o retorno.
    if (!data || data.length === 0) {
        voltarComErro(caminho, "Semestre não encontrado, já encerrado ou sem permissão.", campos)
    }

    revalidatePath("/semestres")
    revalidatePath("/ranking")
    redirect("/semestres?ok=semestre-salvo")
}
// Exclui um semestre. A policy do banco só permite excluir semestres que
// ainda não começaram; aqui apenas traduzimos o resultado.
export async function excluirSemestre(id) {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from("semestres")
        .delete()
        .eq("id", id)
        .select("id")

    if (error) {
        redirect(`/semestres?erro=${encodeURIComponent(traduzirErro(error))}`)
    }

    // Com RLS, um delete que a policy não permite não gera erro: afeta zero
    // linhas. É o que acontece se o semestre já começou (ou já foi excluído).
    if (!data || data.length === 0) {
        redirect(
            `/semestres?erro=${encodeURIComponent(
                "Só é possível excluir semestres que ainda não começaram."
            )}`
        )
    }

    revalidatePath("/semestres")
    revalidatePath("/ranking")
    redirect("/semestres?ok=semestre-excluido")
}