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
  ranking: { 1: "h-[100px] lg:h-[210px]", 2: "h-[70px] lg:h-[150px]", 3: "h-[50px] lg:h-[110px]" },
  final: { 1: "h-[115px] lg:h-[240px]", 2: "h-[80px] lg:h-[170px]", 3: "h-[55px] lg:h-[120px]" },
}

const LARGURA = {
  ranking: "w-[88px] min-[400px]:w-24 3xl:w-40",
  final: "w-[88px] min-[400px]:w-24 lg:w-[180px] 3xl:w-[230px]",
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
    <div className="flex flex-col items-center gap-[6px] text-pet-escuro lg:gap-[10px]">
      {primeiro && <IconeTrophy tamanho={32} className="hidden lg:block" />}

      {membros.length > 0 && (
        <>
          <div className="flex gap-1 lg:hidden">
            {membros.map((m, i) => (
              <Avatar
                key={i}
                nome={m.nome}
                tamanho={tamanhoMobile}
                className={m.eh_voce ? "border-3 border-pet-destaque-2" : ""}
              />
            ))}
          </div>
          <div className="hidden gap-1 lg:flex">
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

      <p className="text-center text-[14px] font-bold lg:text-[18px]">
        <span className="lg:hidden">{juntarNomes(membros.map((m) => m.rotuloCurto)) || "—"}</span>
        <span className="hidden lg:inline">{juntarNomes(membros.map((m) => m.rotuloLongo)) || "—"}</span>
      </p>

      {membros.length > 0 && (
        <p className="text-[12px] font-extrabold opacity-75 lg:text-[16px] lg:opacity-80">
          {numero(membros[0].pontos)} pts
        </p>
      )}

      <div
        className={`flex flex-col items-center justify-center rounded-t-[10px] font-extrabold lg:rounded-t-[14px] ${COR_BLOCO[posicao]} ${ALTURAS[variante][posicao]} ${LARGURA[variante]}`}
      >
        <p className="text-[26px] lg:text-[46px]">{posicao}º</p>
        <p className="hidden text-[13px] opacity-70 lg:block">LUGAR</p>
      </div>
    </div>
  )
}

export default function Podio({ degraus, variante = "ranking" }) {
  const porPosicao = Object.fromEntries(degraus.map((d) => [d.posicao, d]))

  return (
    <div className="flex w-full items-end justify-center gap-2 lg:gap-3">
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
