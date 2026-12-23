import { LightBulbIcon, XMarkIcon } from "@heroicons/react/24/solid";

interface RouletteTipProps {
  visible: boolean;
  onDismiss?: () => void;
  className?: string;
  itemLabel?: string;
}

export function RouletteTip({
  visible,
  onDismiss,
  className,
  itemLabel = "agente sorteado",
}: RouletteTipProps) {
  if (!visible) return null;

  return (
    <div
      role="status"
      className={`flex items-center justify-between gap-2 w-full max-w-2xl lg:max-w-3xl xl:max-w-4xl 2xl:max-w-5xl px-3 py-1.5 rounded-sm bg-black/75 border border-valorant-cyan/35 backdrop-blur-sm text-[11px] sm:text-xs font-prompt text-white/80 ${
        className ?? ""
      }`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <LightBulbIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-valorant-cyan shrink-0" />
        <p className="leading-snug">
          <strong className="text-valorant-cyan font-montserrat font-bold uppercase tracking-wider mr-1.5">
            Dica:
          </strong>
          Clique em <strong className="text-white font-semibold">Rodar</strong>{" "}
          para sortear novamente ou no{" "}
          <strong className="text-valorant-green font-semibold">
            ícone ({itemLabel})
          </strong>{" "}
          para desmarcar e liberar os filtros.
        </p>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Fechar dica"
          title="Fechar dica"
          className="text-white/50 hover:text-white transition-colors p-0.5 rounded-sm shrink-0 cursor-pointer"
        >
          <XMarkIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>
      )}
    </div>
  );
}
