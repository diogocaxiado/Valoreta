import { useState, useId } from "react"
import { useNavigate } from "react-router-dom"
import {
  FunnelIcon,
  SparklesIcon,
  UserGroupIcon,
} from "@heroicons/react/24/solid"
import { Background } from "../../common/components/Background/Background"
import { Topbar } from "../../common/components/Topbar/Topbar"
import { ThemeSwitcher } from "../../common/components/ThemeSwitcher/ThemeSwitcher"
import { useTheme } from "../../theme/ThemeProvider"
import { Button } from "../../common/components/ui/button"
import { Input } from "../../common/components/ui/input"
import { LobbyButton } from "./components/LobbyButton"
import { CreateRoomModal } from "./components/CreateRoomModal"
import { PasswordModal } from "./components/PasswordModal"
import { useRoomAccess } from "../../hooks/useRoomAccess"
import { getPlayerName } from "../../services/playerSession"
import BgScreen from "../../assets/video/Valorant.mp4"

const HIGHLIGHTS = [
  {
    icon: FunnelIcon,
    title: "Filtro por função",
    description: "Filtre Duelista, Iniciador, Sentinela ou Controlador.",
  },
  {
    icon: UserGroupIcon,
    title: "Salas em tempo real",
    description: "Sorteie junto com seu squad por código ou link.",
  },
  {
    icon: SparklesIcon,
    title: "Habilidades e histórico",
    description: "Confira as skills do agente e os últimos sorteios.",
  },
] as const

