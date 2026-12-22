import { useNavigate } from "react-router-dom";
import { Button } from "../common/components/ui/button";

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <main className="flex flex-col items-center justify-center min-h-[100dvh] bg-black text-white font-prompt px-4 text-center">
      <h1 className="text-6xl sm:text-display font-montserrat font-black tracking-widest text-valorant-red mb-4">404</h1>
      <p className="text-base sm:text-body-lg text-valorant-light font-prompt mb-8">
        Página não encontrada
      </p>
      <Button
        variant="outline"
        size="default"
        onClick={() => navigate("/")}
      >
        Voltar ao início
      </Button>
    </main>
  );
}
