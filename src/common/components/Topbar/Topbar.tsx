import { ReactNode } from "react";

interface TopbarProps {
  title: string;
  className?: string;
  children?: ReactNode;
}

export function Topbar({ title, className, children }: TopbarProps) {
  return (
    <div className={`relative w-fit ${className ?? ""}`}>
      <div
        className="
          h-9 sm:h-10 px-3 sm:px-4
          flex items-center gap-1.5 sm:gap-2
          border border-cyan-400/80 border-t-0
          bg-gradient-to-b from-cyan-800/30 to-transparent
          shadow-[0_0_12px_rgba(0,255,255,0.45)]
          backdrop-blur-sm
        "
      >
        <h2 className="text-[11px] sm:text-xs md:text-sm text-white font-montserrat font-bold uppercase tracking-wider whitespace-nowrap">
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
}
