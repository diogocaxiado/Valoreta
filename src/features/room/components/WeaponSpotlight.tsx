import { IWeapon } from "../../../types";

interface WeaponSpotlightProps {
  weapon?: IWeapon;
  isSpinning: boolean;
  enabledCount: number;
  totalCount: number;
  isMultiplayer?: boolean;
  isHost?: boolean;
}

export function WeaponSpotlight({
  weapon,
  isSpinning,
  enabledCount,
  totalCount,
  isMultiplayer,
  isHost,
}: WeaponSpotlightProps) {
  if (!weapon) {
    return (
      <div className="w-full max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 px-4 py-3 rounded-sm bg-black/65 border border-white/15 backdrop-blur-sm">
        <div className="flex flex-col text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-2">
            <h1 className="text-lg sm:text-xl font-valorant text-valorant-red tracking-wider">
              Roleta de Armas
            </h1>
            <span className="px-1.5 py-0.5 rounded-sm text-[9px] sm:text-[10px] leading-none font-montserrat font-extrabold uppercase tracking-wider bg-valorant-cyan/20 text-valorant-cyan border border-valorant-cyan/50">
              NOVO
            </span>
          </div>
          <p className="text-xs sm:text-sm text-valorant-cyan font-prompt">
            {isMultiplayer && !isHost
              ? "Aguardando o Host iniciar a roleta de armas..."
              : "Desmarque armas ou categorias no arsenal e clique em Rodar!"}
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-sm bg-white/5 border border-white/15 text-[11px] sm:text-xs font-montserrat font-bold uppercase tracking-wider text-white/80 shrink-0">
          {enabledCount}/{totalCount} ativas
        </span>
      </div>
    );
  }

  const cost = weapon.shopData?.cost ?? 0;
  const categoryText = weapon.shopData?.categoryText ?? "Armamento";
  const headDamage = weapon.weaponStats?.damageRanges?.[0]?.headDamage;
  const fireRate = weapon.weaponStats?.fireRate;
  const magazineSize = weapon.weaponStats?.magazineSize;

  return (
    <section
      key={isSpinning ? "spinning" : weapon.uuid}
      className={`
        w-full max-w-5xl mx-auto rounded-sm border bg-black/80 backdrop-blur-md p-3 sm:p-4
        transition-all
        ${isSpinning
          ? "border-valorant-cyan/50 opacity-90"
          : "border-valorant-green/70 shadow-[0_0_24px_rgb(var(--theme-secondary-rgb)/0.22)] animate-agent-reveal"
        }
      `}
    >
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-4 min-w-0 w-full md:w-auto">
          <div className="w-full sm:w-56 lg:w-64 h-20 sm:h-24 flex items-center justify-center rounded-sm bg-white/[0.04] border border-white/10 p-3 shrink-0">
            <img
              src={weapon.displayIcon}
              alt={weapon.displayName}
              className="max-h-full max-w-full object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.7)]"
            />
          </div>

          <div className="flex flex-col items-center sm:items-start text-center sm:text-left min-w-0">
            <span className="text-[10px] sm:text-xs font-montserrat font-bold uppercase tracking-widest text-valorant-cyan">
              {categoryText}
            </span>
            <h2 className="text-2xl sm:text-3xl font-montserrat font-extrabold uppercase tracking-wide text-valorant-yellow leading-tight">
              {weapon.displayName}
            </h2>
            <span className="text-xs sm:text-sm font-montserrat font-bold uppercase tracking-wider text-valorant-green mt-0.5">
              {cost === 0 ? "Grátis" : `¤ ${cost.toLocaleString("pt-BR")}`}
            </span>
          </div>
        </div>

        {(fireRate || magazineSize || headDamage) && (
          <div className="grid grid-cols-3 gap-2 w-full md:w-auto shrink-0">
            {fireRate !== undefined && (
              <div className="flex flex-col items-center px-3 py-1.5 rounded-sm bg-white/[0.04] border border-white/10">
                <span className="text-[9px] sm:text-[10px] font-montserrat uppercase tracking-wider text-white/50">
                  Cadência
                </span>
                <strong className="text-xs sm:text-sm font-montserrat font-bold text-white">
                  {fireRate.toFixed(1)}/s
                </strong>
              </div>
            )}
            {magazineSize !== undefined && (
              <div className="flex flex-col items-center px-3 py-1.5 rounded-sm bg-white/[0.04] border border-white/10">
                <span className="text-[9px] sm:text-[10px] font-montserrat uppercase tracking-wider text-white/50">
                  Pente
                </span>
                <strong className="text-xs sm:text-sm font-montserrat font-bold text-white">
                  {magazineSize}
                </strong>
              </div>
            )}
            {headDamage !== undefined && (
              <div className="flex flex-col items-center px-3 py-1.5 rounded-sm bg-white/[0.04] border border-white/10">
                <span className="text-[9px] sm:text-[10px] font-montserrat uppercase tracking-wider text-white/50">
                  Cabeça
                </span>
                <strong className="text-xs sm:text-sm font-montserrat font-bold text-valorant-red">
                  {Math.round(headDamage)}
                </strong>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
