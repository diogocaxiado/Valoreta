import { useEffect, useRef, useState } from "react";
import { CheckIcon, SwatchIcon } from "@heroicons/react/24/solid";
import { useTheme } from "../../../theme/ThemeProvider";

interface ThemeSwitcherProps {
  className?: string;
}

export function ThemeSwitcher({ className }: ThemeSwitcherProps) {
  const { theme, themes, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={`relative z-40 ${className ?? ""}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        title="Selecionar tema do site"
        className="
          h-9 sm:h-10 px-3 sm:px-3.5
          flex items-center gap-2
          rounded-sm border border-white/20 hover:border-valorant-cyan/70
          bg-black/75 hover:bg-black/90 backdrop-blur-sm
          text-xs font-montserrat font-bold uppercase tracking-wider text-white
          transition-all duration-150 cursor-pointer
        "
      >
        <SwatchIcon className="w-4 h-4 text-valorant-cyan shrink-0" />
        <span className="hidden sm:inline whitespace-nowrap">{theme.name}</span>
        <span className="flex items-center gap-1">
          {theme.swatches.map((color, idx) => (
            <span
              key={idx}
              className="w-2 h-2 rounded-full border border-white/30"
              style={{ backgroundColor: color }}
            />
          ))}
        </span>
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Lista de temas"
          className="
            absolute right-0 mt-2 w-72 sm:w-80
            rounded-sm border border-white/20 bg-black/95 backdrop-blur-md
            shadow-[0_18px_50px_rgba(0,0,0,0.85)] overflow-hidden z-50
          "
        >
          <div className="px-3.5 py-2.5 border-b border-white/10 flex items-center justify-between">
            <span className="text-[11px] font-montserrat font-bold uppercase tracking-widest text-valorant-cyan">
              Temas do site
            </span>
            <span className="text-[10px] font-prompt text-white/50">
              {themes.length} disponíveis
            </span>
          </div>

          <div className="p-1.5 flex flex-col gap-1">
            {themes.map((item) => {
              const isSelected = item.id === theme.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    setTheme(item.id);
                    setOpen(false);
                  }}
                  className={`
                    w-full flex items-start justify-between gap-2.5 p-2.5 rounded-sm text-left
                    border transition-all cursor-pointer
                    ${
                      isSelected
                        ? "border-valorant-cyan/70 bg-valorant-cyan/10"
                        : "border-transparent hover:border-white/15 hover:bg-white/5"
                    }
                  `}
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-montserrat font-bold uppercase tracking-wider text-white">
                        {item.name}
                      </span>
                      {item.badge && (
                        <span className="px-1.5 py-0.5 rounded-sm text-[9px] font-montserrat font-bold uppercase tracking-wider bg-valorant-red/20 text-valorant-red border border-valorant-red/40">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-white/60 font-prompt leading-snug">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                    <div className="flex items-center gap-1">
                      {item.swatches.map((color, idx) => (
                        <span
                          key={idx}
                          className="w-2.5 h-2.5 rounded-full border border-white/25"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                    {isSelected && (
                      <CheckIcon className="w-4 h-4 text-valorant-cyan ml-0.5" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
