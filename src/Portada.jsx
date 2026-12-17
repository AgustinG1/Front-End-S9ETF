const colores = [
  'bg-[#355573]', 'bg-[#924735]', 'bg-[#42665f]',
  'bg-[#956229]', 'bg-[#70475b]', 'bg-[#4d5779]',
];

export default function Portada({ libro }) {
  return (
    <div aria-hidden="true" className={`relative grid h-28 w-20 shrink-0 place-items-center
      rounded-r-md border-b-4 border-black/15 pl-1 text-amber-100 shadow-md ${colores[(libro.id - 1) % colores.length]}`}>
      <span className="absolute inset-y-0 left-0 w-1.5 border-r border-white/25 bg-black/10" />
      <span className="grid h-20 w-14 place-items-center border border-amber-100/50 font-serif text-3xl
        before:h-1 before:w-1 before:rotate-45 before:bg-dorado after:h-px after:w-6 after:bg-dorado">
        {libro.titulo.charAt(0)}
      </span>
    </div>
  );
}
