import Image from "../../../assets/image/Valorant-Icon.png";

interface RouletteMessageProps {
  randomAgent: string;
  isMultiplayer?: boolean;
  isHost?: boolean;
}

export function RouletteMessage({ randomAgent, isMultiplayer, isHost }: RouletteMessageProps) {
  if (randomAgent) return null;

  return (
    <section className="relative w-full max-w-xl flex flex-col items-center justify-center gap-2 sm:gap-3 px-4 py-6 sm:py-8 lg:py-10 rounded-sm bg-black/50 backdrop-blur-[2px] overflow-hidden z-10 text-center">
      <img
        className="absolute inset-0 m-auto opacity-30 w-40 sm:w-52 lg:w-64 xl:w-72 pointer-events-none select-none"
        src={Image}
        alt="Valoreta logo"
      />
      <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold z-10 text-valorant-red font-valorant tracking-wider">
        vAloreta
      </h1>
      <p className="text-center text-sm sm:text-base lg:text-lg xl:text-h4 z-10 text-valorant-cyan font-prompt">
        Vamos ver qual agente será o seu!
      </p>
      {isMultiplayer && (
        <p
          className={`text-xs sm:text-sm z-10 font-prompt ${
            isHost ? "text-valorant-cyan/70" : "text-white/50"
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
