"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import Toast from "./toast"

const MENSAGENS = {
  "lancamento-salvo": "Lançamento salvo.",
  "lancamentos-salvos": "Lançamentos salvos.",
  "lancamento-editado": "Lançamento atualizado.",
  "lancamento-excluido": "Lançamento excluído.",
  "membro-cadastrado": "Membro cadastrado.",
  "membro-salvo": "Dados do membro salvos.",
  "membro-desativado": "Membro desativado.",
  "membro-reativado": "Membro reativado.",
  "atividade-cadastrada": "Atividade cadastrada.",
  "atividade-salva": "Atividade salva.",
  "atividade-inativada": "Atividade inativada.",
  "atividade-reativada": "Atividade reativada.",
  "conquista-cadastrada": "Conquista cadastrada.",
  "conquista-salva": "Conquista salva.",
  "conquista-ativada": "Conquista ativada.",
  "conquista-inativada": "Conquista inativada.",
  "semestre-cadastrado": "Semestre cadastrado.",
  "semestre-salvo": "Configurações salvas.",
  "semestre-excluido": "Semestre excluído.",
  "semestre-encerrado": "Semestre encerrado.",
  "solicitacao-enviada": "Solicitação enviada.",
  "solicitacao-aprovada": "Solicitação aprovada. Pontos atualizados.",
  "solicitacao-rejeitada": "Solicitação rejeitada.",
}

export default function ToastOk() {
  const ok = useSearchParams().get("ok")
  const [aviso, setAviso] = useState(null)

  useEffect(() => {
    if (!ok) return
    const espera = setTimeout(() => {
      setAviso({ texto: MENSAGENS[ok], id: Date.now() })
      const url = new URL(window.location.href)
      url.searchParams.delete("ok")
      window.history.replaceState(null, "", url)
    }, 0)
    return () => clearTimeout(espera)
  }, [ok])

  return aviso?.texto ? <Toast key={aviso.id} tipo="sucesso" mensagem={aviso.texto} /> : null
}
