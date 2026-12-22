import { useEffect, useState } from "react"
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
import {
  ClipboardDocumentIcon,
  CheckIcon,
  EyeIcon,
  EyeSlashIcon,
  XMarkIcon,
} from "@heroicons/react/24/solid"
import { buildRoomShareUrl, copyToClipboard } from "../../../lib/clipboard"
import { toast } from "sonner"

interface ShareRoomModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  roomId: string | null
  onGoToRoom?: () => void
  loading?: boolean
}

export function ShareRoomModal({
  open,
  onOpenChange,
  roomId,
  onGoToRoom,
  loading,
}: ShareRoomModalProps) {
  const [copied, setCopied] = useState(false)
  const [showLink, setShowLink] = useState(false)
  const shareUrl = roomId ? buildRoomShareUrl(roomId) : ""

  useEffect(() => {
    if (open) {
      setCopied(false)
      setShowLink(false)
    }
  }, [open, roomId])

  async function handleCopy() {
    if (!shareUrl) return
    const ok = await copyToClipboard(shareUrl)
    if (ok) {
      setCopied(true)
      toast.success("Link copiado!", { description: shareUrl, duration: 4000 })
    } else {
      toast.error("Não foi possível copiar. Copie manualmente.", {
        description: shareUrl,
        duration: 6000,
      })
    }
  }

  function handleClose() {
    onOpenChange(false)
    if (onGoToRoom) {
      onGoToRoom()
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          handleClose()
        } else {
          onOpenChange(nextOpen)
        }
      }}
    >
      <DialogContent className="border-white/15 max-w-md bg-black/95 backdrop-blur-md p-0 overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.85)]">
        <div className="h-1 w-full bg-gradient-to-r from-valorant-red via-valorant-cyan to-transparent" />

        <div className="relative p-4 sm:p-6">
          <DialogClose
            aria-label="Fechar modal"
            className="absolute right-4 top-4 rounded-sm p-1 text-white/50 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-valorant-cyan cursor-pointer"
          >
            <XMarkIcon className="w-5 h-5" />
          </DialogClose>

          <DialogHeader className="mb-4 text-left pr-8">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-valorant-green animate-pulse shadow-[0_0_6px_rgba(30,255,60,0.8)]" />
              <span className="text-[10px] sm:text-xs font-montserrat font-bold uppercase tracking-widest text-valorant-cyan">
                Sala pronta
              </span>
            </div>
            <DialogTitle className="text-xl sm:text-2xl font-montserrat font-extrabold uppercase tracking-wide text-white">
              Sala Criada
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm text-white/65 font-prompt">
              Compartilhe o código ou o link abaixo para convidar seus amigos.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            {roomId && (
              <div className="flex items-center justify-between px-3 py-2 rounded-sm bg-white/[0.03] border border-white/10 text-xs font-prompt">
                <span className="text-white/55 uppercase font-montserrat font-bold tracking-wider text-[11px]">
                  Código da sala
                </span>
                <span className="font-mono font-bold text-valorant-cyan tracking-widest">
                  {showLink ? roomId : "•".repeat(roomId.length)}
                </span>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-montserrat font-bold uppercase tracking-wider text-white/80">
                Link de convite
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Input
                    type={showLink ? "text" : "password"}
                    value={shareUrl}
                    readOnly
                    autoComplete="off"
                    onFocus={(e) => e.target.select()}
                    aria-label="Link da sala"
                    className="bg-black/60 border-white/20 focus-visible:border-cyan-400 text-cyan-200 font-mono text-xs sm:text-sm tracking-wider pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLink((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors p-1 rounded-sm cursor-pointer"
                    title={showLink ? "Ocultar link da sala" : "Mostrar link da sala"}
                    aria-label={showLink ? "Ocultar link da sala" : "Mostrar link da sala"}
                  >
                    {showLink ? (
                      <EyeIcon className="w-4 h-4" />
                    ) : (
                      <EyeSlashIcon className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleCopy}
                  disabled={!shareUrl}
                  aria-label={copied ? "Link copiado" : "Copiar link"}
                  title={copied ? "Copiado" : "Copiar link"}
                  className={
                    copied
                      ? "border-valorant-green/60 bg-valorant-green/15 text-valorant-green hover:bg-valorant-green/20"
                      : ""
                  }
                >
                  {copied ? (
                    <CheckIcon className="w-4 h-4" />
                  ) : (
                    <ClipboardDocumentIcon className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 border-t border-white/10 pt-3">
              <Button
                variant={onGoToRoom ? "outline" : "default"}
                size="default"
                onClick={handleClose}
                disabled={loading}
              >
                Fechar
              </Button>
              {onGoToRoom && (
                <Button
                  variant="default"
                  size="default"
                  onClick={onGoToRoom}
                  disabled={loading}
                  loading={loading}
                >
                  Ir para sala
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
