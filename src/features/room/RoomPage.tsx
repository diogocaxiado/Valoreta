import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { useRoulette } from "./hooks/useRoulette";
import { useRoom } from "../../hooks/useRoom";
import { useRoomPresence } from "../../hooks/useRoomPresence";
import { useRoomHistory } from "../../hooks/useRoomHistory";
import { getPlayerId } from "../../services/playerSession";

import { Background } from "../../common/components/Background/Background";
import { Topbar } from "../../common/components/Topbar/Topbar";
import { Button } from "../../common/components/Button/Button";
import { Button as ShadcnButton } from "../../common/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "../../common/components/ui/dialog";
import { AgentPortrait } from "./components/AgentPortrait";
import { AgentOverview } from "./components/AgentOverview";
import { RouletteMessage } from "./components/RouletteMessage";
import { CardAgents } from "./components/CardAgents";
import { RoleFilter } from "./components/RoleFilter";
import { PlayerList } from "./components/PlayerList";
import { HistoryPanel } from "./components/HistoryPanel";
import { RoomAccessGate } from "./components/RoomAccessGate";
import { ShareRoomModal } from "../lobby/components/ShareRoomModal";
import { leaveRoom, transferHost } from "../../services/roomService";
import { ArrowLeftIcon, XMarkIcon, EyeIcon, EyeSlashIcon, LinkIcon, CheckIcon, UsersIcon, ClockIcon } from "@heroicons/react/24/solid";
import { buildRoomShareUrl, copyToClipboard } from "../../lib/clipboard";
import BgScreen from "../../assets/video/Valorant-2.mp4";

interface RoomPageProps {
  mode: "solo" | "multiplayer";
}

export function RoomPage({ mode }: RoomPageProps) {
  const { roomId } = useParams<{ roomId: string }>();
  const playerId = getPlayerId();
  const isMultiplayer = mode === "multiplayer" && !!roomId;

  if (isMultiplayer) {
    return (
      <RoomAccessGate roomId={roomId!} playerId={playerId}>
        <RoomLayout roomId={roomId!} playerId={playerId} mode="multiplayer" />
      </RoomAccessGate>
    );
  }

  return <RoomLayout mode="solo" />;
}

interface RoomLayoutProps {
  mode: "solo" | "multiplayer";
  roomId?: string;
  playerId?: string;
}

