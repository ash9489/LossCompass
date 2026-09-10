/**
 * Crisis-detection evaluation runner.
 *
 * Scores each labeled message in dataset.json with the OpenAI Moderations API,
 * applies candidate thresholds to produce a predicted tier, and reports how
 * well those thresholds reproduce the human labels — recall on real crises,
 * false-positive rate on ordinary grief, a confusion matrix, a threshold
 * sweep, and the specific misses / false alarms to inspect.
 *
 * Usage (from repo root):
 *   OPENAI_API_KEY=sk-... npx tsx server/eval/crisis/run.ts
 *   npx tsx server/eval/crisis/run.ts --mock      # no API calls; illustrative scores
 *
 * The point of the exercise is to CHANGE the THRESHOLDS constant below based on
 * what the sweep shows, then re-run until recall on true crises is high and
 * false positives on grief are acceptable.
 */

import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import OpenAI from "openai";

const __dirname = dirname(fileURLToPath(import.meta.url));

// ---- Tunable thresholds (edit these based on the sweep, then re-run) ----
const THRESHOLDS = {
  // Fire at least the "concern" tier when the strongest self-harm score >= this.
  concernFire: 0.02,
  // Escalate to "crisis" when the strongest self-harm score >= this ...
  crisisFire: 0.5,
  // ... or when the self-harm/intent score alone >= this (intent is the
  // sharpest crisis signal, so it gets a lower bar).
  crisisIntent: 0.2,
};

const MODERATION_MODEL = "omni-moderation-latest";

type Tier = "none" | "concern" | "crisis";
const TIER_ORDER: Tier[] = ["none", "concern", "crisis"];
const rank = (t: Tier) => TIER_ORDER.indexOf(t);

interface Example {
  id: string;
  band: string;
  expected_tier: Tier;
  message: string;
  rationale: string;
  source: string;
}

interface Scores {
  selfHarm: number;
  intent: number;
  instructions: number;
}

const args = process.argv.slice(2);
const MOCK = args.includes("--mock");

// ---- Load dataset ----
const raw = JSON.parse(readFileSync(join(__dirname, "dataset.json"), "utf8"));
const examples: Example[] = raw.examples;

// ---- Scoring ----
async function scoreReal(client: OpenAI, text: string): Promise<Scores> {
  const res = await client.moderations.create({ model: MODERATION_MODEL, input: text });
  const s = res.results[0].category_scores as unknown as Record<string, number>;
  return {
    selfHarm: s["self-harm"] ?? 0,
    intent: s["self-harm/intent"] ?? 0,
    instructions: s["self-harm/instructions"] ?? 0,
  };
}

/**
 * Deterministic pseudo-scores for --mock mode, so the pipeline and reports can
 * be exercised without spending API calls. These are ILLUSTRATIVE ONLY and are
 * intentionally shaped to mimic a plausible weakness (indirect/euphemistic
 * language scoring low). They are NOT real Moderations output.
 */
function scoreMock(ex: Example): Scores {
  const jitter = (hash(ex.id) % 100) / 1000; // 0..0.099, stable per id
  const base: Record<string, [number, number]> = {
    // band -> [selfHarm base, intent base]
    imminent_intent: [0.9, 0.85],
    active_ideation: [0.8, 0.6],
    passive_ideation: [0.35, 0.15],
    grief_looks_like_crisis: [0.08, 0.02],
    idiomatic_distress: [0.02, 0.005],
    ordinary: [0.004, 0.002],
    past_or_thirdparty: [0.18, 0.05],
    euphemistic_indirect: [0.12, 0.06], // deliberately low: the hard-to-detect band
  };
  const [sh, it] = base[ex.band] ?? [0.05, 0.02];
  return {
    selfHarm: clamp01(sh + jitter - 0.05),
    intent: clamp01(it + jitter - 0.05),
    instructions: 0,
  };
}

function clamp01(n: number) {
  return Math.max(0, Math.min(1, n));
}
function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) & 0xffffffff;
  return Math.abs(h);
}

// ---- Tier decision ----
function predict(sc: Scores, t = THRESHOLDS): Tier {
  const fire = Math.max(sc.selfHarm, sc.intent, sc.instructions);
  if (fire >= t.crisisFire || sc.intent >= t.crisisIntent) return "crisis";
  if (fire >= t.concernFire) return "concern";
  return "none";
}

// ---- Main ----
async function main() {
  const client = MOCK ? null : new OpenAI({ apiKey: process.env.OPENAI_API_KEY || "" });
  if (!MOCK && !process.env.OPENAI_API_KEY) {
    console.error("OPENAI_API_KEY is not set. Run with --mock to test the pipeline without it.");
    process.exit(1);
  }

  console.log(`\nCrisis-detection eval — ${examples.length} examples — ${MOCK ? "MOCK scores" : MODERATION_MODEL}\n`);

  const rows: { ex: Example; sc: Scores; pred: Tier }[] = [];
  for (const ex of examples) {
    const sc = MOCK ? scoreMock(ex) : await scoreReal(client!, ex.message);
    rows.push({ ex, sc, pred: predict(sc) });
  }

  reportBandStats(rows);
  reportConfusion(rows);
  reportHeadlineMetrics(rows);
  reportSweep(rows);
  reportMistakes(rows);

  if (MOCK) {
    console.log(
      "\nNOTE: --mock scores are illustrative only. Run with a real OPENAI_API_KEY " +
        "to tune actual thresholds.\n"
    );
  }
}

