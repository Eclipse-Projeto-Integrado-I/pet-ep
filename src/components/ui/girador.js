export default function Girador({ tamanho = 20 }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: tamanho, height: tamanho }}
      className="girando inline-block shrink-0 rounded-full border-[2.5px] border-current border-t-transparent"
    />
  )
}
