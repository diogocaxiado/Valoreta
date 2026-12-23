import type { CSSProperties } from "react";
import type { ThemeId } from "./themes";

const SNOWFLAKES = Array.from({ length: 28 }, (_, index) => ({
  id: index,
  left: `${(index * 3.7 + (index % 5) * 4) % 98}%`,
  size: 3 + (index % 4) * 1.5,
  duration: `${8 + (index % 6) * 1.8}s`,
  delay: `-${(index * 0.9) % 10}s`,
  drift: `${(index % 2 === 0 ? 1 : -1) * (12 + (index % 4) * 8)}px`,
  opacity: 0.35 + (index % 4) * 0.14,
}));

const FAIRY_LIGHTS = Array.from({ length: 18 }, (_, index) => {
  const palette = ["#ea1f36", "#fbd131", "#1eb866"];
  return {
    id: index,
    color: palette[index % palette.length],
    duration: `${1.8 + (index % 4) * 0.5}s`,
    delay: `${(index % 5) * 0.35}s`,
  };
});

const EMBERS = Array.from({ length: 16 }, (_, index) => ({
  id: index,
  left: `${(index * 6.3 + 3) % 96}%`,
  size: 2.5 + (index % 3) * 1.5,
  duration: `${7 + (index % 5) * 1.6}s`,
  delay: `-${(index * 1.1) % 8}s`,
  drift: `${(index % 2 === 0 ? -1 : 1) * (10 + (index % 3) * 8)}px`,
}));

interface ThemeEffectsProps {
  themeId: ThemeId;
}

export function ThemeEffects({ themeId }: ThemeEffectsProps) {
  if (themeId === "valorant") {
    return null;
  }

  if (themeId === "christmas") {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-[5] overflow-hidden select-none"
      >
        {/* Brilho natalino sutil nas bordas */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 12% 10%, rgba(234, 31, 54, 0.12), transparent 42%), radial-gradient(circle at 88% 12%, rgba(30, 184, 102, 0.10), transparent 42%), radial-gradient(circle at 50% 100%, rgba(251, 209, 49, 0.08), transparent 48%)",
          }}
        />

        {/* Luzinhas discretas no topo */}
        <div className="hidden sm:flex items-center justify-between w-full px-6 pt-1 opacity-75">
          {FAIRY_LIGHTS.map((light) => (
            <span
              key={light.id}
              className="w-1.5 h-1.5 rounded-full animate-theme-twinkle"
              style={
                {
                  backgroundColor: light.color,
                  boxShadow: `0 0 8px ${light.color}`,
                  "--twinkle-duration": light.duration,
                  "--twinkle-delay": light.delay,
                } as CSSProperties
              }
            />
          ))}
        </div>

        {/* Neve caindo suavemente */}
        {SNOWFLAKES.map((flake) => (
          <span
            key={flake.id}
            className="absolute top-0 rounded-full bg-white animate-theme-snow"
            style={
              {
                left: flake.left,
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                opacity: flake.opacity,
                boxShadow: "0 0 6px rgba(255, 255, 255, 0.65)",
                "--snow-duration": flake.duration,
                "--snow-delay": flake.delay,
                "--snow-drift": flake.drift,
              } as CSSProperties
            }
          />
        ))}
      </div>
    );
  }

  if (themeId === "cyberpunk") {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-[5] overflow-hidden select-none"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 15% 15%, rgba(244, 63, 151, 0.14), transparent 45%), radial-gradient(circle at 85% 20%, rgba(168, 85, 247, 0.14), transparent 45%)",
          }}
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[5] overflow-hidden select-none"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 100%, rgba(234, 179, 8, 0.14), transparent 50%), radial-gradient(circle at 85% 10%, rgba(249, 115, 22, 0.10), transparent 40%)",
        }}
      />

      {EMBERS.map((ember) => (
        <span
          key={ember.id}
          className="absolute top-0 rounded-full bg-amber-300 animate-theme-ember"
          style={
            {
              left: ember.left,
              width: `${ember.size}px`,
              height: `${ember.size}px`,
              boxShadow: "0 0 8px rgba(251, 191, 36, 0.75)",
              "--ember-duration": ember.duration,
              "--ember-delay": ember.delay,
              "--ember-drift": ember.drift,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
