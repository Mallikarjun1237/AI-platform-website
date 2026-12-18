export interface DummyDoc {
  id: string;
  filename: string;
  kind: "PDF" | "Excel/CSV" | "Policy TXT";
  page: number;
  summary: string;
  content: string;
  rows?: Array<Record<string, string | number>>;
}

export interface DemoAgentPreset {
  id: string;
  name: string;
  category: string;
  tagline: string;
  docIds: string[];
  tools: { citations: boolean; exactMath: boolean; humanApproval: boolean };
  customRule: string;
  sampleQuestions: string[];
}

export const DUMMY_DOCS: DummyDoc[] = [
  {
    id: "inv_pdf",
    filename: "INV-2026-441.pdf",
    kind: "PDF",
    page: 2,
    summary: "Vendor freight invoice from Alpha Logistics (₹53,100 vs PO ₹48,000).",
    content:
      "Vendor: Alpha Logistics Pvt Ltd | GSTIN: 29ABCDE1234F1Z5 | Freight Subtotal: ₹45,000 | GST (18%): ₹8,100 | Billed Total: ₹53,100 | Note: Linked PO-991 approved ceiling is ₹48,000.",
  },
  {
    id: "ledger_csv",
    filename: "vendor_ledger_march.xlsx",
    kind: "Excel/CSV",
    page: 1,
    summary: "4 vendor ledger entries totaling ₹93,000 with PO ceiling column.",
    content: "Structured ledger table with vendor, invoice_no, billed_inr, po_limit_inr, status.",
    rows: [
      { vendor: "Alpha Logistics", invoice: "INV-441", billed_inr: 53100, po_limit_inr: 48000, status: "Flagged" },
      { vendor: "Beta Office", invoice: "INV-442", billed_inr: 12400, po_limit_inr: 15000, status: "Matched" },
      { vendor: "Gamma Packaging", invoice: "INV-443", billed_inr: 18000, po_limit_inr: 18000, status: "Matched" },
      { vendor: "Delta Courier", invoice: "INV-444", billed_inr: 9500, po_limit_inr: 10000, status: "Matched" },
    ],
  },
  {
    id: "kyc_pdf",
    filename: "applicant_408_kyc.pdf",
    kind: "PDF",
    page: 1,
    summary: "Priya Traders loan request (₹6,50,000) — PAN verified, Collateral missing.",
    content:
      "Applicant: Priya Traders | PAN: Verified | Utility Bill: Nov 2026 | Requested Working Capital Loan: ₹6,50,000 | Collateral Valuation Document: MISSING.",
  },
  {
    id: "credit_rules",
    filename: "nbfc_credit_policy.txt",
    kind: "Policy TXT",
    page: 3,
    summary: "Loans above ₹5,00,000 require Collateral + Underwriter Sign-off.",
    content:
      "Rule 3.4: All working capital loans above ₹5,00,000 must include a signed Collateral Valuation report and mandatory Partner Underwriter sign-off before sanction.",
  },
  {
    id: "clinic_sop",
    filename: "clinic_intake_sop.pdf",
    kind: "PDF",
    page: 1,
    summary: "Fasting prep rules, 6 PM report SLA, and 15% senior citizen discount.",
    content:
      "Fasting Lipid Profile requires 10-12 hours fasting; reports ready by 6:00 PM same day. Senior citizens (60+) receive an automatic 15% discount on all diagnostic tests.",
  },
  {
    id: "lab_fees",
    filename: "lab_fee_schedule.xlsx",
    kind: "Excel/CSV",
    page: 1,
    summary: "Diagnostic lab test prices (Lipid ₹850, HbA1c ₹550, CBC ₹350, Vit D ₹1,100).",
    content: "Structured lab fee schedule.",
    rows: [
      { test: "Lipid Profile", price_inr: 850, fasting_required: "Yes (10-12h)" },
      { test: "HbA1c", price_inr: 550, fasting_required: "No" },
      { test: "CBC", price_inr: 350, fasting_required: "No" },
      { test: "Vitamin D", price_inr: 1100, fasting_required: "No" },
    ],
  },
  {
    id: "hr_handbook",
    filename: "employee_handbook_2026.pdf",
    kind: "PDF",
    page: 4,
    summary: "18 days annual leave; claims above ₹5,000 need Finance Head approval.",
    content:
      "Section 4.2: Full-time staff receive 18 days annual earned leave. Travel or vendor claims exceeding ₹5,000 require Finance Head approval and an original GST invoice.",
  },
];

