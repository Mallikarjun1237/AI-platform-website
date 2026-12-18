import { useCallback, useEffect, useState } from "react";
import { soundEngine } from "./audio/soundEngine";
import { Navbar } from "./components/Navbar";
import { DemoPage } from "./pages/DemoPage";
import { LandingPage } from "./pages/LandingPage";
import { PALETTES, type JellyPalette } from "./theme";

export function App() {
  const [route, setRoute] = useState<"landing" | "demo">(() =>
    window.location.pathname.startsWith("/demo") ? "demo" : "landing"
  );
  const [demoPresetId, setDemoPresetId] = useState<string | undefined>(undefined);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [musicOn, setMusicOn] = useState(true);

  const applyPalette = useCallback((pal: JellyPalette) => {
    const root = document.documentElement;
    root.style.setProperty("--milk", pal.milk);
    root.style.setProperty("--ink", pal.ink);
    root.style.setProperty("--jelly", pal.jelly);
    root.style.setProperty("--word", pal.word);
  }, []);

  useEffect(() => {
    applyPalette(route === "demo" ? PALETTES.lime : PALETTES.lilac);
  }, [route, applyPalette]);

  useEffect(() => {
    const onPop = () => {
      setRoute(window.location.pathname.startsWith("/demo") ? "demo" : "landing");
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / max)));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function handleToggleSound() {
    const next = !soundOn;
    setSoundOn(next);
    soundEngine.setSoundEnabled(next, musicOn);
  }

  function handleToggleMusic() {
    const next = !musicOn;
    setMusicOn(next);
    soundEngine.toggleMusic(next);
  }

  function navigate(nextRoute: "landing" | "demo", sectionId?: string) {
    const targetPath = nextRoute === "demo" ? "/demo" : "/";
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, "", targetPath);
    }
    setRoute(nextRoute);
    if (nextRoute === "demo") {
      requestAnimationFrame(() => window.scrollTo(0, 0));
    } else if (sectionId) {
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
      }, 60);
    } else {
      requestAnimationFrame(() => window.scrollTo(0, 0));
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar
        route={route}
        onNavigate={navigate}
        scrollProgress={scrollProgress}
        soundOn={soundOn}
        musicOn={musicOn}
        onToggleSound={handleToggleSound}
        onToggleMusic={handleToggleMusic}
      />

      {route === "landing" ? (
        <LandingPage
          onActivePaletteChange={applyPalette}
          onOpenDemoPage={(presetId) => {
            setDemoPresetId(presetId);
            navigate("demo");
          }}
        />
      ) : (
        <DemoPage
          initialPresetId={demoPresetId}
          onBackHome={() => navigate("landing")}
        />
      )}
    </div>
  );
}
export default App;
