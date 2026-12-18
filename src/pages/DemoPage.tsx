import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Database,
  FileText,
  Play,
  PlusCircle,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import { SITE_CONFIG } from "../config";
import {
  DEMO_AGENT_PRESETS,
  DUMMY_DOCS,
  runMiniDemoAgent,
  type MiniRunResult,
} from "../data/demoAgents";
import { PALETTES } from "../theme";
import { soundEngine } from "../audio/soundEngine";
import { JellyCanvas } from "../components/JellyCanvas";
import { JellyHeading } from "../components/JellyText";

interface Props {
  initialPresetId?: string;
  onBackHome: () => void;
}

export function DemoPage({ initialPresetId, onBackHome }: Props) {
  const startPreset =
    DEMO_AGENT_PRESETS.find((p) => p.id === initialPresetId) || DEMO_AGENT_PRESETS[0];

  const [builderMode, setBuilderMode] = useState<"presets" | "custom">("presets");
  const [selectedPresetId, setSelectedPresetId] = useState(startPreset.id);

  const [agentName, setAgentName] = useState(startPreset.name);
  const [docIds, setDocIds] = useState<string[]>(startPreset.docIds);
  const [tools, setTools] = useState(startPreset.tools);
  const [customRule, setCustomRule] = useState(startPreset.customRule);

  const [inspectDocId, setInspectDocId] = useState<string>(startPreset.docIds[0]);
  const [question, setQuestion] = useState(startPreset.sampleQuestions[0]);
  const [result, setResult] = useState<MiniRunResult>(() =>
    runMiniDemoAgent(
      { name: startPreset.name, docIds: startPreset.docIds, tools: startPreset.tools, customRule: startPreset.customRule },
      startPreset.sampleQuestions[0]
    )
  );
  const [approvalDecision, setApprovalDecision] = useState<"pending" | "approved" | "rejected">("pending");

  function loadPreset(presetId: string) {
    const p = DEMO_AGENT_PRESETS.find((x) => x.id === presetId) || DEMO_AGENT_PRESETS[0];
    setBuilderMode("presets");
    setSelectedPresetId(p.id);
    setAgentName(p.name);
    setDocIds(p.docIds);
    setTools(p.tools);
    setCustomRule(p.customRule);
    setInspectDocId(p.docIds[0]);
    setQuestion(p.sampleQuestions[0]);
    setApprovalDecision("pending");
    setResult(
      runMiniDemoAgent(
        { name: p.name, docIds: p.docIds, tools: p.tools, customRule: p.customRule },
        p.sampleQuestions[0]
      )
    );
    if (true) soundEngine.playPop(420);
  }

  function startCustomBlank() {
    const defaultQ = "What is the total billed amount and did Alpha Logistics go over its PO limit?";
    const customConfig = {
      name: "My Custom Office Agent",
      docIds: ["inv_pdf", "ledger_csv"],
      tools: { citations: true, exactMath: true, humanApproval: true },
      customRule: "Check every invoice over ₹50,000 and require accountant sign-off.",
    };
    setBuilderMode("custom");
    setAgentName(customConfig.name);
    setDocIds(customConfig.docIds);
    setTools(customConfig.tools);
    setCustomRule(customConfig.customRule);
    setInspectDocId("inv_pdf");
    setQuestion(defaultQ);
    setApprovalDecision("pending");
    setResult(runMiniDemoAgent(customConfig, defaultQ));
    soundEngine.playMorphChord();
  }

  function toggleDoc(id: string) {
    setDocIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    setInspectDocId(id);
  }

  function executeDemo(customQuestion?: string) {
    const q = (customQuestion ?? question).trim();
    if (!q) return;
    if (customQuestion !== undefined) setQuestion(customQuestion);
    setApprovalDecision("pending");
    const out = runMiniDemoAgent({ name: agentName, docIds, tools, customRule }, q);
    setResult(out);
    soundEngine.playPop(510);
  }

  const activeDoc = DUMMY_DOCS.find((d) => d.id === inspectDocId) || DUMMY_DOCS[0];
  const activePreset = DEMO_AGENT_PRESETS.find((p) => p.id === selectedPresetId) || DEMO_AGENT_PRESETS[0];
  const activeSampleQuestions =
    builderMode === "custom"
      ? [
          "What is the total billed amount and did Alpha Logistics go over its PO limit?",
          "Who approves vendor claims exceeding ₹5,000?",
        ]
      : activePreset.sampleQuestions;

  return (
    <div className="min-h-screen pt-28 pb-16 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <button
              onClick={onBackHome}
              className="jelly-glass px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 mb-3 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Overview
            </button>
            <JellyHeading
              text="Interactive Agent Playground (/demo)"
              as="h1"
              className="font-display text-3xl sm:text-5xl font-bold"
            />
            <p className="text-sm font-medium opacity-85 mt-1">
              Test 4 mini SME agents on built-in dummy data, inspect the files they read, or build your own mini agent right here.
            </p>
          </div>

          <a
            href={SITE_CONFIG.appUrl}
            className="jelly-dark-pill px-5 py-3 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-2 shrink-0"
          >
            Ready for Real Files? Get Started
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        {/* Mode Switcher + 4 Presets */}
        <div className="flex flex-wrap items-center gap-2">
          {DEMO_AGENT_PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => loadPreset(p.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                builderMode === "presets" && selectedPresetId === p.id
                  ? "jelly-dark-pill"
                  : "jelly-glass hover:bg-white/55"
              }`}
            >
              {p.name}
            </button>
          ))}
          <button
            onClick={startCustomBlank}
            className={`px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
              builderMode === "custom" ? "jelly-dark-pill" : "jelly-white-pill"
            }`}
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Create Your Own Mini Agent
          </button>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Agent Builder + Dummy Files Inspector */}
          <div className="lg:col-span-5 space-y-5">
            <div className="jelly-glass rounded-[28px] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-display text-xl font-bold inline-flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  {builderMode === "custom" ? "Build Your Mini Agent" : `Agent Config: ${agentName}`}
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider opacity-75 mb-1">
                  1. Agent Name
                </label>
                <input
                  value={agentName}
                  onChange={(e) => setAgentName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-2xl bg-white/80 text-xs sm:text-sm font-bold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider opacity-75 mb-1.5">
                  2. Attached Dummy Local Data (Click name to inspect)
                </label>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {DUMMY_DOCS.map((doc) => {
                    const checked = docIds.includes(doc.id);
                    return (
                      <div
                        key={doc.id}
                        className={`p-2.5 rounded-2xl flex items-center justify-between gap-2 text-xs border transition ${
                          inspectDocId === doc.id
                            ? "bg-white border-white shadow-sm"
                            : "bg-white/55 border-white/50"
                        }`}
                      >
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleDoc(doc.id)}
                            aria-label={`Attach ${doc.filename}`}
                            className="cursor-pointer shrink-0"
                          />
                          <button
                            type="button"
                            onClick={() => setInspectDocId(doc.id)}
                            className="font-bold truncate text-left hover:underline cursor-pointer flex-1"
                          >
                            {doc.filename}
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => setInspectDocId(doc.id)}
                          className="px-2 py-0.5 rounded-lg bg-black/10 text-[10px] font-bold shrink-0 cursor-pointer"
                        >
                          {doc.kind}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider opacity-75 mb-1.5">
                  3. Safety & Tools
                </label>
                <div className="flex flex-wrap gap-2 text-xs font-bold">
                  {[
                    ["citations", "Page Citations"],
                    ["exactMath", "Exact Math"],
                    ["humanApproval", "Human Approval Gate"],
                  ].map(([key, label]) => {
                    const k = key as keyof typeof tools;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setTools((t) => ({ ...t, [k]: !t[k] }))}
                        className={`px-3 py-1.5 rounded-full transition cursor-pointer ${
                          tools[k] ? "jelly-dark-pill" : "bg-white/65"
                        }`}
                      >
                        {tools[k] ? "✓ " : ""}{label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider opacity-75 mb-1">
                  4. Plain-English Rule
                </label>
                <textarea
                  rows={2}
                  value={customRule}
                  onChange={(e) => setCustomRule(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-2xl bg-white/80 text-xs font-semibold focus:outline-none"
                />
              </div>
            </div>

            {/* Dummy File Preview Box */}
            <div className="jelly-glass rounded-[28px] p-5 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="inline-flex items-center gap-1.5">
                  {activeDoc.rows ? <Database className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                  Preview: {activeDoc.filename}
                </span>
                <span>{activeDoc.kind}</span>
              </div>
              {activeDoc.rows ? (
                <div className="overflow-x-auto bg-white/80 rounded-2xl p-2 text-[11px]">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-black/10">
                        {Object.keys(activeDoc.rows[0]).map((col) => (
                          <th key={col} className="p-1.5 font-bold">{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {activeDoc.rows.map((r, i) => (
                        <tr key={i} className="border-b border-black/5 last:border-0">
                          {Object.values(r).map((val, j) => (
                            <td key={j} className="p-1.5">{String(val)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-3 rounded-2xl bg-white/80 text-xs font-medium leading-relaxed">
                  {activeDoc.content}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Live Jelly Runner & Trace */}
          <div className="lg:col-span-7 jelly-glass rounded-[32px] p-6 space-y-5">
            <div className="grid sm:grid-cols-12 gap-4 items-center">
              <div className="sm:col-span-8 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider opacity-75">
                  Test Your Mini Agent Live
                </div>
                <div className="font-display text-2xl font-bold">{agentName}</div>
                <div className="flex flex-wrap gap-1.5">
                  {activeSampleQuestions.map((sq) => (
                    <button
                      key={sq}
                      type="button"
                      onClick={() => executeDemo(sq)}
                      className="px-3 py-1 rounded-full bg-white/75 hover:bg-white text-[11px] font-bold cursor-pointer text-left"
                    >
                      Try: "{sq.slice(0, 44)}..."
                    </button>
                  ))}
                </div>
              </div>
              <div className="sm:col-span-4 h-36">
                <JellyCanvas
                  jellyColor={PALETTES.lime.jelly}
                  shape={
                    approvalDecision === "approved"
                      ? "check"
                      : result.awaitingApproval
                        ? "shield"
                        : "orb"
                  }
                  interactive={false}
                  className="w-full h-36"
                />
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                executeDemo();
              }}
              className="flex flex-col sm:flex-row gap-2"
            >
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask a question about the attached dummy files..."
                className="flex-1 px-4 py-3 rounded-2xl bg-white/85 text-sm font-semibold focus:outline-none"
              />
              <button
                type="submit"
                className="jelly-dark-pill px-6 py-3 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                <Play className="w-4 h-4" />
                Run Mini Agent
              </button>
            </form>

            <motion.div
              key={result.answer + approvalDecision}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/85 rounded-3xl p-5 space-y-4 border border-white"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                <span>Agent Response</span>
                <span className="px-2.5 py-0.5 rounded-full bg-black/10">
                  {result.awaitingApproval
                    ? approvalDecision === "approved"
                      ? "Approved & Finalized ✓"
                      : approvalDecision === "rejected"
                        ? "Rejected by Reviewer"
                        : "Paused at Human Approval Gate"
                    : "Completed Locally ✓"}
                </span>
              </div>

              <div className="text-xs sm:text-sm whitespace-pre-wrap leading-relaxed font-medium">
                {result.answer}
              </div>

              {result.mathNote && (
                <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-900 text-xs font-bold">
                  {result.mathNote}
                </div>
              )}

              {result.awaitingApproval && approvalDecision === "pending" && (
                <div className="p-4 rounded-2xl bg-black/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-xs font-bold">
                    Approval Gate Triggered: Do you authorize finalizing this action?
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setApprovalDecision("approved");
                        soundEngine.playMorphChord();
                      }}
                      className="px-4 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approve
                    </button>
                    <button
                      onClick={() => setApprovalDecision("rejected")}
                      className="px-4 py-1.5 rounded-full bg-red-600 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  </div>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-3 pt-2 border-t border-black/10">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider opacity-70 mb-1.5">
                    Execution Trace
                  </div>
                  <div className="space-y-1">
                    {result.trace.map((t, i) => (
                      <div key={i} className="text-[11px] font-semibold flex justify-between">
                        <span>{i + 1}. {t.step}</span>
                        <span className="opacity-65">{t.ms}ms</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider opacity-70 mb-1.5">
                    Citations ({result.citations.length})
                  </div>
                  <div className="space-y-1.5">
                    {result.citations.map((c, i) => (
                      <div key={i} className="p-2 rounded-xl bg-black/5 text-[11px] font-semibold">
                        <div>{c.source}</div>
                        <div className="opacity-75 font-normal">{c.detail}</div>
                      </div>
                    ))}
                    {result.citations.length === 0 && (
                      <div className="text-[11px] opacity-70">No source citations attached.</div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>

            <div className="p-4 rounded-2xl bg-white/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-bold">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                In the real app, upload your own PDFs/Excel, pair office laptops over LAN, and certify with IT.
              </span>
              <a
                href={SITE_CONFIG.appUrl}
                className="jelly-dark-pill px-4 py-2 rounded-full whitespace-nowrap shrink-0"
              >
                Open Full App →
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
