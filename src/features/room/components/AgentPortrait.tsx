interface AgentPortraitProps {
  getAgentData: (property: string) => string;
  getAgentClass: (property: string) => string;
}

export function AgentPortrait({
  getAgentData,
  getAgentClass,
}: AgentPortraitProps) {
  return (
    <section className="relative w-full h-full flex items-center justify-center pointer-events-none select-none overflow-hidden">
      <img
        className="absolute inset-0 m-auto h-[85%] w-auto max-w-[70%] object-contain opacity-30 lg:opacity-50 pointer-events-none"
        alt="agent class"
        src={getAgentData("background")}
      />
      <img
        className="relative z-10 h-full w-auto max-h-full max-w-full object-contain pointer-events-none select-none"
        src={getAgentData("fullPortrait")}
        alt="agent photo"
      />
    </section>
  );
}