function RoomLayout({ mode, roomId, playerId }: RoomLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const isMultiplayer = mode === "multiplayer" && !!roomId;
  const [shareModalOpen, setShareModalOpen] = useState(
    Boolean(location.state?.isNewRoom)
  );

  const { roomState, isConnected: isGameConnected, syncToRoom } = useRoom(
    isMultiplayer ? roomId : undefined,
    isMultiplayer ? playerId : undefined
  );

  const { players, playerCount, isConnected: isPresenceConnected, currentPlayer } =
    useRoomPresence(isMultiplayer ? roomId : undefined, isMultiplayer ? playerId : undefined);

  const { history } = useRoomHistory(isMultiplayer ? roomId : undefined);

  const [historyVisible, setHistoryVisible] = useState(true);

  const isHost = currentPlayer?.isHost ?? false;
  const notifiedRef = useRef(false);
  const prevHostIdRef = useRef<string | null>(null);
  const [transferTarget, setTransferTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [codeVisible, setCodeVisible] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [mobilePlayersOpen, setMobilePlayersOpen] = useState(false);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);

  const handleCopyRoomUrl = useCallback(async () => {
    if (!roomId) return;
    const shareUrl = buildRoomShareUrl(roomId);
    const ok = await copyToClipboard(shareUrl);
    if (ok) {
      setCopiedUrl(true);
      toast.success("Link da sala copiado!", {
        description: "Envie a URL para seus amigos entrarem na sala.",
        duration: 4000,
      });
      setTimeout(() => setCopiedUrl(false), 2500);
    } else {
      toast.error("Não foi possível copiar o link.");
    }
  }, [roomId]);

  useEffect(() => {
    if (isMultiplayer && currentPlayer && !isHost && !notifiedRef.current) {
      notifiedRef.current = true;
      toast.info("Você entrou como Participante", {
        description: "Somente o Host pode iniciar a roleta e gerenciar os personagens do sorteio.",
        duration: 6000,
      });
    }
  }, [isMultiplayer, currentPlayer, isHost]);

  useEffect(() => {
    if (!isMultiplayer || !players.length || !currentPlayer) return;

    const currentHost = players.find((p) => p.isHost);
    const currentHostId = currentHost?.id ?? null;

    if (prevHostIdRef.current !== null && currentHostId !== prevHostIdRef.current) {
      const newHost = players.find((p) => p.id === currentHostId);
      const newHostName = newHost?.name ?? "Um jogador";

      if (currentHostId === playerId) {
        toast.success("Você agora é o Host da sala", {
          description:
            "Agora você pode iniciar a roleta, gerenciar os agentes participantes, alterar as configurações da sala e transferir o Host para outro jogador.",
          duration: 8000,
        });
      } else if (prevHostIdRef.current === playerId) {
        toast.success(`Host transferido para ${newHostName}`, {
          description: "Agora você participa da sala como um jogador comum.",
          duration: 8000,
        });
      } else {
        toast.info(`${newHostName} agora é o novo Host da sala.`, {
          duration: 6000,
        });
      }
    }

    if (currentHostId !== null) {
      prevHostIdRef.current = currentHostId;
    }
  }, [isMultiplayer, players, currentPlayer, playerId]);

  const handleTransferHost = useCallback((newHostId: string) => {
    if (!roomId || !playerId) return;
    const targetPlayer = players.find((p) => p.id === newHostId);
    const targetName = targetPlayer?.name || "jogador";
    setTransferTarget({ id: newHostId, name: targetName });
  }, [roomId, playerId, players]);

  const handleConfirmTransfer = useCallback(async () => {
    if (!roomId || !playerId || !transferTarget) return;
    try {
      await transferHost(roomId, playerId, transferTarget.id);
      setTransferTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao transferir host");
      setTransferTarget(null);
    }
  }, [roomId, playerId, transferTarget]);

  const { state, actions } = useRoulette({
    mode,
    roomId: isMultiplayer ? roomId : undefined,
    roomState,
    syncToRoom: isMultiplayer ? syncToRoom : undefined,
    playerId: isMultiplayer ? playerId : undefined,
    isHost: isMultiplayer ? isHost : undefined,
  });

  const {
    agents,
    enabledAgents,
    randomAgent,
    abilities,
    descriptionAbility,
    isSpinning,
    isLoading,
    error,
    canAct,
  } = state;

  const {
    handleClickButton,
    handleEnabledAgent,
    handleRoleToggle,
    handleClickAgent,
    getAgentData,
    getAgentClass,
    setDescriptionAbility,
  } = actions;

  if (isLoading) {
    return (
      <main className="flex flex-col justify-center items-center w-full min-h-[100dvh] bg-black px-4 text-center">
        <div className="animate-pulse text-valorant-cyan font-montserrat font-bold text-xl sm:text-2xl md:text-h2 uppercase tracking-widest">
          Carregando...
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex flex-col justify-center items-center w-full min-h-[100dvh] bg-black px-4 text-center gap-4">
        <h1 className="text-xl sm:text-2xl md:text-h2 text-valorant-red font-montserrat font-bold uppercase tracking-widest">
          Erro ao carregar dados
        </h1>
        <p className="text-white font-prompt text-sm sm:text-base md:text-lg">{error.message}</p>
        <ShadcnButton
          variant="outline"
          size="lg"
          onClick={() => navigate("/")}
        >
          Voltar ao início
        </ShadcnButton>
      </main>
    );
  }

  const rouletteButton = (
    <Button
      title="Rodar"
      variant="primary"
      onClick={handleClickButton}
      disabled={enabledAgents.length === 0 || (isMultiplayer && !canAct)}
      loading={isSpinning}
      restricted={isMultiplayer && !canAct}
      tooltip={isMultiplayer && !canAct ? "Apenas o host da sala pode executar esta ação." : undefined}
    />
  );

  return (
    <main className="relative w-full min-h-[100dvh] lg:h-[100dvh] overflow-x-hidden overflow-y-auto lg:overflow-hidden flex flex-col">
      <Background type="video" src={BgScreen} />

      {/* Top Header Bar */}
      <header className="relative z-30 w-full flex flex-wrap items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center gap-2 px-2 sm:px-4 pt-2 sm:pt-3 pb-1 shrink-0">
        <div className="flex justify-start">
          <ShadcnButton
            variant="outline"
            size="default"
            onClick={() => {
              if (isMultiplayer && roomId) {
                leaveRoom(roomId, playerId!)
              }
              navigate("/")
            }}
            className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm h-auto"
          >
            <ArrowLeftIcon className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>Voltar</span>
          </ShadcnButton>
        </div>

        <div className="flex items-center justify-center">
          {isMultiplayer ? (
            <div className="relative w-fit mx-auto">
              <div
                className="
                  flex items-center gap-1.5 sm:gap-3
                  px-2.5 sm:px-5 py-1 sm:py-1.5
                  border border-cyan-400 border-t-0
                  bg-gradient-to-b from-cyan-800/30 to-transparent
                  shadow-[0_0_15px_rgba(0,255,255,0.7)]
                  backdrop-blur-sm
                "
              >
                <span className="text-[11px] sm:text-sm md:text-base lg:text-h4 text-white font-montserrat font-bold uppercase whitespace-nowrap">
                  Sala:
                </span>
                <span className="text-[11px] sm:text-sm md:text-base lg:text-h4 text-valorant-cyan font-montserrat font-bold uppercase tracking-widest relative inline-block">
                  <span className="invisible">{roomId}</span>
                  <span className={`absolute inset-0 flex items-center ${codeVisible ? "text-[11px] sm:text-base lg:text-xl" : "text-sm sm:text-xl lg:text-3xl"}`}>
                    {codeVisible ? roomId : "•".repeat(roomId!.length)}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setCodeVisible((v) => !v)}
                  className="text-white/50 hover:text-white transition-colors p-0.5 sm:p-1 rounded-sm cursor-pointer"
                  title={codeVisible ? "Ocultar código da sala" : "Mostrar código da sala"}
                >
                  {codeVisible ? (
                    <EyeIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                  ) : (
                    <EyeSlashIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleCopyRoomUrl}
                  className={`
                    flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-sm text-[10px] sm:text-xs font-montserrat font-bold uppercase tracking-wider
                    transition-all duration-150 cursor-pointer ml-0.5 sm:ml-1
                    ${
                      copiedUrl
                        ? "bg-valorant-green/20 text-valorant-green border border-valorant-green/50 shadow-[0_0_10px_rgba(30,255,60,0.3)]"
                        : "bg-cyan-950/60 hover:bg-cyan-900/60 text-cyan-300 hover:text-white border border-cyan-400/40 hover:border-cyan-400 shadow-[0_0_8px_rgba(0,255,255,0.2)]"
                    }
                  `}
                  title="Copiar link da sala para enviar aos amigos"
                >
                  {copiedUrl ? (
                    <>
                      <CheckIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-valorant-green" />
                      <span className="hidden sm:inline">Copiado!</span>
                    </>
                  ) : (
                    <>
                      <LinkIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      <span className="hidden sm:inline">Copiar link</span>
                      <span className="sm:hidden">Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <Topbar title="Solo" />
          )}
        </div>

        {/* Mobile/Tablet Quick Panel Toggles */}
        <div className="hidden sm:flex lg:hidden items-center justify-end gap-2">
          {isMultiplayer && (
            <button
              type="button"
              onClick={() => setMobilePlayersOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm bg-black/80 border border-white/20 hover:border-cyan-400/60 text-xs font-montserrat font-bold uppercase tracking-wider text-white/80 hover:text-white transition-colors cursor-pointer"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isPresenceConnected
                    ? "bg-valorant-green shadow-[0_0_6px_rgba(30,255,60,0.8)]"
                    : "bg-red-500 animate-pulse"
                }`}
              />
              <UsersIcon className="w-4 h-4 text-cyan-300" />
              <span>{playerCount}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileHistoryOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm bg-black/80 border border-white/20 hover:border-cyan-400/60 text-xs font-montserrat font-bold uppercase tracking-wider text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <ClockIcon className="w-4 h-4 text-cyan-300" />
            <span>Histórico</span>
            {history.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-cyan-500/20 text-cyan-300 border border-cyan-400/40">
                {history.length}
              </span>
            )}
          </button>
        </div>

        <div className="hidden lg:block" />
      </header>

      {/* Desktop & Notebook (lg+): 3-column non-overlapping layout */}
      <div className="hidden lg:flex flex-1 min-h-0 items-stretch gap-3 xl:gap-4 px-3 xl:px-4 pb-3 pt-1 relative z-10">
        {/* Left Rail: Players + History */}
        <aside className="w-48 xl:w-56 2xl:w-64 shrink-0 flex flex-col justify-between gap-2 min-h-0 z-20">
          {isMultiplayer ? (
            <PlayerList
              players={players}
              playerCount={playerCount}
              currentPlayerId={playerId}
              isHost={isHost}
              hostName={players.find((p) => p.isHost)?.name}
              onTransferHost={isHost ? handleTransferHost : undefined}
              isConnected={isPresenceConnected}
              className="max-h-[46%] min-h-0"
            />
          ) : (
            <div />
          )}

          <HistoryPanel
            entries={history}
            visible={historyVisible}
            onToggleVisible={() => setHistoryVisible((v) => !v)}
            className="max-h-[50%] min-h-0"
          />
        </aside>

        {/* Center Stage: Hero + Roulette Button + Agent Grid + Role Filter */}
        <section className="flex-1 min-w-0 flex flex-col items-center justify-between gap-2 min-h-0 relative">
          <div className="flex-1 min-h-0 w-full flex items-center justify-center relative overflow-hidden">
            {randomAgent ? (
              <AgentPortrait
                getAgentData={getAgentData}
                getAgentClass={getAgentClass}
              />
            ) : (
              <RouletteMessage
                randomAgent={randomAgent}
                isMultiplayer={isMultiplayer}
                isHost={isHost}
              />
            )}
          </div>

          <div className="shrink-0 w-full flex flex-col items-center gap-1.5 xl:gap-2.5 z-20">
            {rouletteButton}

            {agents && (
              <>
                <CardAgents
                  agents={agents}
                  enabledAgents={enabledAgents}
                  randomAgent={randomAgent}
                  handleClickAgent={handleClickAgent}
                  handleEnabledAgent={handleEnabledAgent}
                  canInteract={canAct}
                  isSpinning={isSpinning}
                />

                <RoleFilter
                  agents={agents}
                  enabledAgents={enabledAgents}
                  onRoleToggle={handleRoleToggle}
                  canInteract={canAct}
                  hasResult={!!randomAgent}
                />
              </>
            )}
          </div>
        </section>

        {/* Right Rail: Agent Overview */}
        {randomAgent ? (
          <aside className="w-64 xl:w-80 2xl:w-96 shrink-0 flex flex-col justify-start min-h-0 z-20">
            <AgentOverview
              getAgentData={getAgentData}
              getAgentClass={getAgentClass}
              abilities={abilities}
              descriptionAbility={descriptionAbility}
              setDescriptionAbility={setDescriptionAbility}
              className="max-h-full"
            />
          </aside>
        ) : (
          <div className="hidden 2xl:block 2xl:w-64 shrink-0" />
        )}
      </div>

      {/* Mobile & Tablet (< lg): Clean scrollable single-column flow */}
      <div className="flex lg:hidden flex-1 flex-col items-center gap-3 px-3 pb-6 pt-2 relative z-10 w-full">
        {/* Compact panel toggles on narrow phones (< sm) */}
        <div className="flex sm:hidden items-center justify-center gap-2 w-full">
          {isMultiplayer && (
            <button
              type="button"
              onClick={() => setMobilePlayersOpen(true)}
              className="flex-1 max-w-[180px] flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-sm bg-black/80 border border-white/20 hover:border-cyan-400/60 text-xs font-montserrat font-bold uppercase tracking-wider text-white/80 hover:text-white transition-colors cursor-pointer"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isPresenceConnected
                    ? "bg-valorant-green shadow-[0_0_6px_rgba(30,255,60,0.8)]"
                    : "bg-red-500 animate-pulse"
                }`}
              />
              <UsersIcon className="w-4 h-4 text-cyan-300" />
              <span>Jogadores ({playerCount})</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileHistoryOpen(true)}
            className="flex-1 max-w-[180px] flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-sm bg-black/80 border border-white/20 hover:border-cyan-400/60 text-xs font-montserrat font-bold uppercase tracking-wider text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <ClockIcon className="w-4 h-4 text-cyan-300" />
            <span>Histórico</span>
            {history.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-cyan-500/20 text-cyan-300 border border-cyan-400/40">
                {history.length}
              </span>
            )}
          </button>
        </div>

        {/* Hero Stage */}
        {randomAgent ? (
          <div className="w-full max-w-md h-56 sm:h-72 md:h-80 relative">
            <AgentPortrait
              getAgentData={getAgentData}
              getAgentClass={getAgentClass}
            />
          </div>
        ) : (
          <RouletteMessage
            randomAgent={randomAgent}
            isMultiplayer={isMultiplayer}
            isHost={isHost}
          />
        )}

        {/* Spin Button */}
        <div className="w-full flex justify-center">
          {rouletteButton}
        </div>

        {/* Agent Details */}
        {randomAgent && (
          <div className="w-full max-w-lg">
            <AgentOverview
              getAgentData={getAgentData}
              getAgentClass={getAgentClass}
              abilities={abilities}
              descriptionAbility={descriptionAbility}
              setDescriptionAbility={setDescriptionAbility}
            />
          </div>
        )}

        {/* Filters & Agent Grid */}
        {agents && (
          <div className="w-full max-w-2xl flex flex-col items-center gap-2.5">
            <RoleFilter
              agents={agents}
              enabledAgents={enabledAgents}
              onRoleToggle={handleRoleToggle}
              canInteract={canAct}
              hasResult={!!randomAgent}
            />

            <CardAgents
              agents={agents}
              enabledAgents={enabledAgents}
              randomAgent={randomAgent}
              handleClickAgent={handleClickAgent}
              handleEnabledAgent={handleEnabledAgent}
              canInteract={canAct}
              isSpinning={isSpinning}
            />
          </div>
        )}
      </div>

      {/* Mobile Players Drawer Modal */}
      {isMultiplayer && (
        <Dialog open={mobilePlayersOpen} onOpenChange={setMobilePlayersOpen}>
          <DialogContent className="border-cyan-400/50 bg-black/95 backdrop-blur-md p-4">
            <DialogHeader className="mb-2">
              <DialogTitle>Jogadores da Sala</DialogTitle>
            </DialogHeader>
            <DialogClose className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
              <XMarkIcon className="w-5 h-5" />
            </DialogClose>
            <PlayerList
              players={players}
              playerCount={playerCount}
              currentPlayerId={playerId}
              isHost={isHost}
              hostName={players.find((p) => p.isHost)?.name}
              onTransferHost={isHost ? handleTransferHost : undefined}
              isConnected={isPresenceConnected}
              className="max-h-[60dvh] border-white/10"
            />
          </DialogContent>
        </Dialog>
      )}

      {/* Mobile History Drawer Modal */}
      <Dialog open={mobileHistoryOpen} onOpenChange={setMobileHistoryOpen}>
        <DialogContent className="border-cyan-400/50 bg-black/95 backdrop-blur-md p-4">
          <DialogHeader className="mb-2">
            <DialogTitle>Histórico de Sorteios</DialogTitle>
          </DialogHeader>
          <DialogClose className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
            <XMarkIcon className="w-5 h-5" />
          </DialogClose>
          <HistoryPanel
            entries={history}
            visible={true}
            showAll={true}
            className="border-white/10"
          />
        </DialogContent>
      </Dialog>

      <Dialog open={transferTarget !== null} onOpenChange={(open) => { if (!open) setTransferTarget(null); }}>
        <DialogContent className="border-cyan-400/50">
          <DialogHeader>
            <DialogTitle>Transferir Host</DialogTitle>
          </DialogHeader>
          <DialogClose className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
            <XMarkIcon className="w-5 h-5" />
          </DialogClose>
          <DialogDescription className="my-6">
            Deseja transferir o Host da sala para <strong>{transferTarget?.name}</strong>?
          </DialogDescription>
          <div className="flex justify-end gap-2">
            <ShadcnButton
              variant="outline"
              size="default"
              onClick={() => setTransferTarget(null)}
            >
              Cancelar
            </ShadcnButton>
            <ShadcnButton
              variant="default"
              size="default"
              onClick={handleConfirmTransfer}
            >
              Confirmar
            </ShadcnButton>
          </div>
        </DialogContent>
      </Dialog>

      {isMultiplayer && (
        <ShareRoomModal
          open={shareModalOpen}
          onOpenChange={setShareModalOpen}
          roomId={roomId || null}
        />
      )}

    </main>
  );
}
