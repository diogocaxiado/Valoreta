import { useMemo } from "react";
import { IWeapon } from "../../../types";

interface WeaponPresetFilterProps {
  weapons: IWeapon[];
  enabledWeapons: IWeapon[];
  onApplyPreset: (categories: string[] | null) => void;
  canInteract?: boolean;
  hasResult?: boolean;
}

interface WeaponPreset {
  id: string;
  label: string;
  categories: string[] | null;
}

const WEAPON_PRESETS: WeaponPreset[] = [
  { id: "all", label: "Todas", categories: null },
  {
    id: "pistol",
    label: "Round Pistol",
    categories: ["EEquippableCategory::Sidearm"],
  },
  {
    id: "eco",
    label: "SMGs / Escopetas",
    categories: ["EEquippableCategory::SMG", "EEquippableCategory::Shotgun"],
  },
  {
    id: "rifles",
    label: "Rifles",
    categories: ["EEquippableCategory::Rifle"],
  },
  {
    id: "snipers",
    label: "Snipers",
    categories: ["EEquippableCategory::Sniper"],
  },
  {
    id: "heavy",
    label: "Pesadas",
    categories: ["EEquippableCategory::Heavy"],
  },
];

export function WeaponPresetFilter({
  weapons,
  enabledWeapons,
  onApplyPreset,
  canInteract = true,
  hasResult = false,
}: WeaponPresetFilterProps) {
  const enabledSet = useMemo(
    () => new Set(enabledWeapons.map((w) => w.uuid)),
    [enabledWeapons]
  );

  function isPresetActive(categories: string[] | null): boolean {
    if (!weapons.length) return false;
    if (categories === null) {
      return enabledWeapons.length === weapons.length;
    }
    const target = weapons.filter((w) => categories.includes(w.category));
    return (
      target.length > 0 &&
      enabledWeapons.length === target.length &&
      target.every((w) => enabledSet.has(w.uuid))
    );
  }

  return (
    <section className="flex justify-center items-center relative z-10 w-full">
      <div className="flex flex-wrap justify-center gap-1 sm:gap-1.5">
        {WEAPON_PRESETS.map((preset) => {
          const active = isPresetActive(preset.categories);

          let btnClass =
            "flex items-center px-2 sm:px-2.5 py-1 rounded-sm border backdrop-blur-sm transition-all duration-200 whitespace-nowrap ";

          if (active) {
            btnClass +=
              "border-valorant-green/80 bg-black/70 text-white opacity-100 shadow-[0_0_8px_rgb(var(--theme-secondary-rgb)/0.2)]";
          } else {
            btnClass +=
              "border-white/20 bg-black/60 text-white/65 opacity-80";
          }

          if (hasResult) {
            btnClass += " cursor-not-allowed opacity-50";
          } else if (canInteract) {
            btnClass +=
              " cursor-pointer hover:scale-105 hover:text-white hover:border-valorant-cyan/60";
          } else {
            btnClass += " cursor-default grayscale opacity-50 select-none";
          }

          return (
            <button
              key={preset.id}
              type="button"
              className={btnClass}
              onClick={() =>
                canInteract && !hasResult && onApplyPreset(preset.categories)
              }
              title={
                !canInteract
                  ? "Apenas o Host pode alterar os filtros"
                  : hasResult
                  ? "Desmarque a arma sorteada para filtrar"
                  : `Filtrar: ${preset.label}`
              }
            >
              <span className="text-[9px] sm:text-[10px] md:text-xs font-montserrat font-bold uppercase tracking-wider">
                {preset.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
