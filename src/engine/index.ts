// Browser entry: exposes the engine to index.html as window.CareerDNAEngine (built to /engine/career-dna.js).
import { scoreAttempt, withMeta, studentVector, workStyleFrom, ENGINE_VERSION } from "./scoring";
import { attemptSeed, scoreInterest, scorePersonality, scoreAptitude, scoreValues, nextAptitudeItem } from "./sections";
import { matchCareers, layerFits, DEFAULT_CONFIG } from "./match";
import { assessQuality, finalConfidence } from "./quality";
import { hash32 } from "./util";
import { rankForReport, mainTypes } from "./top3";
import * as feedback from "./feedback";

/** Deterministic, unbiased tie-break key: same answers → same order, but no stream or letter is always first. */
export const tieKey = (seed: number, key: string) => hash32(seed + ":" + key);

const api = { version: ENGINE_VERSION, config: DEFAULT_CONFIG, scoreAttempt, withMeta, studentVector, workStyleFrom, attemptSeed, scoreInterest, scorePersonality, scoreAptitude, scoreValues, nextAptitudeItem, matchCareers, rankForReport, mainTypes, layerFits, assessQuality, finalConfidence, tieKey, feedback };
(globalThis as any).CareerDNAEngine = api;
export default api;
