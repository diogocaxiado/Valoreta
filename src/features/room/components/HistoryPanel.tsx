import { useEffect, useRef, useState, useMemo } from "react";
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/24/solid";
import type { RoomHistoryEntry } from "../../../services/roomService";

const CASCADE_DURATION = "0.3s";

interface HistoryPanelProps {
  entries: RoomHistoryEntry[];
  visible: boolean;
  onToggleVisible?: () => void;
  className?: string;
  showAll?: boolean;
  title?: string;
  iconClassName?: string;
}

function formatTime(rolledAt: number) {
  const date = new Date(rolledAt);
  return date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

function HistoryRow({
  entry,
  iconClassName,
}: {
  entry: RoomHistoryEntry;
  iconClassName?: string;
}) {
  return (
    <div className="flex items-center gap-2 px-2 py-1.5 rounded-sm text-sm bg-white/5 border border-white/10 shrink-0">
      <img
        src={entry.agentIcon}
        alt={entry.agentName}
        className={`${iconClassName ?? "w-7 h-7 sm:w-8 sm:h-8"} object-contain shrink-0`}
      />
      <div className="flex flex-col min-w-0">
        <span className="font-prompt text-xs sm:text-sm text-white/90 truncate">
          {entry.agentName}
        </span>
        <span className="text-[9px] sm:text-[10px] font-prompt text-white/40">
          {formatTime(entry.rolledAt)}
        </span>
      </div>
    </div>
  );
}

function useMaxHistoryItems(): number {
  const [maxItems, setMaxItems] = useState<number>(() => {
    if (typeof window === "undefined") return 4;
    const h = window.innerHeight;
    const w = window.innerWidth;
    if (h < 760 || w < 640) return 2;
    if (h < 880) return 3;
    if (h < 1000) return 4;
    if (h < 1120) return 5;
    return 6;
  });

  useEffect(() => {
    function calculateLimit() {
      const h = window.innerHeight;
      const w = window.innerWidth;
      if (h < 760 || w < 640) setMaxItems(2);
      else if (h < 880) setMaxItems(3);
      else if (h < 1000) setMaxItems(4);
      else if (h < 1120) setMaxItems(5);
      else setMaxItems(6);
    }

    calculateLimit();
    window.addEventListener("resize", calculateLimit);
    return () => window.removeEventListener("resize", calculateLimit);
  }, []);

  return maxItems;
}

export function HistoryPanel({
  entries,
  visible,
  onToggleVisible,
  className,
  showAll = false,
  title = "Histórico",
  iconClassName,
}: HistoryPanelProps) {
  const prevRef = useRef<RoomHistoryEntry[]>(entries);
  const [epoch, setEpoch] = useState(0);
  const maxItems = useMaxHistoryItems();

  const displayedEntries = useMemo(
    () => (showAll ? entries : entries.slice(0, maxItems)),
    [entries, maxItems, showAll]
  );

  useEffect(() => {
    const prev = prevRef.current;
    prevRef.current = entries;

    if (!visible) return;

    const prevIds = new Set(prev.map((e) => e.historyId));

    const inserted = entries.find((e) => !prevIds.has(e.historyId));
    if (inserted && prev.length > 0) {
      setEpoch((e) => e + 1);
    }
  }, [entries, visible]);

  if (!visible && !showAll) {
    return (
      <button
        type="button"
        onClick={onToggleVisible}
        className={`
          flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-sm
          bg-black/80 border border-white/20
          text-[10px] sm:text-xs font-montserrat font-bold uppercase tracking-wider
          text-white/60 hover:text-white hover:border-white/40
          transition-colors cursor-pointer w-fit
          ${className ?? ""}
        `}
        title={`Mostrar ${title.toLowerCase()}`}
      >
        <EyeIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        {title}
      </button>
    );
  }

  const cascading = epoch > 0;

  return (
    <div
      className={`flex flex-col w-full bg-black/85 border border-white/20 rounded-sm p-3 xl:p-4 backdrop-blur-sm shadow-lg overflow-hidden ${
        className ?? ""
      }`}
    >
      <div className="text-xs sm:text-small font-prompt text-muted-foreground uppercase tracking-wider mb-2 sm:mb-2.5">
        {title}
      </div>

      <div
        className={`flex flex-col gap-1.5 ${
          showAll ? "overflow-y-auto max-h-[55dvh] pr-1" : "overflow-hidden"
        }`}
      >
        {displayedEntries.length === 0 && (
          <p className="text-caption text-muted-foreground font-prompt text-center py-2 sm:py-3">
            Nenhum sorteio realizado
          </p>
        )}

        {displayedEntries.map((entry) =>
          cascading ? (
            <div
              key={`${epoch}-${entry.historyId}`}
              style={{ animation: `history-cascade-in ${CASCADE_DURATION} ease` }}
            >
              <HistoryRow entry={entry} iconClassName={iconClassName} />
            </div>
          ) : (
            <div key={entry.historyId}>
              <HistoryRow entry={entry} iconClassName={iconClassName} />
            </div>
          )
        )}
      </div>

      {onToggleVisible && !showAll && (
        <button
          type="button"
          onClick={onToggleVisible}
          className="
            mt-2.5 flex items-center justify-center gap-1.5 sm:gap-2
            text-[9px] sm:text-[10px] font-montserrat font-bold uppercase tracking-wider
            text-cyan-400/70 hover:text-cyan-300
            transition-colors cursor-pointer bg-transparent border-0
          "
        >
          <EyeSlashIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          Ocultar histórico
        </button>
      )}
    </div>
  );
}
