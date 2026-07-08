import { useEffect, useState } from "react";

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [phase, setPhase] = useState<"enter" | "hold" | "exit">("enter");

  useEffect(() => {
    // enter: 0–400ms (fade+zoom in)
    // hold: 400ms–1100ms
    // exit: 1100ms–1500ms (fade out)
    const holdTimer = setTimeout(() => setPhase("hold"), 400);
    const exitTimer = setTimeout(() => setPhase("exit"), 1100);
    const doneTimer = setTimeout(() => onComplete(), 1500);

    return () => {
      clearTimeout(holdTimer);
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <div
      data-ocid="splash.panel"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        background:
          "radial-gradient(ellipse 90% 70% at 50% 50%, oklch(0.22 0.07 210) 0%, oklch(0.13 0.04 240) 55%, oklch(0.09 0.02 260) 100%)",
        opacity: phase === "exit" ? 0 : phase === "enter" ? 0 : 1,
        transition:
          phase === "exit"
            ? "opacity 0.4s ease-in"
            : phase === "hold"
              ? "opacity 0.4s ease-out"
              : "none",
        pointerEvents: phase === "exit" ? "none" : "auto",
      }}
    >
      {/* Ambient glow rings */}
      <div
        style={{
          position: "absolute",
          width: "480px",
          height: "480px",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, oklch(0.72 0.2 210 / 0.18) 0%, transparent 70%)",
          animation: "splashPulse 2s ease-in-out infinite",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: "300px",
          height: "300px",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, oklch(0.82 0.22 145 / 0.12) 0%, transparent 70%)",
          animation: "splashPulse 2s ease-in-out infinite",
          animationDelay: "0.3s",
        }}
      />

      {/* Logo container */}
      <div
        style={{
          transform: phase === "enter" ? "scale(0.82)" : "scale(1)",
          opacity: phase === "enter" ? 0 : 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "0",
          filter:
            phase === "hold" || phase === "exit"
              ? "drop-shadow(0 0 28px oklch(0.75 0.22 210 / 0.85)) drop-shadow(0 0 60px oklch(0.75 0.22 210 / 0.45)) brightness(1.25)"
              : "brightness(1)",
          transition:
            "transform 0.4s cubic-bezier(0.34, 1.3, 0.64, 1), opacity 0.4s ease-out, filter 0.5s ease-in-out",
        }}
      >
        <img
          src="/assets/generated/lxr-scoreboard-logo-transparent.dim_600x300.png"
          alt="VK Scoreboard"
          style={{
            width: "min(75vw, 320px)",
            height: "auto",
            display: "block",
            imageRendering: "crisp-edges",
          }}
          draggable={false}
        />
      </div>

      {/* Bottom tagline */}
      <div
        style={{
          marginTop: "28px",
          opacity: phase === "hold" ? 1 : 0,
          transform: phase === "hold" ? "translateY(0)" : "translateY(6px)",
          transition: "opacity 0.4s ease-out, transform 0.4s ease-out",
          fontFamily: "'Outfit', system-ui, sans-serif",
          fontSize: "12px",
          letterSpacing: "0.32em",
          textTransform: "uppercase",
          color: "oklch(0.85 0.1 210)",
          fontWeight: 600,
          textShadow: "0 0 16px oklch(0.72 0.2 210 / 0.7)",
        }}
      >
        CRICKET SCORING PLATFORM
      </div>

      <style>{`
        @keyframes splashPulse {
          0%, 100% { transform: scale(1); opacity: 0.7; }
          50% { transform: scale(1.12); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
