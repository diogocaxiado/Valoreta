interface CardAbilitiesProps {
  name: string;
  src: string;
  alt: string;
  handle: (arg: string) => void;
}

export function CardAbilities({ name, src, alt, handle }: CardAbilitiesProps) {
  return (
    <button
      type="button"
      onClick={() => handle(name)}
      className="flex flex-col items-center z-20 w-full bg-white/25 hover:bg-valorant-cyan/20 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-valorant-cyan transition-colors min-w-0 cursor-pointer group"
      key={name}
    >
      <div className="flex justify-center items-center h-6 sm:h-7 lg:h-8 w-full border-b border-white/30 group-hover:bg-valorant-cyan group-hover:text-black transition-colors">
        <strong className="font-prompt text-[9px] sm:text-[10px] lg:text-[11px] text-center uppercase truncate px-0.5">
          {name}
        </strong>
      </div>

      <img
        className="w-8 h-8 sm:w-9 sm:h-9 lg:w-11 lg:h-11 xl:w-12 xl:h-12 p-1 lg:p-1.5 object-contain"
        src={src}
        alt={alt}
      />
    </button>
  );
}
