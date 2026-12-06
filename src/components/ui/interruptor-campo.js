export default function InterruptorCampo({ name, rotulo, descricao, defaultChecked = false }) {
  return (
    <label className="flex cursor-pointer items-center gap-4 rounded-xl bg-pet-cinza-claro/70 px-4 py-3 text-pet-escuro lg:px-[14px]">
      <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
        <span className="text-[15px] font-bold lg:text-[16px]">{rotulo}</span>
        {descricao && <span className="text-[13px] font-medium opacity-65">{descricao}</span>}
      </span>
      <input type="checkbox" name={name} value="1" defaultChecked={defaultChecked} className="peer sr-only" />
      <span
        aria-hidden="true"
        className="relative h-6 w-10 shrink-0 rounded-full bg-pet-cinza-escuro transition-colors peer-checked:bg-pet-destaque-1 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-pet-destaque-1 after:absolute after:top-[3px] after:left-[3px] after:size-[18px] after:rounded-full after:bg-pet-branco after:transition-transform peer-checked:after:translate-x-4"
      />
    </label>
  )
}
