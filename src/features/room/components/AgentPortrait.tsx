interface AgentPortraitProps {
  agentId: string;
  isSpinning?: boolean;
  getAgentData: (property: string) => string;
  getAgentClass: (property: string) => string;
}

export function AgentPortrait({
  agentId,
  isSpinning = false,
  getAgentData,
}: AgentPortraitProps) {
  const revealKey = isSpinning ? "spinning" : agentId;

  return (
    <section className="relative w-full h-full flex items-start justify-center pointer-events-none select-none overflow-visible">
      <div
        className={`absolute right-1/2 mr-12 sm:mr-20 lg:mr-24 xl:mr-32 2xl:mr-40 top-2 lg:top-6 h-[70%] lg:h-[72%] w-auto flex items-center justify-end pointer-events-none transition-all duration-200 ${
          isSpinning ? "opacity-20 lg:opacity-35 scale-95" : "opacity-30 lg:opacity-60"
        }`}
      >
        <img
          key={`bg-${revealKey}`}
          className={`h-full w-auto max-w-none object-contain pointer-events-none ${
            isSpinning ? "" : "animate-agent-reveal"
          }`}
          alt="agent class"
          src={getAgentData("background")}
        />
      </div>

      <div
        className={`relative z-10 h-[100%] lg:h-[90%] w-auto max-w-[95%] flex items-start justify-center -translate-y-[10%] lg:-translate-y-[5%] pointer-events-none select-none drop-shadow-[0_12px_40px_rgba(0,0,0,0.55)] transition-transform duration-150 ${isSpinning ? "opacity-85 scale-[0.96]" : ""
          }`}
      >
        <img
          key={`portrait-${revealKey}`}
          className={`h-full w-auto max-w-full object-contain object-top pointer-events-none select-none ${isSpinning ? "" : "animate-agent-reveal"
            }`}
          src={getAgentData("fullPortrait")}
          alt="agent photo"
        />
      </div>
    </section>
  );
}
