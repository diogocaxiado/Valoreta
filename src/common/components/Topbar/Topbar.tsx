interface TopbarProps {
  title: string;
  className?: string;
}

export function Topbar({ title, className }: TopbarProps) {
  return (
    <div className={`relative w-fit ${className ?? ""}`}>
      <div
        className="
          px-3 sm:px-5 py-1 sm:py-1.5
          border border-cyan-400/80 border-t-0
          bg-gradient-to-b from-cyan-800/30 to-transparent
          shadow-[0_0_12px_rgba(0,255,255,0.45)]
          backdrop-blur-sm
        "
      >
        <h2 className="text-[11px] sm:text-xs md:text-sm text-white font-montserrat font-bold uppercase tracking-wider whitespace-nowrap">
          {title}
        </h2>
      </div>
    </div>
  );
}
