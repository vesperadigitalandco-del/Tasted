// Shared types for the Career DNA engine. Answer shapes match what index.html stores in localStorage ("careerdna.v1").
export type Riasec = "R" | "I" | "A" | "S" | "E" | "C";
export type AptDim = "V" | "N" | "S" | "L";
export type Trait = "O" | "C" | "E" | "A" | "N"; // N is scored so that +1 = calm (emotional stability)
export type Band = "High" | "Medium" | "Low";

export interface PairItem { id: string; a: [Riasec, string, string]; b: [Riasec, string, string] }
export interface AptItem { id: string; dim: AptDim; b: number; answer: number }
export interface PersItem { id: string; trait: Trait; pair?: string; rev?: boolean; o: [string, string, number][] }
export interface Content {
  pairs: PairItem[];
  aptitude: AptItem[];
  personality: PersItem[];
  values: string[]; // value ids
  investments: { id: string; w: number }[];
  gradeMu: Record<string, number>;
  aptPerDomain: number;
  learningX?: string[]; // ids of learning items on the theory(-1) ↔ hands-on(+1) axis
  aptWindow?: number; // items further than this (logits) from the class's expected level are never shown
}

export interface AptAnswer { choice?: number; skipped?: boolean; timedOut?: boolean; ms?: number }
export interface Attempt {
  intake?: { cls?: number; subjects?: string[]; current?: string; lean?: string };
  interest?: Record<string, any>; // top2: Riasec[]; tt*: Riasec
  aptitude?: Record<string, AptAnswer>;
  personality?: Record<string, number>;
  learning?: Record<string, number>;
  values?: { sort?: Record<string, number>; rank?: string[]; risk?: Record<string, number>; alloc?: Record<string, number>; workspace?: string; team?: string; pace?: string; lifeFirst?: number };
  memory?: { done?: boolean; best?: number } | null;
  tower?: { solved?: boolean; gaveUp?: boolean; moves?: number; ms?: number; firstMoveMs?: number } | null;
  oddOne?: OddOne | null;
  times?: number[];
  readiness?: Record<string, number>;
}

export interface CareerProfile {
  idx: number; name: string; stream: string; code: string;
  need: Record<AptDim, number>; values: string[]; ws: string;
  subjects?: string[]; cluster?: string; onet?: string | null;
}

/** Student vector the matcher needs. Every field comes from the student's own answers. */
export interface StudentVector {
  interestPct: Record<Riasec, number | null>; // share of chances a type was picked, 0-100
  code: string;                               // top-3 RIASEC letters
  aptitude: Record<AptDim, number | null>;    // 0-100, chance of solving an item at the student's grade level
  valuesNorm: Record<string, number>;         // 0-1 per value
  personality: Record<Trait, number | null>;  // 0-100
  subjects: string[];
  top2?: string[];                            // the two types picked on the first card
  workspace?: string;
  workStyle?: { handsOn?: number | null; risk?: number | null; team?: number | null; pace?: number | null; lifeFirst?: number | null };
}

export interface WhyLine { icon: string; text: string }
export interface Match {
  idx: number; name: string; stream: string; code: string; need: Record<AptDim, number>; values: string[]; ws: string;
  score: number; pct: number;
  parts: { interest: number; aptitude: number; values: number; personality: number; env: number };
  raw: { interest: number; interestRiasec: number; subjects: number; aptitude: number; aptLevel: number; aptShape: number; values: number; personality: number };
  why: { good: WhyLine[]; stretch: string[] };
  contributions: { key: string; label: string; value: number }[];
}

export interface QualitySignal { id: string; value: number | null; penalty: number; n: number }
export interface Quality {
  score: number; band: Band; flags: { id: string; text: string }[];
  signals: QualitySignal[]; enoughData: boolean; excludeFromTraining: boolean;
}

/** Eagle Eye (Brain Games mini-game 3): 8 odd-one-out screens, 4 s each. Timeouts are skipped, never wrong. */
export interface OddRound { r: number; b: number; grid: number; status: "answered" | "timeout" | "interrupted"; correct?: boolean; ms?: number }
export interface OddOne { done?: boolean; perRoundMs?: number; rounds?: OddRound[]; correct?: number; wrong?: number; timedOut?: number; medianCorrectMs?: number | null }
