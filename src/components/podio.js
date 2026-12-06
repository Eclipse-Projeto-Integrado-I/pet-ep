import Avatar from "@/components/ui/avatar"
import { IconeTrophy } from "@/components/icones"
import { numero } from "@/components/formatos"

const ORDEM = [2, 1, 3]

const COR_BLOCO = {
  1: "bg-pet-destaque-2",
  2: "bg-pet-destaque-1",
  3: "bg-pet-cinza-escuro",
}

const ALTURAS = {
  ranking: { 1: "h-[100px] md:h-[210px]", 2: "h-[70px] md:h-[150px]", 3: "h-[50px] md:h-[110px]" },
  final: { 1: "h-[115px] md:h-[240px]", 2: "h-[80px] md:h-[170px]", 3: "h-[55px] md:h-[120px]" },
}

const LARGURA = {
  ranking: "w-24 md:w-40",
  final: "w-24 md:w-[230px]",
}

export function juntarNomes(nomes) {
  if (nomes.length <= 1) return nomes[0] ?? ""
  return `${nomes.slice(0, -1).join(", ")} e ${nomes[nomes.length - 1]}`
}

function Degrau({ degrau, variante }) {
  const { posicao, membros } = degrau
  const primeiro = posicao === 1
  const tamanhoDesktop = primeiro ? 96 : 80
  const tamanhoMobile = primeiro ? 56 : 46

  return (
    <div className="flex flex-col items-center gap-[6px] text-pet-escuro md:gap-[10px]">
      {primeiro && <IconeTrophy tamanho={32} className="hidden md:block" />}

      {membros.length > 0 && (
        <>
          <div className="flex gap-1 md:hidden">
            {membros.map((m, i) => (
              <Avatar
                key={i}
                nome={m.nome}
                tamanho={tamanhoMobile}
                className={m.eh_voce ? "border-3 border-pet-destaque-2" : ""}
              />
            ))}
          </div>
          <div className="hidden gap-1 md:flex">
            {membros.map((m, i) => (
              <Avatar
                key={i}
                nome={m.nome}
                tamanho={tamanhoDesktop}
                className={m.eh_voce ? "border-4 border-pet-destaque-2" : ""}
              />
            ))}
          </div>
        </>
      )}

      <p className="text-center text-[14px] font-bold md:text-[18px]">
        <span className="md:hidden">{juntarNomes(membros.map((m) => m.rotuloCurto)) || "—"}</span>
        <span className="hidden md:inline">{juntarNomes(membros.map((m) => m.rotuloLongo)) || "—"}</span>
      </p>

      {membros.length > 0 && (
        <p className="text-[12px] font-extrabold opacity-75 md:text-[16px] md:opacity-80">
          {numero(membros[0].pontos)} pts
        </p>
      )}

      <div
        className={`flex flex-col items-center justify-center rounded-t-[10px] font-extrabold md:rounded-t-[14px] ${COR_BLOCO[posicao]} ${ALTURAS[variante][posicao]} ${LARGURA[variante]}`}
      >
        <p className="text-[26px] md:text-[46px]">{posicao}º</p>
        <p className="hidden text-[13px] opacity-70 md:block">LUGAR</p>
      </div>
    </div>
  )
}

export default function Podio({ degraus, variante = "ranking" }) {
  const porPosicao = Object.fromEntries(degraus.map((d) => [d.posicao, d]))

  return (
    <div className="flex w-full items-end justify-center gap-2 md:gap-3">
      {ORDEM.map((posicao) => (
        <Degrau
          key={posicao}
          degrau={porPosicao[posicao] ?? { posicao, membros: [] }}
          variante={variante}
        />
      ))}
    </div>
  )
}
