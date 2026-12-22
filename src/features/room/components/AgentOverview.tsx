import { Dispatch, SetStateAction } from "react";
import { IAgentAbilities } from "../../../types";
import { Card } from "../../../common/components/ui/card";
import { CardAbilities } from "./CardAbilities";

interface AgentOverviewProps {
  getAgentData: (property: string) => string;
  getAgentClass: (property: string) => string;
  abilities: IAgentAbilities[];
  descriptionAbility: IAgentAbilities | string;
  setDescriptionAbility: Dispatch<SetStateAction<IAgentAbilities | string>>;
  className?: string;
}

export function AgentOverview({
  getAgentData,
  getAgentClass,
  abilities,
  descriptionAbility,
  setDescriptionAbility,
  className,
}: AgentOverviewProps) {
  function handleClickDescriptionAbility(prop: string) {
    const result = abilities.find((abilitie) => abilitie.slot === prop);
    if (result) setDescriptionAbility(result);
  }

  function handleClickInfo() {
    setDescriptionAbility("");
  }

  return (
    <Card
      className={`flex flex-col w-full p-3.5 sm:p-4 lg:p-5 xl:p-6 border border-white/50 bg-black/85 backdrop-blur-sm shadow-none overflow-y-auto ${
        className ?? ""
      }`}
    >
      <strong className="font-montserrat font-bold text-xs lg:text-sm uppercase tracking-widest text-valorant-cyan">
        {getAgentClass("displayName")}
      </strong>
      <h2 className="text-2xl sm:text-3xl lg:text-4xl 2xl:text-5xl font-montserrat font-extrabold uppercase tracking-wide leading-none text-valorant-yellow break-words mt-0.5">
        {getAgentData("displayName")}
      </h2>

      <div className="grid grid-cols-5 gap-1 lg:gap-1.5 my-3 sm:my-4 lg:my-5">
        <CardAbilities
          name="INFO"
          src={getAgentClass("displayIcon")}
          alt="agent info description"
          handle={handleClickInfo}
        />

        {abilities.map(
          (abilitie) =>
            abilitie.slot !== "Passive" && (
              <CardAbilities
                key={abilitie.slot}
                name={abilitie.slot}
                src={abilitie.displayIcon}
                alt={abilitie.displayName}
                handle={handleClickDescriptionAbility}
              />
            )
        )}
      </div>

      <p className="break-words w-full font-prompt text-xs sm:text-sm lg:text-base font-semibold text-valorant-light leading-relaxed">
        {typeof descriptionAbility === "object"
          ? descriptionAbility.description
          : getAgentClass("description")}
      </p>

      <strong className="text-xs lg:text-sm font-montserrat my-2.5 sm:my-3 font-bold uppercase tracking-wide text-white">
        {getAgentClass("displayName")}
      </strong>
      <p className="w-full font-prompt text-xs sm:text-sm lg:text-base text-left text-white leading-relaxed">
        {getAgentClass("description")}
      </p>
    </Card>
  );
}
