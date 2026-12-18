import { motion } from "framer-motion";
import { ArrowRight, Music, Play, Volume2, VolumeX } from "lucide-react";
import { SITE_CONFIG } from "../config";

interface Props {
  route: "landing" | "demo";
  onNavigate: (route: "landing" | "demo", sectionId?: string) => void;
  scrollProgress: number;
  soundOn: boolean;
  musicOn: boolean;
  onToggleSound: () => void;
  onToggleMusic: () => void;
}

export function Navbar({
  route,
  onNavigate,
  scrollProgress,
  soundOn,
  musicOn,
  onToggleSound,
  onToggleMusic,
}: Props) {
  return (
    <header className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[min(95vw,1040px)]">
      <div className="jelly-glass rounded-full px-3 sm:px-5 py-2 flex items-center justify-between gap-2 relative overflow-hidden">
        <button
          onClick={() => onNavigate("landing", "hero")}
          className="font-display text-lg sm:text-xl font-bold tracking-tight flex items-center gap-2 px-2 cursor-pointer"
        >
          <span
            className="w-3.5 h-3.5 rounded-full inline-block shadow-sm"
            style={{ backgroundColor: "var(--jelly)" }}
          />
          {SITE_CONFIG.brandName}
        </button>

        <nav className="hidden md:flex items-center gap-1 text-xs font-semibold">
          {[
            ["Lifecycle", "lifecycle"],
            ["Mini Demo", "demo-preview"],
            ["LAN Mesh", "mesh"],
            ["IT & Safety", "it-gate"],
            ["Ownership", "ownership"],
          ].map(([label, id]) => (
            <button
              key={id}
              onClick={() => onNavigate("landing", id)}
              className="px-3 py-1.5 rounded-full hover:bg-white/45 transition cursor-pointer"
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={onToggleSound}
            title={soundOn ? "Mute sound & music" : "Turn on playful jelly sounds & music"}
            className={`px-2.5 py-1.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1 transition cursor-pointer ${
              soundOn ? "bg-white/75" : "hover:bg-white/45"
            }`}
          >
            {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{soundOn ? "Sound On" : "Sound"}</span>
          </button>

          {soundOn && (
            <button
              onClick={onToggleMusic}
              title={musicOn ? "Pause background music" : "Play background music"}
              className={`p-2 rounded-full transition cursor-pointer ${
                musicOn ? "bg-white/75" : "opacity-60 hover:opacity-100"
              }`}
            >
              <Music className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            onClick={() => onNavigate(route === "demo" ? "landing" : "demo")}
            className="jelly-white-pill px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            {route === "demo" ? "Back Home" : "Play /demo"}
          </button>

          <motion.a
            whileTap={{ scale: 0.96 }}
            href={SITE_CONFIG.appUrl}
            className="jelly-dark-pill px-4 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5"
          >
            Get Started
            <ArrowRight className="w-3.5 h-3.5" />
          </motion.a>
        </div>

        <div
          className="absolute bottom-0 left-6 right-6 h-[2.5px] rounded-full opacity-35"
          style={{
            background: "var(--ink)",
            transform: `scaleX(${Math.max(0.05, scrollProgress)})`,
            transformOrigin: "left",
          }}
        />
      </div>
    </header>
  );
}
