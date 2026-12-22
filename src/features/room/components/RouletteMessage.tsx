import Image from "../../../assets/image/Valorant-Icon.png";

interface RouletteMessageProps {
  randomAgent: string;
  isMultiplayer?: boolean;
  isHost?: boolean;
}

export function RouletteMessage({ randomAgent, isMultiplayer, isHost }: RouletteMessageProps) {
  if (randomAgent) return null;

  return (
    <section className="relative w-full max-w-md mx-auto flex flex-col items-center justify-center gap-1.5 sm:gap-2 px-4 py-5 sm:py-6 lg:py-7 rounded-sm bg-black/50 backdrop-blur-[2px] overflow-hidden z-10 text-center">
      <img
        className="absolute inset-0 m-auto opacity-30 w-32 sm:w-40 lg:w-48 pointer-events-none select-none"
        src={Image}
        alt="Valoreta logo"
      />
      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold z-10 text-valorant-red font-valorant tracking-wider">
        vAloreta
      </h1>
      <p className="text-center text-xs sm:text-sm lg:text-base z-10 text-valorant-cyan font-prompt">
        Vamos ver qual agente será o seu!
      </p>
      {isMultiplayer && (
        <p
          className={`text-xs sm:text-sm z-10 font-prompt ${isHost ? "text-valorant-cyan/70" : "text-white/50"
            }`}
        >
          {isHost
            ? "👑 Você é o Host — clique em Rodar para iniciar"
            : "Aguardando o Host iniciar a roleta..."}
        </p>
      )}
    </section>
  );
}
