import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Coins,
  Cpu,
  Database,
  FileCheck2,
  Laptop,
  Lock,
  Play,
  RotateCcw,
  ServerOff,
  ShieldCheck,
  Sparkles,
  WifiOff,
} from "lucide-react";
import { soundEngine } from "../audio/soundEngine";
import { BlobWipe } from "../components/BlobWipe";
import { JellyCanvas } from "../components/JellyCanvas";
import { JellyHeading, JellyWordmark } from "../components/JellyText";
import { SITE_CONFIG } from "../config";
import { DEMO_AGENT_PRESETS } from "../data/demoAgents";
import {
  HERO_PERSONAS,
  PALETTES,
  matchCustomPersona,
  type HeroPersona,
  type JellyPalette,
  type JellyShape,
} from "../theme";

interface Props {
  onOpenDemoPage: (presetId?: string) => void;
  onActivePaletteChange: (palette: JellyPalette) => void;
}

type SectionKey =
  | "hero"
  | "lifecycle"
  | "demo-preview"
  | "demo-agents"
  | "mesh"
  | "sovereign"
  | "it-gate"
  | "ownership"
  | "launch";

const LIFECYCLE_STEPS: Array<{
  num: string;
  title: string;
  headline: string;
  desc: string;
  pill: string;
  shape: JellyShape;
}> = [
  {
    num: "01",
    title: "Think",
    headline: "Start with a plain office problem.",
    desc: "Any team lead picks what they need—checking vendor bills against POs, screening loan KYC folders, or answering staff HR policies. No coding degree needed.",
    pill: "Problem: Check 500 monthly invoices against PO limits",
    shape: "orb",
  },
  {
    num: "02",
    title: "Create",
    headline: "Build with Guided Steps or Visual Jelly Blocks.",
    desc: "Pick an editable starter blueprint or snap blocks together: Watch Folder -> Read PDFs -> Exact Excel Math -> Human Approval. Unfinished builds auto-save anytime.",
    pill: "Builder: 4-Step Wizard + Visual Flow Canvas",
    shape: "auditor",
  },
  {
    num: "03",
    title: "Analyze",
    headline: "Zero guessed math. Every claim cited.",
    desc: "PDFs and scans keep exact page numbers. Spreadsheets load into local DuckDB tables for exact read-only SQL sums and filters—never approximated by vector guessing.",
    pill: "Output: Exact ₹53,100 vs ₹48,000 PO limit [INV-441, p.2]",
    shape: "chart",
  },
  {
    num: "04",
    title: "Feedback & Revise",
    headline: "Tweak rules and time-travel roll back.",
    desc: "Team members flag edge cases, adjust instructions in plain English, and test immediately. Liked yesterday's version better? Roll back 1, 3, or N stages in one click.",
    pill: "Versioning: v1 -> v2 -> 1-Click Rollback",
    shape: "split",
  },
  {
    num: "05",
    title: "IT Gate & Deploy",
    headline: "IT checks safety before staff use it daily.",
    desc: "Before any agent enters production, it passes automated air-gap, RAM, RBAC, and prompt-injection checks—then your IT officer certifies it for daily office work.",
    pill: "Cleared: IT Security Hash Issued + Audit Logged",
    shape: "check",
  },
];

const FAQS = [
  {
    q: "Do you build custom AI agents for us, or do we build our own?",
    a: "You build, customize, and own your own agents. AgentsAtMe gives your staff an easy no-code studio, starter blueprints, local PDF/Excel engines, LAN pooling, and safety checks—just like Shopify gives you the store builder while you own your store.",
  },
  {
    q: "How much money does our office save compared to cloud AI tools or buying GPU servers?",
    a: "You eliminate two huge ongoing costs at once: ₹0 external per-token or per-seat cloud API bills (processing 500 or 20,000 pages a month locally costs the same), and zero ₹6L–₹12L dedicated AI server purchase upfront—because AgentsAtMe pools spare CPU and RAM from idle office laptops and desktops you already own.",
  },
  {
    q: "What happens if there is no single heavy server—can any PC use the pool?",
    a: "Yes. Any authorized computer on your office LAN can submit a job and draw on idle power from paired laptops and desktops. Every node runs a lightweight daemon with automatic pause/idle rules so nobody's daily work slows down.",
  },
  {
    q: "What happens if a colleague closes their laptop mid-job?",
    a: "Every task runs under a 15-second lease heartbeat. If a laptop sleeps, disconnects, or shuts down halfway through a PDF batch, the unfinished chunk is automatically reassigned to another idle machine—your job never fails.",
  },
  {
    q: "How do we know data truly never leaves our building?",
    a: "All documents, DuckDB tables, embeddings, audit logs, and quantized local models run strictly on your drives and internal LAN. Air-Gap mode enforces zero outbound DNS/HTTP calls, and IT can inspect the automated pre-flight check and compliance bundle anytime.",
  },
  {
    q: "Why doesn't spreadsheet math hallucinate here?",
    a: "Most AI tools shove Excel/CSV rows into text chunks and ask an LLM to guess sums. AgentsAtMe loads spreadsheets into isolated local DuckDB SQL tables and runs validated read-only SELECT queries for exact totals, variances, and anomalies.",
  },
  {
    q: "Who is legally and operationally responsible for the agents created?",
    a: "Your organization retains 100% ownership of your files, prompts, and agents—and your builders + internal IT approver hold clear operational accountability (logged in tamper-evident hash-chained audit trails and acceptance certificates).",
  },
];

