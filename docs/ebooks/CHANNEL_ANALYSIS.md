# Channel Analysis — Anil Saini Fire Academy (@AnilSainiFireAcademy)

Source: public channel listing read with `yt-dlp --flat-playlist` (titles, durations, view counts) on 16 Nov 2026.
Only titles/metadata were read; video content itself was not transcribed. Where a video description was empty,
the e-book scope is built from the title plus standard industry practice, not from invented claims.

## 1. Channel inventory

| Tab | Count | Notes |
|---|---|---|
| Videos | 62 | Mix of fire-protection explainers, electrical how-tos, NOC awareness, tools/apps, mindset talks |
| Shorts | 45 | Fire safety explainers (water curtain, CO2, types of fire/cylinder, NOC awareness) + mindset/health shorts |
| Live streams | 3 | Sprinkler system design live, fire-protection live sessions |
| Playlists | 7 | Fire, Fire Academic Series, Design, Electrical, NLP Series, Energy Of Universe Series, A ks 12 |

Language: predominantly Hindi / Hinglish with English titles. Audience: site engineers, MEP and civil students,
facility managers, contractors, building owners seeking NOC.

## 2. Topic clusters (62 long videos + shorts + streams)

### A. Fire protection engineering (core, ~45% of long videos)
- Fire Protection System Design Method — NBC 2016 (live)
- Fire pump installation & operation (step-by-step webinar); Fire pumps as per NBC 2016 (Hindi)
- Inspection of an old fire pump room — hidden hazards
- Fire pressure switch wiring & working (failure = system failure)
- Designing of sprinkler system (video + live stream)
- Fire alarm design (conventional system + cable calculation); how a fire alarm works; smoke & heat detector types
- Water curtain system
- Data-centre fire protection; CO2 gas system (short)
- Fire Fighting System — complete information (long video + shorts)
- Fire extinguishers: introduction to home fire safety, types of fire & types of cylinder, how to deal with fire
- Fire codes every professional must know (short)

### B. Compliance, NOC and awareness (~15%)
- Essential fire safety requirements for building approval & NOC
- "No fire system, just NOC?" — the reality (NOC vs real safety)
- Residential building fire safety guide
- Fire accidents (Malviya Nagar, Muzaffarpur hospital, Lucknow) — why NOC checking matters
- Summer fire-incident prevention; "demand NOC" shorts

### C. Electrical practice (~15%)
- Hi-Pot test on 11 kV underground cable; HT cable fault location without digging
- K factor in LT panel; KA (kA) factor in main DB board
- Cable size calculation formula / cable selection guide
- LT panel, DB and cable-size calculation (short)

### D. Tools, apps and business (~8%)
- Site Engineering Calculator App (links wcalcul MS-angle weight calculator)
- AMC MEP 24x7 One App tutorial for clients & partners

### E. Mindset, NLP, wellness, social commentary (~17% — outside SGE domain)
- NLP series, Energy of Universe series, success/consistency talks, goal-setting, fear, habits
- Health shorts (diet, milk, soap, alum, sleep) and travel/news commentary

Decision: cluster E is **not** converted into a first-batch e-book. Several health claims in those shorts are not
evidence-based and would damage SGE's technical credibility. A "career & discipline for fire/MEP professionals"
title is listed as a possible batch-2 item built only from the non-medical talks (consistency, goal-setting).

## 3. Demand signals (from view counts and titles)
- NOC and compliance titles outperform deep-technical ones ("बस NOC चाहिए" ~398 views; NOC guide 326).
- Practical pump-room / pressure-switch content is the most "pain-driven" (a failed switch = failed system).
- Hindi-first search language → each e-book carries a Hindi–English glossary and Hinglish callouts.
- The channel's own tool/app pushes (calculator, AMC MEP app) map directly to SGE's website tools and AMC MEP 24x7 app.

## 4. Gaps the channel does not close (opportunities)
1. No written, printable reference for any video → every e-book is a checklist/worksheet product.
2. No worked numeric examples shown as downloadable calculation sheets.
3. NOC process is discussed as awareness, not as a document-ready checklist.
4. Pump controller logic / cut-in/cut-out settings explained verbally only.

## 5. Resulting first batch (12 e-books)
See `catalog.yaml`. Each has a prompt file in `prompts/<slug>.yaml`, source in `content/ebooks/<slug>.md`,
and a built PDF in `docs/ebooks/pdf/`.

## 6. Accuracy policy
- Standards are cited by document (e.g. NBC 2016 Part 4, IS 2190, IS 3844) — clause numbers are not quoted unless certain.
- Every e-book carries an "edition check" note: confirm against current BIS/NBC edition and the local Fire Service rules.
- Worked examples are clearly labelled illustrative; they are not a substitute for a stamped design.