export const DEMO_AGENT_PRESETS: DemoAgentPreset[] = [
  {
    id: "gst-invoice",
    name: "GST & Invoice Auditor",
    category: "CA Firms & Finance",
    tagline: "Matches PDF invoices against Excel PO limits with exact DuckDB math.",
    docIds: ["inv_pdf", "ledger_csv"],
    tools: { citations: true, exactMath: true, humanApproval: true },
    customRule: "Flag any invoice exceeding its PO limit or ₹50,000 and hold for accountant approval.",
    sampleQuestions: [
      "Does Alpha Logistics match the PO limit, and what is the total ledger bill?",
      "Check GSTIN and variance on INV-2026-441.",
    ],
  },
  {
    id: "loan-kyc",
    name: "Loan & KYC Screener",
    category: "Regional Banks & NBFCs",
    tagline: "Verifies borrower KYC folders against credit policy before underwriter sign-off.",
    docIds: ["kyc_pdf", "credit_rules"],
    tools: { citations: true, exactMath: false, humanApproval: true },
    customRule: "Never approve loans over ₹5,00,000 without Collateral Valuation + human sign-off.",
    sampleQuestions: [
      "Can Priya Traders' ₹6,50,000 loan be sanctioned today?",
      "What documents are missing for applicant 408?",
    ],
  },
  {
    id: "clinic-desk",
    name: "Clinic Intake & Billing Helper",
    category: "Clinics & Diagnostics",
    tagline: "Calculates test totals with senior discounts and cites patient prep rules.",
    docIds: ["clinic_sop", "lab_fees"],
    tools: { citations: true, exactMath: true, humanApproval: false },
    customRule: "Apply 15% senior citizen discount automatically and mention fasting instructions.",
    sampleQuestions: [
      "Calculate Lipid Profile + Vitamin D for a senior citizen and check prep rules.",
      "When are Fasting Lipid Profile reports ready?",
    ],
  },
  {
    id: "hr-policy",
    name: "Office Policy & HR Guide",
    category: "SME Operations",
    tagline: "Answers staff questions strictly from your internal handbook—zero guessing.",
    docIds: ["hr_handbook"],
    tools: { citations: true, exactMath: false, humanApproval: false },
    customRule: "Cite exact section & page number; reply 'Insufficient Local Evidence' if not in handbook.",
    sampleQuestions: [
      "How many annual leaves do staff get, and who approves a ₹7,200 travel claim?",
      "Do we need original GST invoices for claims over ₹5,000?",
    ],
  },
];

export interface MiniRunResult {
  answer: string;
  citations: Array<{ source: string; detail: string }>;
  trace: Array<{ step: string; ms: number }>;
  awaitingApproval: boolean;
  mathNote?: string;
}

