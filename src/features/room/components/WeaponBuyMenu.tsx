import { useMemo } from "react";
import { XMarkIcon } from "@heroicons/react/24/solid";
import { IWeapon } from "../../../types";

interface WeaponBuyMenuProps {
  weapons: IWeapon[];
  enabledWeapons: IWeapon[];
  randomWeapon: string;
  onToggleWeapon: (weapon: IWeapon) => void;
  onToggleCategory: (category: string) => void;
  onClearWeapon: () => void;
  canInteract?: boolean;
  isSpinning?: boolean;
}

interface CategoryColumn {
  columnTitle: string;
  categories: Array<{
    key: string;
    label: string;
  }>;
}

const BUY_MENU_COLUMNS: CategoryColumn[] = [
  {
    columnTitle: "Sidearm",
    categories: [{ key: "EEquippableCategory::Sidearm", label: "Armas Leves" }],
  },
  {
    columnTitle: "SMGs & Shotguns",
    categories: [
      { key: "EEquippableCategory::SMG", label: "Submetralhadoras" },
      { key: "EEquippableCategory::Shotgun", label: "Escopetas" },
    ],
  },
  {
    columnTitle: "Rifles",
    categories: [{ key: "EEquippableCategory::Rifle", label: "Fuzis" }],
  },
  {
    columnTitle: "Sniper & Heavy",
    categories: [
      { key: "EEquippableCategory::Sniper", label: "Fuzis de Precisão" },
      { key: "EEquippableCategory::Heavy", label: "Armas Pesadas" },
    ],
  },
];

