import { ArrowRightIcon, BoltIcon, UserGroupIcon } from "@heroicons/react/24/solid";

interface LobbyButtonProps {
  onClick: () => void;
  title: string;
  description: string;
  icon?: "solo" | "group";
  accent?: "red" | "cyan";
  badge?: string;
}

export function LobbyButton({
  onClick,
  title,
  description,
  icon = "solo",
  accent = "cyan",
  badge,
}: LobbyButtonProps) {
  const IconComponent = icon === "solo" ? BoltIcon : UserGroupIcon;
  const isRed = accent === "red";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        group relative flex items-center gap-3.5 sm:gap-4 p-3.5 sm:p-4
        rounded-sm border border-l-4
        bg-black/60 backdrop-blur-sm
        transition-all duration-200 ease-out
        hover:-translate-y-0.5 hover:bg-black/80
        active:scale-[0.99]
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-valorant-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-black
        cursor-pointer select-none w-full text-left
        ${
          isRed
            ? "border-white/15 border-l-valorant-red hover:border-valorant-red/70 hover:shadow-[0_0_24px_rgba(255,70,84,0.22)]"
            : "border-white/15 border-l-cyan-400 hover:border-cyan-400/70 hover:shadow-[0_0_24px_rgba(0,255,255,0.22)]"
        }
      `}
    >
      <div
        className={`
          flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-sm border shrink-0 transition-colors duration-200
          ${
            isRed
              ? "bg-valorant-red/15 border-valorant-red/40 text-valorant-red group-hover:bg-valorant-red/25"
              : "bg-cyan-500/15 border-cyan-400/40 text-cyan-300 group-hover:bg-cyan-500/25"
          }
        `}
      >
        <IconComponent className="w-5 h-5 sm:w-6 sm:h-6" />
      </div>

      <div className="flex flex-col gap-0.5 flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="text-sm sm:text-base text-white font-montserrat font-bold uppercase tracking-wider truncate">
            {title}
          </h3>
          {badge && (
            <span
              className={`
                px-1.5 py-0.5 rounded-sm text-[9px] sm:text-[10px] font-montserrat font-bold uppercase tracking-wider shrink-0 border
                ${
                  isRed
                    ? "bg-valorant-red/15 text-valorant-red border-valorant-red/40"
                    : "bg-cyan-500/15 text-cyan-300 border-cyan-400/40"
                }
              `}
            >
              {badge}
            </span>
          )}
        </div>
        <p className="text-xs sm:text-sm text-white/65 font-prompt leading-snug">
          {description}
        </p>
      </div>

      <ArrowRightIcon
        className={`
          w-4 h-4 sm:w-5 sm:h-5 shrink-0 transition-all duration-200 group-hover:translate-x-1
          ${
            isRed
              ? "text-white/40 group-hover:text-valorant-red"
              : "text-white/40 group-hover:text-cyan-300"
          }
        `}
      />
    </button>
  );
}