export function runMiniDemoAgent(
  config: {
    name: string;
    docIds: string[];
    tools: { citations: boolean; exactMath: boolean; humanApproval: boolean };
    customRule: string;
  },
  question: string
): MiniRunResult {
  const selectedDocs = DUMMY_DOCS.filter((d) => config.docIds.includes(d.id));
  const q = question.toLowerCase();

  if (selectedDocs.length === 0) {
    return {
      answer: "Insufficient Local Evidence: Attach at least one dummy file so the agent has local facts to ground its answer.",
      citations: [],
      trace: [{ step: "Check Attached Data", ms: 4 }],
      awaitingApproval: false,
    };
  }

  const qWords = q.split(/[^a-z0-9]+/).filter((w) => w.length > 2);
  const scoredDocs = selectedDocs
    .map((doc) => {
      const hay = `${doc.filename} ${doc.summary} ${doc.content} ${JSON.stringify(doc.rows || [])}`.toLowerCase();
      const hits = qWords.reduce((acc, w) => acc + (hay.includes(w) ? 1 : 0), 0);
      return { doc, hits };
    })
    .sort((a, b) => b.hits - a.hits);

  const topHits = scoredDocs.filter((s) => s.hits > 0);
  if (topHits.length === 0 && config.tools.citations) {
    return {
      answer:
        "Insufficient Local Evidence: None of the attached local documents mention that topic. (Zero-hallucination guardrail prevented guessing!)",
      citations: [],
      trace: [
        { step: "Hybrid Local Search", ms: 18 },
        { step: "Strict Citation Guardrail", ms: 3 },
      ],
      awaitingApproval: false,
    };
  }

  const used = (topHits.length > 0 ? topHits : scoredDocs).slice(0, 2).map((s) => s.doc);
  const citations: Array<{ source: string; detail: string }> = [];
  const parts: string[] = [];
  let mathNote: string | undefined;

  for (const d of used) {
    if (d.rows && config.tools.exactMath) {
      if (d.id === "ledger_csv") {
        const sum = d.rows.reduce((acc, r) => acc + Number(r.billed_inr || 0), 0);
        const flagged = d.rows.filter((r) => Number(r.billed_inr) > Number(r.po_limit_inr));
        mathNote = `DuckDB Exact Sum: ₹${sum.toLocaleString("en-IN")} across ${d.rows.length} rows (${flagged.length} over PO limit)`;
        parts.push(
          `Exact Spreadsheet Calculation: Total billed across ${d.rows.length} ledger rows is ₹${sum.toLocaleString("en-IN")}. ` +
            `${flagged.map((f) => `${f.vendor} (₹${Number(f.billed_inr).toLocaleString("en-IN")} vs PO ₹${Number(f.po_limit_inr).toLocaleString("en-IN")})`).join(", ")} exceeded PO ceiling.`
        );
        citations.push({
          source: `${d.filename} (SQL Query)`,
          detail: `SELECT SUM(billed_inr), COUNT(*) FROM vendor_ledger -> ₹${sum.toLocaleString("en-IN")}`,
        });
      } else if (d.id === "lab_fees") {
        const lipid = 850;
        const vitD = 1100;
        const subtotal = lipid + vitD;
        const discount = q.includes("senior") ? subtotal * 0.15 : 0;
        const net = subtotal - discount;
        mathNote = `DuckDB Exact Sum: ₹${subtotal} - ₹${discount} (15% senior discount) = ₹${net}`;
        parts.push(
          `Exact Fee Calculation: Lipid Profile (₹${lipid}) + Vitamin D (₹${vitD}) = ₹${subtotal}. ` +
            (discount > 0 ? `After 15% senior discount (-₹${discount}), net payable is ₹${net}.` : "")
        );
        citations.push({
          source: `${d.filename} (SQL Query)`,
          detail: `Lipid (₹850) + Vitamin D (₹1100) = ₹${subtotal}${discount > 0 ? ` -> ₹${net} net` : ""}`,
        });
      }
    } else {
      parts.push(d.content);
      citations.push({
        source: `${d.filename} • Page ${d.page}`,
        detail: d.summary,
      });
    }
  }

  if (config.customRule.trim()) {
    parts.push(`Rule Checked (${config.name}): "${config.customRule}"`);
  }

  const trace = [
    { step: "Read Local Department Files", ms: 14 },
    ...(config.tools.exactMath ? [{ step: "DuckDB Read-Only Math", ms: 9 }] : []),
    { step: "Local Quantized Reasoner", ms: 42 },
    ...(config.tools.humanApproval
      ? [{ step: "Paused at Human Approval Gate", ms: 2 }]
      : [{ step: "Verified Citations & Output", ms: 4 }]),
  ];

  return {
    answer: parts.join("\n\n"),
    citations: config.tools.citations ? citations : [],
    trace,
    awaitingApproval: config.tools.humanApproval,
    mathNote,
  };
}