export function WeaponBuyMenu({
  weapons,
  enabledWeapons,
  randomWeapon,
  onToggleWeapon,
  onToggleCategory,
  onClearWeapon,
  canInteract = true,
  isSpinning = false,
}: WeaponBuyMenuProps) {
  const enabledSet = useMemo(
    () => new Set(enabledWeapons.map((w) => w.uuid)),
    [enabledWeapons]
  );

  const weaponsByCategory = useMemo(() => {
    const map = new Map<string, IWeapon[]>();
    weapons.forEach((weapon) => {
      const list = map.get(weapon.category) ?? [];
      list.push(weapon);
      map.set(weapon.category, list);
    });
    return map;
  }, [weapons]);

  function handleWeaponClick(weapon: IWeapon) {
    if (!canInteract || isSpinning) return;
    if (randomWeapon === weapon.uuid) {
      onClearWeapon();
      return;
    }
    if (randomWeapon) return;
    onToggleWeapon(weapon);
  }

  return (
    <section className="relative z-10 w-full max-w-5xl mx-auto">
      <div
        className={`relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 xl:gap-3 p-2.5 sm:p-3 rounded-sm border border-white/25 bg-black/80 backdrop-blur-md ${
          !canInteract ? "grayscale-[25%]" : ""
        }`}
      >
        {!canInteract && (
          <span className="absolute top-1.5 right-1.5 z-20 text-[9px] sm:text-[10px] font-montserrat font-bold uppercase tracking-wider text-white/55 bg-black/75 px-2 py-0.5 rounded-sm border border-white/10 pointer-events-none">
            👤 Visualização
          </span>
        )}

        {BUY_MENU_COLUMNS.map((column) => (
          <div key={column.columnTitle} className="flex flex-col gap-2.5">
            {column.categories.map(({ key, label }) => {
              const items = weaponsByCategory.get(key) ?? [];
              if (!items.length) return null;

              const activeCount = items.filter((w) =>
                enabledSet.has(w.uuid)
              ).length;
              const allEnabled = activeCount === items.length;
              const noneEnabled = activeCount === 0;
              const categoryLocked = Boolean(randomWeapon) || !canInteract;

              return (
                <div key={key} className="flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      !categoryLocked && onToggleCategory(key)
                    }
                    disabled={categoryLocked}
                    title={
                      !canInteract
                        ? "Apenas o Host pode gerenciar as armas"
                        : randomWeapon
                        ? "Desmarque a arma sorteada para filtrar"
                        : allEnabled
                        ? `Desabilitar todas de ${label}`
                        : `Habilitar todas de ${label}`
                    }
                    className={`
                      flex items-center justify-between px-2.5 py-1 rounded-sm border-t-2 text-left transition-all
                      ${
                        allEnabled
                          ? "border-t-valorant-green bg-white/10 text-white"
                          : noneEnabled
                          ? "border-t-white/25 bg-white/[0.03] text-white/45"
                          : "border-t-yellow-500 bg-white/5 text-white/85"
                      }
                      ${
                        categoryLocked
                          ? "cursor-not-allowed opacity-65"
                          : "cursor-pointer hover:bg-white/15"
                      }
                    `}
                  >
                    <span className="text-[10px] sm:text-[11px] font-montserrat font-bold uppercase tracking-wider truncate">
                      {label}
                    </span>
                    <span className="text-[10px] font-prompt text-white/60 shrink-0 ml-1">
                      {activeCount}/{items.length}
                    </span>
                  </button>

                  <div className="grid grid-cols-2 sm:grid-cols-1 gap-1.5">
                    {items.map((weapon) => {
                      const enabled = enabledSet.has(weapon.uuid);
                      const isWinner = randomWeapon === weapon.uuid;
                      const isLockedWinner = isWinner && !isSpinning;
                      const cost = weapon.shopData?.cost ?? 0;

                      let cardClass =
                        "relative flex flex-col justify-between p-2 rounded-sm border transition-all select-none min-h-[68px] sm:min-h-[72px] ";

                      if (isLockedWinner) {
                        cardClass +=
                          "z-20 border-2 border-valorant-green bg-valorant-green/15 animate-card-winner cursor-pointer";
                      } else if (isWinner) {
                        cardClass +=
                          "border-2 border-valorant-green bg-valorant-green/10 shadow-[0_0_12px_rgb(var(--theme-secondary-rgb)/0.35)]";
                      } else if (randomWeapon) {
                        cardClass +=
                          "border-white/10 bg-black/40 opacity-45";
                      } else if (!enabled) {
                        cardClass +=
                          "border-white/15 bg-black/50 opacity-45 " +
                          (canInteract ? "cursor-pointer hover:opacity-75" : "cursor-default");
                      } else {
                        cardClass +=
                          "border-white/20 bg-white/[0.06] " +
                          (canInteract
                            ? "cursor-pointer hover:border-valorant-cyan/70 hover:bg-white/[0.11]"
                            : "cursor-default opacity-75");
                      }

                      return (
                        <button
                          key={weapon.uuid}
                          type="button"
                          onClick={() => handleWeaponClick(weapon)}
                          title={
                            !canInteract
                              ? "Apenas o Host pode gerenciar as armas"
                              : isLockedWinner
                              ? "Clique para desmarcar e liberar os filtros"
                              : undefined
                          }
                          className={`${cardClass} text-left`}
                        >
                          {!enabled && !isWinner && (
                            <XMarkIcon className="absolute top-1 right-1 w-3.5 h-3.5 text-valorant-red" />
                          )}

                          <div className="h-8 sm:h-9 w-full flex items-center justify-center px-1">
                            <img
                              src={weapon.displayIcon}
                              alt={weapon.displayName}
                              className="max-h-full max-w-full object-contain brightness-110"
                            />
                          </div>

                          <div className="flex items-center justify-between gap-1 mt-1">
                            <span className="text-[10px] sm:text-[11px] font-montserrat font-bold uppercase tracking-wider text-white truncate">
                              {weapon.displayName}
                            </span>
                            <span className="text-[10px] font-prompt text-white/65 shrink-0">
                              {isWinner
                                ? "Sorteada"
                                : cost === 0
                                ? "Grátis"
                                : `¤ ${cost.toLocaleString("pt-BR")}`}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}
