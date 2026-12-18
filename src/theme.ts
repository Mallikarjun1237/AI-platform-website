export interface JellyPalette {
  id: string;
  milk: string;
  ink: string;
  jelly: string;
  word: string;
  pillBg: string;
}

export const PALETTES: Record<string, JellyPalette> = {
  lilac: {
    id: "lilac",
    milk: "#C9A2FF",
    ink: "#2F0C5E",
    jelly: "#8F35E6",
    word: "#F8F2FF",
    pillBg: "rgba(47, 12, 94, 0.9)",
  },
  peach: {
    id: "peach",
    milk: "#E8AC88",
    ink: "#421707",
    jelly: "#C44914",
    word: "#FFF4EC",
    pillBg: "rgba(66, 23, 7, 0.9)",
  },
  lime: {
    id: "lime",
    milk: "#B8E85A",
    ink: "#1E4000",
    jelly: "#4CA600",
    word: "#F7FFE5",
    pillBg: "rgba(30, 64, 0, 0.9)",
  },
  sky: {
    id: "sky",
    milk: "#96CCFF",
    ink: "#052C59",
    jelly: "#0B7DF0",
    word: "#F1F8FF",
    pillBg: "rgba(5, 44, 89, 0.9)",
  },
  mint: {
    id: "mint",
    milk: "#9CEAD8",
    ink: "#063B30",
    jelly: "#0C967A",
    word: "#EEFFFA",
    pillBg: "rgba(6, 59, 48, 0.9)",
  },
  orange: {
    id: "orange",
    milk: "#FFB46E",
    ink: "#591E00",
    jelly: "#F56A00",
    word: "#FFF6EB",
    pillBg: "rgba(89, 30, 0, 0.9)",
  },
  pink: {
    id: "pink",
    milk: "#FFA3B6",
    ink: "#590620",
    jelly: "#EF1F52",
    word: "#FFF2F4",
    pillBg: "rgba(89, 6, 32, 0.92)",
  },
};

export type JellyShape = "orb" | "auditor" | "chart" | "shield" | "check" | "question" | "split";

export interface HeroPersona {
  role: string;
  word: string;
  caption: string;
  palette: JellyPalette;
  shape: JellyShape;
}

export const HERO_PERSONAS: HeroPersona[] = [
  {
    role: "auditor",
    word: "Auditor",
    caption: "Reads 500 messy invoices and checks every GST line against your Excel ledger.",
    palette: PALETTES.lilac,
    shape: "auditor",
  },
  {
    role: "analyst",
    word: "Analyst",
    caption: "Turns raw Tally & CSV spreadsheets into exact DuckDB totals—zero guessed math.",
    palette: PALETTES.lime,
    shape: "chart",
  },
  {
    role: "screener",
    word: "Screener",
    caption: "Checks borrower KYC folders against internal rules without leaking a single ID.",
    palette: PALETTES.sky,
    shape: "shield",
  },
  {
    role: "helper",
    word: "Helper",
    caption: "Answers staff SOP, clinic, and HR questions with exact page-number proof.",
    palette: PALETTES.peach,
    shape: "orb",
  },
  {
    role: "builder",
    word: "Team",
    caption: "Splits heavy PDF & OCR work across idle office laptops and merges results locally.",
    palette: PALETTES.orange,
    shape: "split",
  },
];

export function matchCustomPersona(rawRole: string): HeroPersona {
  const clean = rawRole.trim() || "Custom Agent";
  const lower = clean.toLowerCase();
  const paletteList = [PALETTES.lilac, PALETTES.sky, PALETTES.lime, PALETTES.orange, PALETTES.pink, PALETTES.mint];
  const hash = Array.from(lower).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const chosenPalette = paletteList[hash % paletteList.length];

  let shape: JellyShape = "orb";
  if (/(audit|legal|law|write|design|contract)/.test(lower)) shape = "auditor";
  else if (/(math|excel|sql|account|finance|tax|analy)/.test(lower)) shape = "chart";
  else if (/(safe|security|kyc|bank|screen|guard)/.test(lower)) shape = "shield";
  else if (/(team|split|cluster|lan|batch)/.test(lower)) shape = "split";

  const title = clean.charAt(0).toUpperCase() + clean.slice(1);
  return {
    role: lower,
    word: title.slice(0, 14),
    caption: `Your team configures an on-premise ${title} agent in minutes—backed by local docs, exact math, and IT sign-off.`,
    palette: chosenPalette,
    shape,
  };
}