export function LobbyPage() {
  const navigate = useNavigate()
  const { themeId } = useTheme()
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [roomCode, setRoomCode] = useState("")
  const [nameInput, setNameInput] = useState(getPlayerName())
  const namePromptId = useId()

  const {
    step,
    loading,
    handleCreateRoom,
    handleJoinRoom,
    handleNameSubmit,
    handlePasswordSubmit,
    reset,
  } = useRoomAccess()

  function handleSoloDraw() {
    navigate("/solo")
  }

  async function handleConfirmCreate(name: string, password: string) {
    try {
      const roomId = await handleCreateRoom(name, password)
      setCreateModalOpen(false)
      navigate(`/room/${roomId}`, { state: { isNewRoom: true } })
    } catch {
      // já tratado em useRoomAccess
    }
  }

  function handleOpenCreateModal() {
    setCreateModalOpen(true)
  }

  function handleRoomCodeSubmit() {
    const trimmed = roomCode.trim()
    if (!trimmed) return
    handleJoinRoom(trimmed)
  }

  const showPasswordModal =
    step.phase === "password_prompt"

  const showNamePrompt =
    step.phase === "name_prompt"

  const passwordError =
    step.phase === "password_prompt" ? step.error : undefined

  const validationError =
    step.phase === "error" ? step.error : null

  return (
    <main className="relative w-full min-h-[100dvh] overflow-x-hidden overflow-y-auto flex flex-col justify-between">
      <Background type="video" src={BgScreen} />
      <div className="fixed inset-0 z-0 pointer-events-none bg-gradient-to-br from-black/85 via-black/60 to-black/80" />

      <header className="relative z-20 w-full flex items-center justify-end gap-2 px-2 sm:px-4 pt-2 sm:pt-2.5 pb-1 shrink-0">
        <ThemeSwitcher />
        <Topbar title="Lobby" />
      </header>

      <section className="relative z-10 flex-1 flex items-center w-full px-4 sm:px-6 lg:px-10 py-6 lg:py-8">
        <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[1.15fr_minmax(380px,450px)] gap-6 lg:gap-12 xl:gap-16 items-center">
          {/* Hero — proposta do Valoreta */}
          <div className="flex flex-col items-center lg:items-start text-center lg:text-left gap-3 sm:gap-4 animate-lobby-fade-up">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-black/70 border border-white/15 backdrop-blur-sm">
              <span className="w-2 h-2 rounded-full bg-valorant-red animate-pulse shadow-[0_0_8px_rgba(255,70,84,0.9)]" />
              <span className="text-[10px] sm:text-xs font-montserrat font-bold uppercase tracking-widest text-white/80">
                {themeId === "christmas"
                  ? "Edição de Natal • Valorant"
                  : "Roleta de Agentes • Valorant"}
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl xl:text-7xl font-valorant text-valorant-red tracking-wider drop-shadow-[0_6px_24px_rgba(255,70,84,0.35)]">
              vAloreta
            </h1>

            <h2 className="text-xl sm:text-2xl md:text-3xl xl:text-4xl font-montserrat font-extrabold uppercase tracking-wide leading-tight text-white max-w-xl">
              Deixe a roleta escolher seu{" "}
              <span className="text-valorant-cyan">próximo agente ou arma</span>.
            </h2>

            <p className="text-xs sm:text-sm md:text-base text-white/75 font-prompt max-w-lg leading-relaxed">
              Chega de perder tempo na seleção. Filtre por função, armas ou
              agentes disponíveis e sorteie em segundos — sozinho ou em salas
              multiplayer sincronizadas com seus amigos.
            </p>

            <div className="hidden sm:grid grid-cols-3 items-stretch gap-2.5 lg:gap-3 w-full max-w-xl pt-2">
              {HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="flex flex-col h-full p-3.5 rounded-sm bg-black/60 border border-white/10 backdrop-blur-sm text-left"
                >
                  <div className="flex items-center gap-2 min-h-[2.25rem] mb-1.5 text-valorant-cyan">
                    <Icon className="w-4 h-4 shrink-0" />
                    <strong className="text-[11px] font-montserrat font-bold uppercase tracking-wider leading-tight text-white">
                      {title}
                    </strong>
                  </div>
                  <p className="flex-1 text-[11px] text-white/65 font-prompt leading-relaxed">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Painel de ação */}
          <div className="w-full max-w-md mx-auto lg:max-w-none animate-lobby-fade-up-delay">
            <div className="relative rounded-sm border border-white/15 bg-black/75 backdrop-blur-md shadow-[0_20px_60px_rgba(0,0,0,0.65)] overflow-hidden">
              <div className="h-1 w-full bg-gradient-to-r from-valorant-red via-valorant-cyan to-transparent" />

              <div className="flex flex-col gap-3 sm:gap-4 p-4 sm:p-6">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] sm:text-xs font-montserrat font-bold uppercase tracking-widest text-valorant-cyan">
                    Iniciar sessão
                  </span>
                  <h3 className="text-base sm:text-lg font-montserrat font-bold uppercase tracking-wider text-white">
                    Escolha como jogar
                  </h3>
                </div>

                <div className="flex flex-col gap-2.5 sm:gap-3">
                  <LobbyButton
                    onClick={handleSoloDraw}
                    icon="solo"
                    accent="red"
                    badge="Rápido"
                    title="Sorteio solo"
                    description="Rápido, local e sem precisar criar sala"
                  />

                  <LobbyButton
                    onClick={handleOpenCreateModal}
                    icon="group"
                    accent="cyan"
                    badge="Online"
                    title="Salas multiplayer"
                    description="Crie ou entre em uma sala com seu grupo"
                  />
                </div>

                <div className="border-t border-white/10 pt-3 sm:pt-4">
                  <p className="text-[11px] sm:text-xs text-white/60 font-montserrat font-bold uppercase tracking-wider mb-2">
                    Entrar com código da sala
                  </p>

                  <div className="flex gap-2">
                    <Input
                      placeholder="Ex: A1B2C3"
                      value={roomCode}
                      onChange={(e) => setRoomCode(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleRoomCodeSubmit()
                      }}
                      disabled={loading}
                      className="bg-black/60 border-white/20 focus-visible:border-cyan-400 text-cyan-300 placeholder:text-white/30 text-sm uppercase tracking-wider"
                    />
                    <Button
                      variant="secondary"
                      size="default"
                      onClick={handleRoomCodeSubmit}
                      disabled={!roomCode.trim() || loading}
                      loading={step.phase === "checking_room"}
                      className="whitespace-nowrap"
                    >
                      Entrar
                    </Button>
                  </div>

                  {validationError && (
                    <div className="mt-3 p-2.5 sm:p-3 rounded-sm bg-destructive/20 border border-destructive/50">
                      <p className="text-xs sm:text-sm text-destructive-foreground font-prompt leading-relaxed">
                        {validationError.message}
                      </p>
                      {validationError.code === "ROOM_FULL" && "current" in validationError && (
                        <p className="text-[10px] sm:text-xs text-muted-foreground font-prompt mt-1">
                          {validationError.current}/{validationError.max} jogadores
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="relative z-10 w-full px-4 py-2.5 text-center shrink-0">
        <p className="text-[10px] sm:text-xs text-white/40 font-prompt">
          Valoreta • Projeto feito por fã — não afiliado à Riot Games
        </p>
      </footer>

      <CreateRoomModal
        open={createModalOpen}
        onOpenChange={(open) => {
          setCreateModalOpen(open)
          if (!open) reset()
        }}
        onConfirm={handleConfirmCreate}
        onJoinRoom={(roomId) => {
          setCreateModalOpen(false)
          handleJoinRoom(roomId)
        }}
        loading={loading}
      />

      {showPasswordModal && (
        <PasswordModal
          open={true}
          onOpenChange={(open) => {
            if (!open) reset()
          }}
          onConfirm={(name, password) => {
            handlePasswordSubmit(step.roomId, step.playerId, name, password)
          }}
          error={passwordError}
          loading={loading}
        />
      )}

      {showNamePrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-3 sm:p-4">
          <div className="bg-card text-card-foreground border border-border/50 shadow-lg rounded-sm p-4 sm:p-6 w-full max-w-md max-h-[90dvh] overflow-y-auto">
            <div className="flex flex-col gap-4">
              <h2 className="text-sm sm:text-base md:text-h4 font-montserrat font-bold uppercase tracking-widest">
                Entrar na sala
              </h2>
              <p className="text-xs sm:text-small text-muted-foreground font-prompt">
                Informe seu nome para entrar na sala.
              </p>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor={namePromptId}
                  className="text-xs sm:text-sm text-muted-foreground font-prompt uppercase tracking-wider"
                >
                  Seu nome
                </label>
                <Input
                  id={namePromptId}
                  type="text"
                  placeholder="Digite seu nome"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  disabled={loading}
                  maxLength={24}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && nameInput.trim()) {
                      handleNameSubmit(step.roomId, step.playerId, nameInput.trim())
                    }
                  }}
                  autoFocus
                />
              </div>

              <div className="flex justify-end gap-2 mt-2">
                <Button
                  variant="outline"
                  size="default"
                  onClick={() => reset()}
                  disabled={loading}
                >
                  Cancelar
                </Button>
                <Button
                  variant="default"
                  size="default"
                  onClick={() => handleNameSubmit(step.roomId, step.playerId, nameInput.trim())}
                  disabled={!nameInput.trim() || loading}
                  loading={loading}
                >
                  Entrar
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
