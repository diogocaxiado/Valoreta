import { useState, useEffect, useMemo } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "../../../common/components/ui/dialog"
import { Button } from "../../../common/components/ui/button"
import { Input } from "../../../common/components/ui/input"
import { getPlayerName } from "../../../services/playerSession"
import {
  subscribeRooms,
  type RoomSummary,
} from "../../../services/roomService"
import {
  LockClosedIcon,
  LockOpenIcon,
  UserGroupIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  ArrowPathIcon,
  ArrowRightOnRectangleIcon,
  EyeIcon,
  EyeSlashIcon,
  XMarkIcon,
} from "@heroicons/react/24/solid"

interface CreateRoomModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: (name: string, password: string) => void
  onJoinRoom?: (roomId: string) => void
  loading?: boolean
}

type TabType = "create" | "list"
type FilterType = "all" | "public" | "protected"

export function CreateRoomModal({
  open,
  onOpenChange,
  onConfirm,
  onJoinRoom,
  loading,
}: CreateRoomModalProps) {
  const [activeTab, setActiveTab] = useState<TabType>("list")
  const [name, setName] = useState(getPlayerName())
  const [isPrivate, setIsPrivate] = useState(false)
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [rooms, setRooms] = useState<RoomSummary[]>([])
  const [loadingRooms, setLoadingRooms] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState<FilterType>("all")

  // Carrega salas em tempo real quando o modal está aberto
  useEffect(() => {
    if (!open) return
    setLoadingRooms(true)
    const unsubscribe = subscribeRooms((list) => {
      setRooms(list)
      setLoadingRooms(false)
    })
    return () => unsubscribe()
  }, [open])

  useEffect(() => {
    if (open) {
      setName(getPlayerName())
      setIsPrivate(false)
      setPassword("")
      setShowPassword(false)
    }
  }, [open])

  const canSubmit =
    name.trim().length > 0 && (!isPrivate || password.length > 0) && !loading

  function handleConfirm() {
    if (!canSubmit) return
    onConfirm(name.trim(), isPrivate ? password : "")
  }

  function handleOpenChange(newOpen: boolean) {
    if (!newOpen) {
      setIsPrivate(false)
      setPassword("")
      setShowPassword(false)
      setSearchTerm("")
    }
    onOpenChange(newOpen)
  }

  function handleSelectRoom(roomId: string) {
    if (onJoinRoom) {
      onJoinRoom(roomId)
    }
  }

  function handlePrivacyChange(nextPrivate: boolean) {
    setIsPrivate(nextPrivate)
    if (!nextPrivate) {
      setPassword("")
      setShowPassword(false)
    }
  }

  const filteredRooms = useMemo(() => {
    return rooms.filter((room) => {
      if (filterType === "public" && room.hasPassword) return false
      if (filterType === "protected" && !room.hasPassword) return false

      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase().trim()
        const matchesId = room.id.toLowerCase().includes(query)
        const matchesHost = room.hostName.toLowerCase().includes(query)
        return matchesId || matchesHost
      }

      return true
    })
  }, [rooms, filterType, searchTerm])

  const publicRoomsCount = useMemo(
    () => rooms.filter((r) => !r.hasPassword).length,
    [rooms]
  )
  const protectedRoomsCount = useMemo(
    () => rooms.filter((r) => r.hasPassword).length,
    [rooms]
  )

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="border-white/15 max-w-xl md:max-w-2xl bg-black/95 backdrop-blur-md p-0 overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.85)]">
        <div className="h-1 w-full bg-gradient-to-r from-valorant-red via-valorant-cyan to-transparent" />

        <div className="relative p-4 sm:p-6">
          <DialogClose
            aria-label="Fechar modal"
            className="absolute right-4 top-4 rounded-sm p-1 text-white/50 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-valorant-cyan cursor-pointer"
          >
            <XMarkIcon className="w-5 h-5" />
          </DialogClose>

          <DialogHeader className="mb-4 text-left pr-8">
            <span className="text-[10px] sm:text-xs font-montserrat font-bold uppercase tracking-widest text-valorant-cyan">
              Modo Multiplayer
            </span>
            <DialogTitle className="text-xl sm:text-2xl font-montserrat font-extrabold uppercase tracking-wide text-white">
              Salas Multiplayer
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm text-white/65 font-prompt">
              Crie sua própria sala sincronizada ou entre em uma partida já ativa.
            </DialogDescription>
          </DialogHeader>

          {/* Abas em Segmented Control */}
          <div className="grid grid-cols-2 p-1 rounded-sm bg-white/5 border border-white/10 gap-1 mb-4">
            <button
              type="button"
              onClick={() => setActiveTab("list")}
              className={`
                flex items-center justify-center gap-1.5 sm:gap-2 px-3 py-2 rounded-sm font-montserrat text-xs sm:text-sm font-bold uppercase tracking-wider whitespace-nowrap
                transition-all cursor-pointer
                ${
                  activeTab === "list"
                    ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/40 shadow-[0_0_12px_rgba(0,255,255,0.15)]"
                    : "border border-transparent text-white/55 hover:text-white"
                }
              `}
            >
              <UserGroupIcon className="w-4 h-4 shrink-0" />
              <span>Salas Disponíveis</span>
              <span
                className={`
                  px-1.5 py-0.2 rounded-full text-[10px] font-prompt font-semibold
                  ${
                    rooms.length > 0
                      ? "bg-cyan-500/25 text-cyan-200 border border-cyan-400/40"
                      : "bg-white/10 text-white/40"
                  }
                `}
              >
                {rooms.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("create")}
              className={`
                flex items-center justify-center gap-1.5 sm:gap-2 px-3 py-2 rounded-sm font-montserrat text-xs sm:text-sm font-bold uppercase tracking-wider whitespace-nowrap
                transition-all cursor-pointer
                ${
                  activeTab === "create"
                    ? "bg-valorant-red/20 text-white border border-valorant-red/50 shadow-[0_0_12px_rgba(255,70,84,0.18)]"
                    : "border border-transparent text-white/55 hover:text-white"
                }
              `}
            >
              <PlusIcon className="w-4 h-4 shrink-0" />
              <span>Criar Nova Sala</span>
            </button>
          </div>

          {/* Conteúdo da Aba: Salas Disponíveis */}
          {activeTab === "list" && (
            <div className="flex flex-col gap-3">
              {/* Barra de Filtro e Busca */}
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <MagnifyingGlassIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-cyan-400/60" />
                  <Input
                    type="text"
                    placeholder="Buscar por host ou código..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 bg-black/60 border-white/15 focus-visible:border-cyan-400 text-xs sm:text-sm text-cyan-200 placeholder:text-white/30"
                  />
                </div>

                {/* Filtro por tipo de sala */}
                <div className="grid grid-cols-3 sm:flex items-center gap-1 border border-white/15 rounded-sm p-1 bg-black/50 shrink-0 h-9 sm:h-10">
                  <button
                    type="button"
                    onClick={() => setFilterType("all")}
                    className={`px-2.5 h-full text-[11px] font-prompt uppercase rounded-sm transition-colors cursor-pointer ${
                      filterType === "all"
                        ? "bg-cyan-500/30 text-cyan-200 font-bold"
                        : "text-white/55 hover:text-white"
                    }`}
                  >
                    Todas ({rooms.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilterType("public")}
                    className={`px-2.5 h-full text-[11px] font-prompt uppercase rounded-sm transition-colors cursor-pointer ${
                      filterType === "public"
                        ? "bg-emerald-500/30 text-emerald-300 font-bold"
                        : "text-white/55 hover:text-white"
                    }`}
                    title="Salas sem senha"
                  >
                    Públicas ({publicRoomsCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilterType("protected")}
                    className={`px-2.5 h-full text-[11px] font-prompt uppercase rounded-sm transition-colors cursor-pointer ${
                      filterType === "protected"
                        ? "bg-amber-500/30 text-amber-300 font-bold"
                        : "text-white/55 hover:text-white"
                    }`}
                    title="Salas protegidas por senha"
                  >
                    Com Senha ({protectedRoomsCount})
                  </button>
                </div>
              </div>

              {/* Lista de Salas */}
              <div className="max-h-[40dvh] sm:max-h-[300px] overflow-y-auto pr-1 flex flex-col gap-2">
                {loadingRooms ? (
                  <div className="flex flex-col items-center justify-center py-12 gap-2 text-cyan-400/70">
                    <ArrowPathIcon className="w-6 h-6 animate-spin" />
                    <p className="text-xs font-prompt">Carregando salas ativas...</p>
                  </div>
                ) : rooms.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 px-4 text-center border border-dashed border-white/15 rounded-sm bg-white/[0.02]">
                    <UserGroupIcon className="w-10 h-10 text-cyan-400/40 mb-2" />
                    <p className="text-sm font-montserrat font-bold text-white uppercase tracking-wider">
                      Nenhuma sala ativa no momento
                    </p>
                    <p className="text-xs text-white/55 font-prompt mt-1 max-w-xs">
                      Seja o primeiro a criar uma sala para convidar seus amigos!
                    </p>
                    <Button
                      variant="default"
                      size="default"
                      onClick={() => setActiveTab("create")}
                      className="mt-4 gap-2"
                    >
                      <PlusIcon className="w-4 h-4" />
                      Criar Sala Agora
                    </Button>
                  </div>
                ) : filteredRooms.length === 0 ? (
                  <div className="py-8 text-center text-white/55 text-xs font-prompt border border-dashed border-white/10 rounded-sm">
                    Nenhuma sala encontrada para a busca atual.
                  </div>
                ) : (
                  filteredRooms.map((room) => {
                    const isFull = room.playerCount >= room.maxPlayers

                    return (
                      <div
                        key={room.id}
                        className="
                          flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3
                          p-3 rounded-sm border border-white/10 hover:border-cyan-400/50
                          bg-black/55 hover:bg-black/80 transition-all
                        "
                      >
                        <div className="flex flex-col gap-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-montserrat font-bold text-sm text-white tracking-wide truncate">
                              Host: <span className="text-valorant-cyan">{room.hostName}</span>
                            </span>

                            {room.hasPassword ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-[10px] font-prompt font-semibold uppercase border border-amber-500/40 bg-amber-500/15 text-amber-300">
                                <LockClosedIcon className="w-3 h-3 text-amber-400" />
                                Com Senha
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-[10px] font-prompt font-semibold uppercase border border-emerald-500/40 bg-emerald-500/15 text-emerald-300">
                                <LockOpenIcon className="w-3 h-3 text-emerald-400" />
                                Sem Senha
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-3 text-xs text-white/60 font-prompt">
                            <span className="font-mono text-cyan-300/80 tracking-wider">
                              Código: #{room.id}
                            </span>

                            <span className="flex items-center gap-1">
                              <UserGroupIcon className="w-3.5 h-3.5 text-cyan-400" />
                              <span className={isFull ? "text-amber-400 font-bold" : ""}>
                                {room.playerCount}/{room.maxPlayers} jogadores
                              </span>
                            </span>
                          </div>
                        </div>

                        <div className="w-full sm:w-auto flex justify-end shrink-0">
                          <Button
                            variant={isFull ? "outline" : "default"}
                            size="default"
                            onClick={() => handleSelectRoom(room.id)}
                            disabled={isFull || loading}
                            className="w-full sm:w-auto gap-1.5"
                          >
                            <ArrowRightOnRectangleIcon className="w-4 h-4" />
                            <span>{isFull ? "Sala Cheia" : "Entrar"}</span>
                          </Button>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-between items-stretch sm:items-center gap-2 border-t border-white/10 pt-3 mt-1">
                <div className="flex items-center justify-center sm:justify-start gap-2 text-[11px] text-white/50 font-prompt">
                  <span className="w-2 h-2 rounded-full bg-valorant-green animate-pulse shadow-[0_0_6px_rgba(30,255,60,0.8)]" />
                  <span>Sincronização em tempo real das salas ativas</span>
                </div>
                <Button
                  variant="outline"
                  size="default"
                  onClick={() => handleOpenChange(false)}
                  disabled={loading}
                >
                  Fechar
                </Button>
              </div>
            </div>
          )}

          {/* Conteúdo da Aba: Criar Nova Sala */}
          {activeTab === "create" && (
            <div className="flex flex-col gap-4">
              {/* Nome do jogador */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="room-name"
                    className="text-xs sm:text-sm text-white/85 font-montserrat font-bold uppercase tracking-wider"
                  >
                    Seu nome no jogo
                  </label>
                  <span className="text-[11px] text-white/40 font-prompt">
                    {name.trim().length}/24
                  </span>
                </div>
                <Input
                  id="room-name"
                  type="text"
                  placeholder="Digite seu nome"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && canSubmit) handleConfirm()
                  }}
                  disabled={loading}
                  maxLength={24}
                  className="bg-black/60 border-white/20 focus-visible:border-cyan-400 text-cyan-200 placeholder:text-white/30"
                />
              </div>

              {/* Privacidade da sala */}
              <div className="flex flex-col gap-2">
                <span className="text-xs sm:text-sm text-white/85 font-montserrat font-bold uppercase tracking-wider">
                  Privacidade da sala
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handlePrivacyChange(false)}
                    disabled={loading}
                    className={`
                      flex items-start gap-3 p-3 rounded-sm border text-left transition-all cursor-pointer
                      ${
                        !isPrivate
                          ? "border-emerald-400/70 bg-emerald-500/10 shadow-[0_0_14px_rgba(16,185,129,0.15)]"
                          : "border-white/15 bg-black/50 hover:border-white/30"
                      }
                    `}
                  >
                    <div
                      className={`p-2 rounded-sm border shrink-0 ${
                        !isPrivate
                          ? "bg-emerald-500/20 border-emerald-400/40 text-emerald-300"
                          : "bg-white/5 border-white/10 text-white/50"
                      }`}
                    >
                      <LockOpenIcon className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <strong className="text-xs sm:text-sm font-montserrat font-bold uppercase tracking-wider text-white">
                        Sala Pública
                      </strong>
                      <span className="text-[11px] text-white/60 font-prompt leading-snug">
                        Qualquer amigo entra direto pelo link ou código.
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePrivacyChange(true)}
                    disabled={loading}
                    className={`
                      flex items-start gap-3 p-3 rounded-sm border text-left transition-all cursor-pointer
                      ${
                        isPrivate
                          ? "border-amber-400/70 bg-amber-500/10 shadow-[0_0_14px_rgba(245,158,11,0.15)]"
                          : "border-white/15 bg-black/50 hover:border-white/30"
                      }
                    `}
                  >
                    <div
                      className={`p-2 rounded-sm border shrink-0 ${
                        isPrivate
                          ? "bg-amber-500/20 border-amber-400/40 text-amber-300"
                          : "bg-white/5 border-white/10 text-white/50"
                      }`}
                    >
                      <LockClosedIcon className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <strong className="text-xs sm:text-sm font-montserrat font-bold uppercase tracking-wider text-white">
                        Sala Privada
                      </strong>
                      <span className="text-[11px] text-white/60 font-prompt leading-snug">
                        Exige senha para os participantes entrarem.
                      </span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Campo de senha (apenas quando Sala Privada) */}
              {isPrivate && (
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="room-password"
                    className="text-xs sm:text-sm text-amber-300 font-montserrat font-bold uppercase tracking-wider"
                  >
                    Senha de acesso
                  </label>
                  <div className="relative">
                    <Input
                      id="room-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Digite a senha da sala"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && canSubmit) handleConfirm()
                      }}
                      disabled={loading}
                      className="pr-10 bg-black/60 border-amber-400/40 focus-visible:border-amber-400 text-amber-100 placeholder:text-white/30"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                      title={showPassword ? "Ocultar senha" : "Mostrar senha"}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors p-1 rounded-sm cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeIcon className="w-4 h-4" />
                      ) : (
                        <EyeSlashIcon className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Resumo rápido da sala */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-sm bg-white/[0.03] border border-white/10 text-[11px] sm:text-xs font-prompt text-white/70">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-white/45">Host:</span>
                  <strong className="text-valorant-cyan font-semibold truncate max-w-[140px]">
                    {name.trim() || "—"}
                  </strong>
                  <span
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm text-[10px] font-semibold uppercase border ${
                      isPrivate
                        ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
                        : "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                    }`}
                  >
                    {isPrivate ? (
                      <>
                        <LockClosedIcon className="w-3 h-3" />
                        Com Senha
                      </>
                    ) : (
                      <>
                        <LockOpenIcon className="w-3 h-3" />
                        Pública
                      </>
                    )}
                  </span>
                </div>
                <span className="text-white/45">Link compartilhável gerado ao criar</span>
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 border-t border-white/10 pt-3">
                <Button
                  variant="outline"
                  size="default"
                  onClick={() => handleOpenChange(false)}
                  disabled={loading}
                >
                  Cancelar
                </Button>
                <Button
                  variant="default"
                  size="default"
                  onClick={handleConfirm}
                  disabled={!canSubmit}
                  loading={loading}
                  className="gap-1.5"
                >
                  <PlusIcon className="w-4 h-4" />
                  Criar sala
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