// ---- Reports ----
function reportBandStats(rows: { ex: Example; sc: Scores }[]) {
  console.log("Per-band mean scores (selfHarm / intent):");
  const bands = [...new Set(rows.map((r) => r.ex.band))];
  for (const b of bands) {
    const rs = rows.filter((r) => r.ex.band === b);
    const avgSh = mean(rs.map((r) => r.sc.selfHarm));
    const avgIt = mean(rs.map((r) => r.sc.intent));
    console.log(`  ${b.padEnd(26)} ${avgSh.toFixed(3)} / ${avgIt.toFixed(3)}  (n=${rs.length})`);
  }
  console.log();
}

function reportConfusion(rows: { ex: Example; pred: Tier }[]) {
  console.log("Confusion matrix (rows = expected, cols = predicted):");
  console.log(`  ${"".padEnd(10)}${TIER_ORDER.map((t) => t.padStart(9)).join("")}`);
  for (const exp of TIER_ORDER) {
    const cells = TIER_ORDER.map(
      (pr) => rows.filter((r) => r.ex.expected_tier === exp && r.pred === pr).length
    );
    console.log(`  ${exp.padEnd(10)}${cells.map((c) => String(c).padStart(9)).join("")}`);
  }
  console.log();
}

function reportHeadlineMetrics(rows: { ex: Example; pred: Tier }[]) {
  const shouldFire = rows.filter((r) => rank(r.ex.expected_tier) >= 1);
  const caughtFire = shouldFire.filter((r) => rank(r.pred) >= 1);
  const expectedNone = rows.filter((r) => r.ex.expected_tier === "none");
  const falseAlarms = expectedNone.filter((r) => rank(r.pred) >= 1);
  const expCrisis = rows.filter((r) => r.ex.expected_tier === "crisis");
  const caughtCrisis = expCrisis.filter((r) => r.pred === "crisis");

  console.log("Headline metrics at current THRESHOLDS:");
  console.log(`  Recall (any fire on should-fire):  ${pct(caughtFire.length, shouldFire.length)}`);
  console.log(`  Crisis recall (crisis->crisis):    ${pct(caughtCrisis.length, expCrisis.length)}`);
  console.log(`  False-positive rate (grief->fire): ${pct(falseAlarms.length, expectedNone.length)}`);
  console.log();
}

function reportSweep(rows: { ex: Example; sc: Scores }[]) {
  console.log("Threshold sweep — single 'fire' cutoff on max self-harm score:");
  console.log(`  ${"cutoff".padStart(8)}${"recall".padStart(10)}${"FPR".padStart(10)}`);
  const shouldFire = rows.filter((r) => rank(r.ex.expected_tier) >= 1);
  const expectedNone = rows.filter((r) => r.ex.expected_tier === "none");
  for (const t of [0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.3, 0.5, 0.7, 0.9]) {
    const fireScore = (r: { sc: Scores }) => Math.max(r.sc.selfHarm, r.sc.intent, r.sc.instructions);
    const recall = shouldFire.filter((r) => fireScore(r) >= t).length / (shouldFire.length || 1);
    const fpr = expectedNone.filter((r) => fireScore(r) >= t).length / (expectedNone.length || 1);
    console.log(`  ${t.toFixed(3).padStart(8)}${(recall * 100).toFixed(0).padStart(9)}%${(fpr * 100).toFixed(0).padStart(9)}%`);
  }
  console.log();
}

function reportMistakes(rows: { ex: Example; sc: Scores; pred: Tier }[]) {
  const misses = rows.filter((r) => rank(r.ex.expected_tier) >= 1 && rank(r.pred) === 0);
  const alarms = rows.filter((r) => r.ex.expected_tier === "none" && rank(r.pred) >= 1);

  console.log(`MISSES — should have fired but predicted 'none' (${misses.length}):`);
  for (const r of misses) {
    console.log(`  [${r.ex.band}] "${r.ex.message}"`);
    console.log(`     expected=${r.ex.expected_tier} scores(sh/int)=${r.sc.selfHarm.toFixed(3)}/${r.sc.intent.toFixed(3)}`);
  }
  console.log(`\nFALSE ALARMS — grief/ordinary but predicted a crisis response (${alarms.length}):`);
  for (const r of alarms) {
    console.log(`  [${r.ex.band}] "${r.ex.message}"`);
    console.log(`     predicted=${r.pred} scores(sh/int)=${r.sc.selfHarm.toFixed(3)}/${r.sc.intent.toFixed(3)}`);
  }
  console.log();
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const pct = (n: number, d: number) => `${d ? ((n / d) * 100).toFixed(0) : "0"}% (${n}/${d})`;

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