export function LandingPage({ onOpenDemoPage, onActivePaletteChange }: Props) {
  const [activeSection, setActiveSection] = useState<SectionKey>("hero");
  const [personaIdx, setPersonaIdx] = useState(0);
  const [customPersona, setCustomPersona] = useState<HeroPersona | null>(null);
  const [roleInput, setRoleInput] = useState("");
  const [poolPcs, setPoolPcs] = useState(4);
  const [monthlyPages, setMonthlyPages] = useState(5000);
  const [wipeKey, setWipeKey] = useState(0);
  const [wipeColor, setWipeColor] = useState(PALETTES.lilac.milk);

  const [lifecycleIdx, setLifecycleIdx] = useState(0);

  // Interactive LAN Mesh Simulator
  const [nodes, setNodes] = useState([
    { id: "n1", name: "Accounts Laptop", ram: "8 GB", state: "idle" as "idle" | "working" | "sleeping", task: "Ready" },
    { id: "n2", name: "Reception PC", ram: "8 GB", state: "idle" as "idle" | "working" | "sleeping", task: "Ready" },
    { id: "n3", name: "Partner Laptop", ram: "16 GB", state: "idle" as "idle" | "working" | "sleeping", task: "Ready" },
    { id: "n4", name: "Office Mini-PC", ram: "32 GB", state: "idle" as "idle" | "working" | "sleeping", task: "Ready" },
  ]);
  const [meshLog, setMeshLog] = useState("Click 'Split Heavy Job' to watch jelly droplets fly to awake PCs.");
  const [splitBurstKey, setSplitBurstKey] = useState(0);

  // Zero-Egress Shield test
  const [leakAttempted, setLeakAttempted] = useState<"idle" | "blocked" | "local">("idle");

  // Interactive IT Approval Card
  const [itPhase, setItPhase] = useState<"ready" | "scanning" | "approved" | "held">("ready");

  // FAQ accordion
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Footer selector
  const [footerRole, setFooterRole] = useState("finance");

  const activeHero = customPersona || HERO_PERSONAS[personaIdx];

  useEffect(() => {
    if (customPersona) return;
    const timer = setInterval(() => {
      setPersonaIdx((prev) => (prev + 1) % HERO_PERSONAS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [customPersona]);

  const sectionRefs = useRef<Record<SectionKey, HTMLElement | null>>({
    hero: null,
    lifecycle: null,
    "demo-preview": null,
    "demo-agents": null,
    mesh: null,
    sovereign: null,
    "it-gate": null,
    ownership: null,
    launch: null,
  });

  useEffect(() => {
    const paletteMap: Record<SectionKey, JellyPalette> = {
      hero: activeHero.palette,
      lifecycle: PALETTES.peach,
      "demo-preview": PALETTES.lime,
      "demo-agents": PALETTES.lime,
      mesh: PALETTES.sky,
      sovereign: PALETTES.mint,
      "it-gate": PALETTES.lilac,
      ownership: PALETTES.orange,
      launch: PALETTES.pink,
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const key = entry.target.id as SectionKey;
            setActiveSection(key);
            const pal = paletteMap[key];
            if (pal) onActivePaletteChange(pal);
          }
        }
      },
      { threshold: 0.4 }
    );

    Object.values(sectionRefs.current).forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [activeHero, onActivePaletteChange]);

  // Choreograph the ONE persistent 3D Jelly across the full page (Center -> Right -> Left -> Right -> Left -> Right -> Left -> Center)
  function getJellyStage(): { x: number; y: number; scale: number; shape: JellyShape; color: string } {
    switch (activeSection) {
      case "lifecycle":
        return {
          x: 2.35,
          y: 0.05,
          scale: 0.94,
          shape: LIFECYCLE_STEPS[lifecycleIdx].shape,
          color: PALETTES.peach.jelly,
        };
      case "demo-preview":
        return { x: -2.35, y: 0.05, scale: 0.88, shape: "chart", color: PALETTES.lime.jelly };
      case "demo-agents":
        return { x: -2.35, y: 0.05, scale: 0.88, shape: "chart", color: PALETTES.lime.jelly };
      case "mesh":
        return { x: 2.55, y: 0.05, scale: 0.8, shape: "split", color: PALETTES.sky.jelly };
      case "sovereign":
        return { x: -2.4, y: 0.05, scale: 0.9, shape: "shield", color: PALETTES.mint.jelly };
      case "it-gate":
        return {
          x: 2.4,
          y: 0.05,
          scale: 0.9,
          shape: itPhase === "approved" ? "check" : "shield",
          color: itPhase === "approved" ? "#10B981" : PALETTES.lilac.jelly,
        };
      case "ownership":
        return { x: -2.4, y: 0.05, scale: 0.9, shape: "question", color: PALETTES.orange.jelly };
      case "launch":
        return { x: 0, y: -0.22, scale: 0.82, shape: "orb", color: PALETTES.pink.jelly };
      case "hero":
      default:
        return {
          x: 0,
          y: -0.56,
          scale: 0.78,
          shape: activeHero.shape,
          color: activeHero.palette.jelly,
        };
    }
  }

  const stage = getJellyStage();

  function handleSwapRole(e: React.FormEvent) {
    e.preventDefault();
    const next = matchCustomPersona(roleInput || "Invoice Auditor");
    setCustomPersona(next);
    setWipeColor(next.palette.milk);
    setWipeKey((k) => k + 1);
    onActivePaletteChange(next.palette);
    soundEngine.playMorphChord();
  }

  function selectHeroPreset(idx: number) {
    setCustomPersona(null);
    setPersonaIdx(idx);
    const pal = HERO_PERSONAS[idx].palette;
    setWipeColor(pal.milk);
    setWipeKey((k) => k + 1);
    onActivePaletteChange(pal);
    soundEngine.playMorphChord();
  }

  function runLanSplitDemo() {
    const awakeIds = nodes.filter((n) => n.state !== "sleeping").map((n) => n.id);
    if (awakeIds.length === 0) {
      soundEngine.playShieldBounce();
      setMeshLog("All peer PCs are paused for staff work — wake at least 1 PC to split work over LAN.");
      return;
    }

    soundEngine.playSplitPop();
    setSplitBurstKey((k) => k + 1);
    const taskQueues = ["OCR_PAGE (1-40)", "EMBED_BATCH", "DUCKDB_QUERY", "LLM_SUMMARY"];
    const assignedLabels = new Map<string, string[]>();
    taskQueues.forEach((task, idx) => {
      const targetId = awakeIds[idx % awakeIds.length];
      const existing = assignedLabels.get(targetId) || [];
      assignedLabels.set(targetId, [...existing, task]);
    });

    setNodes((prev) =>
      prev.map((n) => {
        if (n.state === "sleeping") return n;
        const jobList = assignedLabels.get(n.id) || [];
        return { ...n, state: "working", task: jobList.join(" + ") };
      })
    );
    setMeshLog(
      `Split 4 isolated tasks across ${awakeIds.length} awake LAN PC${awakeIds.length > 1 ? "s" : ""} — 0 KB left your building.`
    );
    setTimeout(() => {
      setNodes((prev) =>
        prev.map((n) => (n.state === "sleeping" ? n : { ...n, state: "idle", task: "Merged ✓" }))
      );
      setMeshLog(
        `Done inside your office: all ${awakeIds.length} peer chunks merged locally with ₹0 external cloud API cost!`
      );
      soundEngine.playMorphChord();
    }, 1700);
  }

  function toggleNodeSleep(id: string) {
    soundEngine.playPop(310);
    setNodes((prev) =>
      prev.map((n) => {
        if (n.id !== id) return n;
        const nextSleep = n.state !== "sleeping";
        return {
          ...n,
          state: nextSleep ? "sleeping" : "idle",
          task: nextSleep ? "Sleeping (auto-reassigned)" : "Back Online",
        };
      })
    );
    setMeshLog("Node slept! 15s heartbeat automatically shifts its droplet to awake idle PCs.");
  }

  return (
    <div className="relative">
      <BlobWipe wipeKey={wipeKey} color={wipeColor} />

      {/* ONE PERSISTENT FULL-VIEWPORT 3D JELLY CHARACTER THAT SCROLLS & TRAVELS LEFT/RIGHT */}
      <div className="fixed inset-0 z-10 pointer-events-none">
        <JellyCanvas
          fullScreen
          jellyColor={stage.color}
          shape={stage.shape}
          targetX={stage.x}
          targetY={stage.y}
          targetScale={stage.scale}
          splitBurstKey={splitBurstKey}
          className="w-full h-full"
        />
      </div>

      {/* HERO SECTION (CENTER STAGE) */}
      <section
        id="hero"
        ref={(el) => { sectionRefs.current.hero = el; }}
        className="min-h-screen pt-24 pb-12 px-4 flex flex-col items-center justify-between text-center relative select-none"
      >
        <div className="max-w-3xl mx-auto relative z-20">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full jelly-glass text-xs font-bold mb-4"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Private No-Code AI Platform • Built & Owned By Your Team
          </motion.div>

          <JellyHeading
            text="What do you want your private AI team to be?"
            as="h1"
            className="font-display text-4xl sm:text-6xl font-bold leading-[1.06] tracking-tight"
          />

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-sm sm:text-base mt-3 max-w-2xl mx-auto font-medium opacity-85"
          >
            {SITE_CONFIG.brandName} gives your business the playground to build, test, and run your own AI agents on your own computers—never leaving the building.
          </motion.p>
        </div>

        {/* Center open stage for the 3D Jelly + giant animated wordmark behind it */}
        <div className="relative w-full max-w-5xl mx-auto h-[290px] sm:h-[320px] flex items-center justify-center z-0">
          <JellyWordmark
            word={activeHero.word}
            className="text-[16vw] sm:text-[138px] text-center"
          />
        </div>

        {/* Hero Interactive Bar */}
        <div className="w-full max-w-2xl mx-auto relative z-20 space-y-3.5">
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full jelly-glass text-xs font-bold mx-auto"
          >
            <Sparkles className="w-3.5 h-3.5 opacity-80 shrink-0" />
            <span>
              Try dragging &amp; pulling the playful 3D jelly above — it splits as workers!
            </span>
          </motion.div>

          <form
            onSubmit={handleSwapRole}
            className="jelly-dark-pill rounded-full p-2 pl-5 flex items-center gap-2"
          >
            <span className="text-xs sm:text-sm font-semibold opacity-85 shrink-0">Build me a</span>
            <input
              value={roleInput}
              onChange={(e) => setRoleInput(e.target.value)}
              placeholder={activeHero.word.toLowerCase()}
              className="flex-1 min-w-0 bg-transparent text-white placeholder-white/50 font-display text-lg sm:text-xl font-bold focus:outline-none"
            />
            <button
              type="submit"
              className="jelly-white-pill px-5 py-2 rounded-full text-xs sm:text-sm font-bold cursor-pointer shrink-0"
            >
              Morph
            </button>
          </form>

          <p className="text-xs sm:text-sm font-semibold opacity-90">{activeHero.caption}</p>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {HERO_PERSONAS.map((p, idx) => (
              <motion.button
                key={p.role}
                whileHover={{ scale: 1.07, y: -2 }}
                whileTap={{ scaleX: 1.12, scaleY: 0.88 }}
                onClick={() => selectHeroPreset(idx)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  !customPersona && personaIdx === idx
                    ? "jelly-dark-pill"
                    : "jelly-glass hover:bg-white/55"
                }`}
              >
                {p.word}
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 1: LIFECYCLE ON LEFT, JELLY ON RIGHT */}
      <section
        id="lifecycle"
        ref={(el) => { sectionRefs.current.lifecycle = el; }}
        className="min-h-[85vh] py-24 px-4 flex items-center"
      >
        <div className="max-w-6xl mx-auto w-full grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 relative z-20 space-y-6">
            <div>
              <span className="inline-block px-3.5 py-1 rounded-full jelly-glass text-xs font-bold mb-3">
                End-to-End Agent Journey
              </span>
              <JellyHeading
                text="From rough idea to IT-approved daily workflow."
                as="h2"
                className="font-display text-4xl sm:text-5xl font-bold leading-tight"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {LIFECYCLE_STEPS.map((st, idx) => {
                const active = idx === lifecycleIdx;
                return (
                  <motion.button
                    key={st.num}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scaleX: 1.1, scaleY: 0.9 }}
                    onClick={() => {
                      setLifecycleIdx(idx);
                      soundEngine.playPop(360 + idx * 50);
                    }}
                    className={`px-3.5 py-2 rounded-full text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 ${
                      active ? "jelly-dark-pill" : "jelly-glass hover:bg-white/50"
                    }`}
                  >
                    <span>{st.num}</span>
                    <span>{st.title}</span>
                  </motion.button>
                );
              })}
            </div>

            <motion.div
              key={lifecycleIdx}
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className="jelly-glass rounded-[32px] p-7 space-y-4"
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="px-3 py-1 rounded-full bg-white/75">
                  Stage {LIFECYCLE_STEPS[lifecycleIdx].num} of 05
                </span>
                <span className="opacity-80">Auto-Save + Time-Travel Versioning</span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-bold">
                {LIFECYCLE_STEPS[lifecycleIdx].title}: {LIFECYCLE_STEPS[lifecycleIdx].headline}
              </h3>

              <p className="text-sm leading-relaxed font-medium opacity-90">
                {LIFECYCLE_STEPS[lifecycleIdx].desc}
              </p>

              <div className="p-3.5 rounded-2xl bg-white/80 text-xs sm:text-sm font-bold flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                {LIFECYCLE_STEPS[lifecycleIdx].pill}
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  onClick={() => {
                    setLifecycleIdx((i) => (i + 1) % LIFECYCLE_STEPS.length);
                    soundEngine.playPop(460);
                  }}
                  className="jelly-dark-pill px-5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  Next Stage
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onOpenDemoPage()}
                  className="jelly-white-pill px-5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  Try Building One in /demo
                </button>
              </div>
            </motion.div>
          </div>

          <div className="lg:col-span-5 min-h-[240px]" />
        </div>
      </section>

      {/* SECTION 2: JELLY ON LEFT, PLAIN-ENGLISH NO-CODE BUILDER ON RIGHT */}
      <section
        id="demo-preview"
        ref={(el) => { sectionRefs.current["demo-preview"] = el; }}
        className="min-h-[85vh] py-24 px-4 flex items-center"
      >
        <div className="max-w-6xl mx-auto w-full grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-4 min-h-[220px]" />

          <div className="lg:col-span-8 relative z-20 space-y-6">
            <div>
              <span className="inline-block px-3.5 py-1 rounded-full jelly-glass text-xs font-bold mb-3">
                No-Code Agent Builder
              </span>
              <JellyHeading
                text="Architect autonomous office workflows in plain language."
                as="h2"
                className="font-display text-4xl sm:text-5xl font-bold leading-tight"
              />
              <p className="text-sm sm:text-base font-medium opacity-85 leading-relaxed mt-4 max-w-2xl">
                Your non-technical teams do not need to learn programming. They describe the work in everyday language, attach the files and tools the agent needs, then test and refine it in a guided visual builder.
              </p>
            </div>

            <div className="grid sm:grid-cols-3 gap-2.5">
              <div className="jelly-glass rounded-3xl p-4 space-y-2">
                <div className="w-8 h-8 rounded-full jelly-dark-pill flex items-center justify-center text-xs font-bold">
                  01
                </div>
                <h3 className="font-display text-lg font-bold">Describe the job</h3>
                <p className="text-xs opacity-80 leading-relaxed">
                  Write what you want in normal words—no code, syntax, or technical setup.
                </p>
              </div>
              <div className="jelly-glass rounded-3xl p-4 space-y-2">
                <div className="w-8 h-8 rounded-full jelly-dark-pill flex items-center justify-center text-xs font-bold">
                  02
                </div>
                <h3 className="font-display text-lg font-bold">Add your inputs</h3>
                <p className="text-xs opacity-80 leading-relaxed">
                  Connect PDFs, Excel sheets, folders, rules, and approvals your team already uses.
                </p>
              </div>
              <div className="jelly-glass rounded-3xl p-4 space-y-2">
                <div className="w-8 h-8 rounded-full jelly-dark-pill flex items-center justify-center text-xs font-bold">
                  03
                </div>
                <h3 className="font-display text-lg font-bold">Test and improve</h3>
                <p className="text-xs opacity-80 leading-relaxed">
                  Run the agent, review every result, and change the instructions in plain English anytime.
                </p>
              </div>
            </div>

            <div className="jelly-glass rounded-[32px] p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider opacity-75">
                <Sparkles className="w-4 h-4" />
                Example agent brief
              </div>
              <div className="bg-white/85 rounded-2xl p-4 sm:p-5">
                <p className="font-display text-lg sm:text-xl font-bold leading-relaxed">
                  “Check every invoice against its purchase order, flag any amount above the approved limit, and ask an accountant to approve exceptions.”
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {["No programming", "Guided visual steps", "Editable anytime", "IT-approved before launch"].map((label) => (
                  <span key={label} className="px-3 py-1.5 rounded-full bg-white/75 text-xs font-bold">
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2B: SHORT READY-MADE AGENT PICKS */}
      <section
        id="demo-agents"
        ref={(el) => { sectionRefs.current["demo-agents"] = el; }}
        className="min-h-[70vh] py-20 px-4 flex items-center"
      >
        <div className="max-w-6xl mx-auto w-full grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-4 min-h-[200px]" />

          <div className="lg:col-span-8 relative z-20 space-y-5">
            <div>
              <span className="inline-block px-3.5 py-1 rounded-full jelly-glass text-xs font-bold mb-3">
                Ready-Made Agent Examples
              </span>
              <JellyHeading
                text="Not sure where to start? Try one of these."
                as="h2"
                className="font-display text-4xl sm:text-5xl font-bold leading-tight"
              />
              <p className="text-sm sm:text-base font-medium opacity-85 leading-relaxed mt-3">
                Pick a ready-made agent, explore it with safe sample data, and see how a plain-English workflow works before building your own.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-2.5">
              {DEMO_AGENT_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => onOpenDemoPage(preset.id)}
                  className="jelly-glass hover:bg-white/55 transition text-left p-4 rounded-3xl cursor-pointer"
                >
                  <div className="text-[10px] uppercase tracking-wider font-bold opacity-75">
                    {preset.category}
                  </div>
                  <div className="font-display text-lg font-bold mt-0.5">{preset.name}</div>
                  <div className="text-xs opacity-80 mt-1">{preset.tagline}</div>
                  <div className="text-xs font-bold inline-flex items-center gap-1 mt-3">
                    Try this agent
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: LAN DISTRIBUTED MESH & COST SAVINGS ON LEFT, SPLITTING 3D JELLY ON RIGHT */}
      <section
        id="mesh"
        ref={(el) => { sectionRefs.current.mesh = el; }}
        className="min-h-[90vh] py-20 px-4 flex items-center"
      >
        <div className="max-w-6xl mx-auto w-full grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 relative z-20 space-y-4">
            <span className="inline-block px-3.5 py-1 rounded-full jelly-glass text-xs font-bold">
              Peer LAN Compute Pool • Save Hardware & Cloud AI Bills
            </span>
            <JellyHeading
              text="Skip expensive GPU servers & cloud bills. Pool the PCs you already own."
              as="h2"
              className="font-display text-3xl sm:text-5xl font-bold leading-tight"
            />
            <p className="text-sm sm:text-base font-medium opacity-85 leading-relaxed">
              Cloud AI tools charge monthly per seat and per page while sending confidential files outside your office—and private servers cost lakhs upfront. Instead, any authorized PC in your office splits heavy batches into isolated tasks across idle laptops over local Wi-Fi/LAN, keeping 100% of your data and processing inside your building.
            </p>

            {/* 3 Clear Pillars: Why Customer Saves Money & How Task Splitting Works */}
            <div className="grid sm:grid-cols-3 gap-2.5">
              <div className="jelly-glass rounded-2xl p-3.5 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-extrabold">
                  <ServerOff className="w-4 h-4 shrink-0" />
                  <span>₹0 GPU Server Cost</span>
                </div>
                <p className="text-[11px] opacity-85 leading-snug">
                  Avoid ₹6L–₹12L AI servers by pooling spare CPU/RAM from existing Windows, Mac & Linux office PCs.
                </p>
              </div>
              <div className="jelly-glass rounded-2xl p-3.5 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-extrabold">
                  <Coins className="w-4 h-4 shrink-0" />
                  <span>₹0 Per-Token Bills</span>
                </div>
                <p className="text-[11px] opacity-85 leading-snug">
                  Process 500 or 30,000 pages a month locally with predictable licensing—zero metered cloud API bills.
                </p>
              </div>
              <div className="jelly-glass rounded-2xl p-3.5 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-extrabold">
                  <Cpu className="w-4 h-4 shrink-0" />
                  <span>Smart Task Splitting</span>
                </div>
                <p className="text-[11px] opacity-85 leading-snug">
                  Splits whole tasks (OCR, Embeddings, SQL, Summary, ML Training), pauses when staff works, and reconnects automatically.
                </p>
              </div>
            </div>

            {/* Interactive Office Savings Estimator */}
            {/* <div className="jelly-glass rounded-[28px] p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold">See What Your Office Saves Every Month</span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/75 text-[10px] font-bold">
                  100% On-Premise LAN
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 text-[11px]">
                <div className="space-y-1.5">
                  <div className="font-bold opacity-85">Existing Office PCs Pooled:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {[2, 4, 8, 12].map((count) => (
                      <button
                        key={count}
                        onClick={() => {
                          soundEngine.playPop(340);
                          setPoolPcs(count);
                        }}
                        className={`px-2.5 py-1 rounded-full font-bold cursor-pointer transition ${
                          poolPcs === count ? "jelly-dark-pill" : "bg-white/65 hover:bg-white"
                        }`}
                      >
                        {count} PCs
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="font-bold opacity-85">Pages & Rows Processed / Month:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {[1000, 5000, 15000, 30000].map((pages) => (
                      <button
                        key={pages}
                        onClick={() => {
                          soundEngine.playPop(380);
                          setMonthlyPages(pages);
                        }}
                        className={`px-2.5 py-1 rounded-full font-bold cursor-pointer transition ${
                          monthlyPages === pages ? "jelly-dark-pill" : "bg-white/65 hover:bg-white"
                        }`}
                      >
                        {(pages / 1000).toFixed(0)}k
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-2.5 pt-1">
                <div className="rounded-2xl bg-white/80 px-3 py-2.5">
                  <div className="text-[10px] font-bold opacity-70">Batch Speedup</div>
                  <div className="font-display text-lg font-extrabold">
                    ~{Math.max(1.8, Number((poolPcs * 0.85).toFixed(1)))}x faster
                  </div>
                  <div className="text-[10px] opacity-80">
                    ~{Math.ceil(monthlyPages / poolPcs).toLocaleString()} pages / PC
                  </div>
                </div>

                <div className="rounded-2xl bg-white/80 px-3 py-2.5">
                  <div className="text-[10px] font-bold opacity-70">Cloud AI Token Bill</div>
                  <div className="font-display text-lg font-extrabold text-emerald-700">₹0 / mo</div>
                  <div className="text-[10px] opacity-80">
                    Saves ~₹{(poolPcs * 1650 + monthlyPages * 3).toLocaleString()}/mo*
                  </div>
                </div>

                <div className="rounded-2xl bg-white/80 px-3 py-2.5">
                  <div className="text-[10px] font-bold opacity-70">Upfront AI Server</div>
                  <div className="font-display text-lg font-extrabold">₹0 bought</div>
                  <div className="text-[10px] opacity-80">Uses current office LAN PCs</div>
                </div>
              </div>

              <div className="text-[10px] opacity-75">
                *Illustrative comparison vs per-seat cloud SaaS (~₹1,650/user) + metered document APIs. Every byte stays on your drives.
              </div>
            </div> */}

            {/* Interactive Office LAN Simulator */}
            <div className="jelly-glass rounded-[28px] p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                <div>
                  <span>Interactive Office LAN Simulator</span>
                  <span className="ml-2 text-[10px] font-semibold opacity-75">
                    Try clicking Sleep on a laptop before splitting
                  </span>
                </div>
                <button
                  onClick={runLanSplitDemo}
                  className="jelly-dark-pill px-4 py-2 rounded-full text-xs font-bold cursor-pointer"
                >
                  Split Heavy Job Across Pool
                </button>
              </div>
              <div className="text-xs font-semibold opacity-85">{meshLog}</div>

              <div className="grid sm:grid-cols-2 gap-2.5">
                {nodes.map((node) => (
                  <motion.div
                    key={node.id}
                    animate={{ scale: node.state === "working" ? 1.03 : 1 }}
                    className={`p-3 rounded-2xl border flex items-center justify-between gap-2 ${
                      node.state === "working"
                        ? "bg-white border-white shadow-md"
                        : node.state === "sleeping"
                          ? "bg-white/30 border-white/40 opacity-65"
                          : "bg-white/80 border-white"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Laptop className="w-5 h-5 shrink-0" />
                      <div className="min-w-0">
                        <div className="font-bold text-xs truncate">{node.name}</div>
                        <div className="text-[11px] opacity-75 truncate">
                          {node.ram} • {node.task}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleNodeSleep(node.id)}
                      className="px-2.5 py-1 rounded-full bg-black/10 hover:bg-black/20 text-[10px] font-bold shrink-0 cursor-pointer"
                    >
                      {node.state === "sleeping" ? "Wake" : "Sleep"}
                    </button>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 min-h-[260px]" />
        </div>
      </section>

      {/* SECTION 4: SHIELD JELLY ON LEFT, ZERO-EGRESS FIREWALL ON RIGHT */}
      <section
        id="sovereign"
        ref={(el) => { sectionRefs.current.sovereign = el; }}
        className="min-h-[85vh] py-24 px-4 flex items-center"
      >
        <div className="max-w-6xl mx-auto w-full grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 min-h-[240px]" />

          <div className="lg:col-span-7 relative z-20 jelly-glass rounded-[36px] p-7 sm:p-10 space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/75 text-xs font-bold">
              <WifiOff className="w-3.5 h-3.5" />
              Zero Cloud Data Leakage • Sustainable Hardware Reuse
            </span>
            <JellyHeading
              text="Your data never leaves the building."
              as="h2"
              className="font-display text-4xl sm:text-5xl font-bold leading-tight"
            />
            <p className="text-sm sm:text-base font-medium opacity-85 leading-relaxed">
              Every PDF, customer ID, spreadsheet, and local AI inference stays on your own drives inside your LAN. Department walls stop HR from seeing Finance, and zero external API bills mean predictable costs forever.
            </p>

            <div className="flex flex-wrap gap-2.5">
              <button
                onClick={() => {
                  setLeakAttempted("blocked");
                  soundEngine.playShieldBounce();
                }}
                className="jelly-dark-pill px-4 py-2 rounded-full text-xs font-bold cursor-pointer"
              >
                Test External Cloud Leak
              </button>
              <button
                onClick={() => {
                  setLeakAttempted("local");
                  soundEngine.playMorphChord();
                }}
                className="jelly-white-pill px-4 py-2 rounded-full text-xs font-bold cursor-pointer"
              >
                Run Inside Local LAN
              </button>
            </div>

            <div className="bg-white/85 rounded-3xl p-5 space-y-3">
              <div className="flex items-center gap-2 font-bold text-sm">
                <Lock className="w-4 h-4" />
                Building Air-Gap Firewall Test
              </div>
              <div className="p-3.5 rounded-2xl bg-black/5 text-xs sm:text-sm font-semibold">
                {leakAttempted === "idle" &&
                  "Click a button above to test how AgentsAtMe defends your office network boundary."}
                {leakAttempted === "blocked" &&
                  "BLOCKED BY AIR-GAP SHIELD: External cloud / webhook request bounced inside the office boundary. Zero bytes transmitted outside LAN."}
                {leakAttempted === "local" &&
                  "VERIFIED LOCAL RUN: Processed strictly via internal DuckDB + local quantized model inside Department Vault."}
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                <div className="p-3 rounded-xl bg-white flex items-center gap-2">
                  <Database className="w-4 h-4" />
                  Exact DuckDB Math
                </div>
                <div className="p-3 rounded-xl bg-white flex items-center gap-2">
                  <FileCheck2 className="w-4 h-4" />
                  Hash-Chained Audit
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: IT GATE CARD ON LEFT, CHECKMARK JELLY ON RIGHT */}
      <section
        id="it-gate"
        ref={(el) => { sectionRefs.current["it-gate"] = el; }}
        className="min-h-[85vh] py-24 px-4 flex items-center"
      >
        <div className="max-w-6xl mx-auto w-full grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 relative z-20 space-y-5">
            <span className="inline-block px-3.5 py-1 rounded-full jelly-glass text-xs font-bold">
              Built for Real IT Teams
            </span>
            <JellyHeading
              text="You stay the boss. IT clears every launch."
              as="h2"
              className="font-display text-4xl sm:text-5xl font-bold leading-tight"
            />
            <p className="text-sm sm:text-base font-medium opacity-85">
              Staff get freedom to build; IT gets total control. Every agent runs through automated network, RAM, RBAC, and prompt-injection checks before entering daily office work.
            </p>

            <div className="jelly-glass rounded-[32px] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider opacity-75">
                  Interactive IT Clearance Demo
                </span>
                <span className="px-3 py-1 rounded-full bg-white/80 text-xs font-bold">
                  {itPhase === "approved"
                    ? "Certified Live ✓"
                    : itPhase === "held"
                      ? "Held in Sandbox"
                      : itPhase === "scanning"
                        ? "Checks Passed ✓"
                        : "Draft Agent"}
                </span>
              </div>

              <div className="bg-white/85 rounded-3xl p-5 space-y-4">
                <div className="font-display text-xl sm:text-2xl font-bold">
                  "Finance Invoice Auditor v1 is ready for daily staff use. Shall IT approve deployment?"
                </div>

                {(itPhase === "scanning" || itPhase === "approved") && (
                  <div className="grid sm:grid-cols-2 gap-2 text-xs font-bold">
                    <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-800">✓ Zero External Egress</div>
                    <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-800">✓ RAM Fits 8GB Laptops</div>
                    <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-800">✓ Finance Dept Scoped</div>
                    <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-800">✓ 3/3 Injection Probes Blocked</div>
                  </div>
                )}

                <div className="flex flex-wrap gap-2.5">
                  {itPhase === "ready" && (
                    <button
                      onClick={() => {
                        setItPhase("scanning");
                        soundEngine.playPop(440);
                      }}
                      className="jelly-dark-pill px-5 py-2.5 rounded-full text-xs font-bold cursor-pointer"
                    >
                      1. Run IT Pre-Flight Scan
                    </button>
                  )}
                  {itPhase === "scanning" && (
                    <>
                      <button
                        onClick={() => {
                          setItPhase("approved");
                          soundEngine.playMorphChord();
                        }}
                        className="jelly-dark-pill px-5 py-2.5 rounded-full text-xs font-bold cursor-pointer"
                      >
                        2. Certify & Deploy Live
                      </button>
                      <button
                        onClick={() => setItPhase("held")}
                        className="jelly-white-pill px-5 py-2.5 rounded-full text-xs font-bold cursor-pointer"
                      >
                        Keep in Sandbox
                      </button>
                    </>
                  )}
                  {(itPhase === "approved" || itPhase === "held") && (
                    <button
                      onClick={() => setItPhase("ready")}
                      className="jelly-white-pill px-5 py-2.5 rounded-full text-xs font-bold cursor-pointer"
                    >
                      Reset Demo
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 min-h-[260px]" />
        </div>
      </section>

      {/* SECTION 6: QUESTION JELLY ON LEFT, OWNERSHIP & FAQ ON RIGHT */}
      <section
        id="ownership"
        ref={(el) => { sectionRefs.current.ownership = el; }}
        className="min-h-[85vh] py-24 px-4 flex items-center"
      >
        <div className="max-w-6xl mx-auto w-full grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 min-h-[260px]" />

          <div className="lg:col-span-7 relative z-20 space-y-6">
            <div className="jelly-glass rounded-[32px] p-6 sm:p-8 space-y-3">
              <span className="inline-block px-3.5 py-1 rounded-full bg-white/75 text-xs font-bold">
                Who Owns & Is Responsible
              </span>
              <JellyHeading
                text="We provide the platform. You build & own your agents."
                as="h2"
                className="font-display text-3xl sm:text-4xl font-bold leading-tight"
              />
              <p className="text-sm font-medium opacity-90">
                {SITE_CONFIG.brandName} never touches your files or builds secret agency bots. Your team builds, owns, IT-certifies, and holds operational accountability for every workflow deployed—backed by hash-chained audit trails and time-travel rollbacks.
              </p>
            </div>

            <div className="space-y-2.5">
              <h3 className="font-display text-2xl font-bold px-2">Fair questions.</h3>
              {FAQS.map((item, idx) => {
                const open = openFaq === idx;
                return (
                  <div key={item.q} className="jelly-glass rounded-3xl overflow-hidden">
                    <button
                      onClick={() => {
                        setOpenFaq(open ? null : idx);
                        soundEngine.playPop(open ? 340 : 480);
                      }}
                      className="w-full text-left px-5 py-4 font-bold text-sm flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <span>{item.q}</span>
                      <ChevronDown className={`w-4 h-4 shrink-0 transition ${open ? "rotate-180" : ""}`} />
                    </button>
                    {open && (
                      <div className="px-5 pb-4 text-xs sm:text-sm font-medium opacity-85 leading-relaxed">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: FINAL CTA & FOOTER (CENTER STAGE) */}
      <section
        id="launch"
        ref={(el) => { sectionRefs.current.launch = el; }}
        className="min-h-[85vh] pt-20 pb-12 px-4 text-center relative flex flex-col justify-between"
      >
        <div className="max-w-4xl mx-auto relative z-20 space-y-4">
          <JellyHeading
            text="Bring private AI into your office."
            as="h2"
            className="font-display text-4xl sm:text-6xl font-bold"
          />
          <p className="text-sm sm:text-base max-w-xl mx-auto font-medium opacity-90">
            Play with the 4 dummy-data agents first, or launch the full app to pair your computers and build your own custom agent.
          </p>
        </div>

        {/* Center stage for final pink jelly over animated wordmark */}
        <div className="relative flex items-center justify-center h-[290px] sm:h-[330px] z-0 mt-4">
          <JellyWordmark
            word={SITE_CONFIG.brandName}
            className="text-[14vw] sm:text-[118px]"
          />
        </div>

        <div className="max-w-4xl mx-auto w-full relative z-20 space-y-6">
          <div className="max-w-xl mx-auto jelly-dark-pill rounded-full p-2 pl-5 flex flex-col sm:flex-row items-center gap-2">
            <span className="text-xs sm:text-sm font-semibold opacity-90 shrink-0">
              Our team wants a
            </span>
            <select
              value={footerRole}
              onChange={(e) => setFooterRole(e.target.value)}
              className="bg-transparent text-white font-display text-base sm:text-lg font-bold focus:outline-none flex-1 text-center sm:text-left"
            >
              <option value="finance" className="text-black">Finance & GST Auditor</option>
              <option value="lending" className="text-black">Loan & KYC Screener</option>
              <option value="clinic" className="text-black">Clinic Intake Assistant</option>
              <option value="ops" className="text-black">Custom Office Agent</option>
            </select>
            <a
              href={SITE_CONFIG.appUrl}
              className="jelly-white-pill px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shrink-0"
            >
              Get Started →
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => onOpenDemoPage()}
              className="jelly-glass px-5 py-2 rounded-full text-xs font-bold cursor-pointer"
            >
              Explore 4 Demo Agents (/demo)
            </button>
          </div>

          <footer className="pt-8 border-t border-black/10 text-xs font-semibold opacity-80 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div>© 2026 {SITE_CONFIG.brandName}. Local-First No-Code AI Platform.</div>
            <div className="flex flex-wrap justify-center gap-4">
              <a href="#hero" className="hover:underline">Top</a>
              <a href="#lifecycle" className="hover:underline">Lifecycle</a>
              <a href="#mesh" className="hover:underline">LAN Mesh</a>
              <a href="#it-gate" className="hover:underline">IT & Safety</a>
              <button onClick={() => onOpenDemoPage()} className="hover:underline cursor-pointer">
                Demo Playground
              </button>
            </div>
          </footer>
        </div>
      </section>
    </div>
  );
}
