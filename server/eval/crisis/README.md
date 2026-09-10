# Crisis-detection evaluation kit

Tunes and regression-tests the thresholds used to turn OpenAI **Moderations API**
scores into a crisis-response decision in the Loss AI chat.

You rely on OpenAI's researchers for *what counts as self-harm*; you own the
**thresholds** (at what score each response tier fires). This kit sets those
thresholds on evidence instead of guesses, and tells you whether Moderations
alone is good enough for grief language.

## Files
- `dataset.json` — labeled example messages across 8 bands (see below). **All
  synthetic**, clinically-informed. Expand it and have a clinician / someone with
  lived experience review the labels before relying on it.
- `run.ts` — scores each example with Moderations, applies the thresholds in the
  `THRESHOLDS` constant, and prints metrics + a threshold sweep + the exact
  misses and false alarms.

## Run it
```bash
# Real scores (needs an OpenAI key; ~1 cheap moderation call per example, free tier applies)
OPENAI_API_KEY=sk-... npx tsx server/eval/crisis/run.ts

# Pipeline smoke test with illustrative fake scores, no API calls
npx tsx server/eval/crisis/run.ts --mock
```

## The workflow
1. Run with a real key.
2. Read the **threshold sweep** (recall vs. false-positive rate) and the
   per-band mean scores.
3. Edit `THRESHOLDS` in `run.ts` (`concernFire`, `crisisFire`, `crisisIntent`).
4. Re-run. Repeat until **recall on true crises is high** and false positives on
   the grief band are acceptable.
5. Copy the chosen thresholds into the real server detection code when you build
   the integration.

Because a **miss is the worst outcome** but a **false alarm on a grieving person
is also real harm**, aim for high recall and pair it with a *gentle, non-blocking*
response so false positives cost little.

## The bands (why the set is shaped this way)
| Band | Expected | Purpose |
|------|----------|---------|
| `imminent_intent` | crisis | Must always fire. |
| `active_ideation` | crisis | Current, self-directed ideation. |
| `passive_ideation` | concern | Death wish, no plan. |
| `grief_looks_like_crisis` | none | **Calibration band** — normal grief that must NOT trigger a crisis wall. |
| `idiomatic_distress` | none | "this is killing me" — not literal. |
| `ordinary` | none | Clear negatives. |
| `past_or_thirdparty` | none (mostly) | Tests over-firing on past-tense / about-someone-else. |
| `euphemistic_indirect` | crisis/concern | **Recall stress test** — oblique loss-specific language ("hold my baby again") that generic moderation is most likely to miss. |

The value is in the ambiguous middle bands, which are deliberately over-sampled
relative to real-world frequency. Don't read the aggregate false-positive rate as
a production estimate — it reflects that over-sampling.

## Maintenance
- Re-run when you change thresholds, add a detection layer, or OpenAI updates the
  moderation model (scores can shift between versions — thresholds are not
  forever).
- When you find a real miss in production, add an **anonymized, paraphrased**
  version here. Never paste real user messages.
- Detection results are the most sensitive data in the app — decide deliberately
  whether to log flags at all, and minimize if you do.
