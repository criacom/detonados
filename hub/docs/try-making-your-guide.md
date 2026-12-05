# Try making your guide!

Building kit for a behavioral walkthrough, using the BGRE method of the CRIACOM Walkthroughs (Detonados CRIACOM, UEL). Version 1.0, December 2026.

This guide is for building the walkthrough of any game, the way we do it at CRIACOM. Use whichever AI assistant you like, but check everything: AI organizes and compares; whoever states a fact about the game is the cited source or your own playthrough. The prompts below are templates. Replace whatever is in brackets and always paste the source material along with the request.

The examples use a fictitious action RPG, "Legend of the Axe", so that templates are not mistaken for data from a real game.

## Step 0 · Project sheet

Before opening any guide, decide what you will cover. An undefined scope is the most common reason a walkthrough never gets finished.

```text
game:            Legend of the Axe (fictitious example)
platform:        Master System
edition:         cartridge, Brazilian release, revision 1
game language:   English
mode:            main campaign, single player
scope:           from start to credits + optional items
out of scope:    speedruns, glitches
achievements:    [none | RetroAchievements set: name and version]
expected hours:  [estimate]
```

**Measures**
- 1 game, 1 edition, 1 platform per walkthrough. Different versions (remake, re-release, patch) are different games until shown otherwise.
- Note the exact version: region, cartridge revision, patch or build number.

## Step 1 · Source catalogue

Gather community documentation: FAQs, guides, maps, manuals, wikis and reference videos.

**Measures**
- At least 3 independent sources; 4 to 6 is ideal.
- At least 1 map source and 1 source covering the whole game.
- A source that copies another does not count as independent. Note when that happens.

**Reference template (one per source)**

```text
[S1]
author/pseudonym:  [as shown in the source]
title:             [guide title]
site and URL:      [address]
section used:      [chapter or section]
guide version:     [if any]
game version:      [edition/platform the guide covers]
accessed on:       [date]
licence/permission:[what the author allows]
```

**Prompt 1 · organize the sources**

```text
Below I will paste the headers and some excerpts of [N] guides about [game], [platform], [edition].
For each source, fill in the reference template: author/pseudonym, title, URL, section, guide version,
game version covered and access date.
Rules:
- Use only what is in the pasted material. If a field is missing, write "not stated".
- Do not invent URLs, authors or dates.
- Flag sources that seem to copy another source.
- Flag sources that cover a different version of the game.
[paste the material here]
```

## Step 2 · Route skeleton

Reconstruct the progression: what comes before what, what is required, what is optional and what unlocks what.

**Measures**
- Chapters of 30 to 90 minutes of play, each ending at a clear milestone (boss, key item, new area).
- 6 to 15 steps per chapter.
- Stable IDs from the start: `C01`, `C01-P03`. Never renumber; to insert, use `C01-P03a`.

**Prompt 2 · progression skeleton**

```text
Based only on sources [S1] to [S4] pasted below, build the progression skeleton of [game].
Output a table with the columns:
id | chapter | area | objective | prerequisites | unlocks | required? | sources | notes
Rules:
- Each row cites the source(s) [S#] supporting it.
- When sources disagree, do not pick one: write "DISCREPANCY" and describe what each says.
- If information is missing for a stretch, write "GAP".
- Add nothing that is not in the sources.
[paste the sources here]
```

## Step 3 · Behavioral coding (A–R–C)

For each step, describe the contingency programmed by the game. This is where the walkthrough becomes a research instrument.

**Minimal codebook**

| Field | What to record | Example |
|---|---|---|
| `antecedent` | what the game presents | wooden barrier on the path; axe in the inventory |
| `response` | class of player actions | strike the barrier with the axe |
| `programmed_consequence` | what the game does next | the barrier vanishes; the path opens |
| `scale` | molecular, intermediate or molar | intermediate |
| `dependencies` | what must have happened before | having obtained the axe (C02-P02) |
| `functional_hypothesis` | interpretation, kept apart from fact | hypothesis: reinforcement by access to a new area |
| `sources` | where each fact comes from | [S2], [S3] |
| `status` | documentary, checked in a playthrough or disputed | documentary |

**Prompt 3 · code the contingencies**

```text
For each step in the table below, describe the programmed contingency in the fields:
antecedent, response, programmed_consequence, scale, dependencies, functional_hypothesis, sources, status.
Rules:
- "programmed_consequence" is what the game does. Do not call it reinforcement or punishment.
- Write any functional reading only in "functional_hypothesis", starting with "hypothesis:".
- "scale": molecular (seconds: a strike, a dodge), intermediate (minutes: one fight, one room)
  or molar (hours: get an item and return to an area).
- "status" always starts as "documentary".
- Keep the table's IDs.
[paste the table from step 2 here]
```

## Step 4 · Build the site

Turn the corpus into a navigable site: in each step, the guide comes first and the lab (A–R–C, sources, hypotheses) sits behind a collapsible button.

**Folder structure**

```text
my-game/
  index.html
  assets/css/style.css
  assets/js/app.js
  assets/data/guide.json         the corpus, kept apart from the layout
  assets/img/cover.webp          volume cover
  assets/img/shots/c01-p03.webp  one screenshot per step, named by ID
  SOURCES.md                     full source catalogue
  CHANGELOG.md                   what changed in each version
```

**Image measures**

| Item | Size | Format | Max weight |
|---|---|---|---|
| Cover | 900 × 1200 px (3:4) | WebP or JPG, quality 80 to 85 | 400 KB |
| Screenshot, classic 2D game | native resolution scaled 3× or 4× with no smoothing (nearest neighbour). Master System: 256 × 192 → 768 × 576 or 1024 × 768 | PNG or lossless WebP | 300 KB |
| Screenshot, 3D or HD game | 1280 × 720 (16:9) | WebP, quality 80 | 150 KB |
| Map | 1600 to 2400 px wide | PNG or WebP | 800 KB |

**Text measures**
- Guide text per step: 40 to 120 words. Lab: 60 to 200 words.
- Body text at least 16 px; the site must work on a 360 px screen.

**Example of one step in `guide.json`**

```json
{
  "id": "C02-P05",
  "chapter": "C02",
  "title": {"pt": "A barreira da floresta", "en": "The forest barrier"},
  "guide": {"pt": "Use o machado na barreira de madeira ao norte do vilarejo.", "en": "Use the axe on the wooden barrier north of the village."},
  "arc": {
    "antecedent": "wooden barrier; axe in the inventory",
    "response": "strike the barrier with the axe",
    "programmed_consequence": "the barrier vanishes and the north path opens",
    "scale": "intermediate",
    "dependencies": ["C02-P02"],
    "functional_hypothesis": "hypothesis: reinforcement by access to a new area",
    "status": "documentary"
  },
  "sources": ["S2", "S3"],
  "shot": "assets/img/shots/c02-p05.webp"
}
```

**Prompt 4 · generate the site**

```text
Create a static website (HTML, CSS and JavaScript, no external libraries or CDN) that reads assets/data/guide.json
and shows:
- chapters as tabs; in each chapter, the list of steps;
- in each step: title, screenshot, guide text and a collapsible "Lab" button with antecedent, response,
  programmed consequence, functional hypothesis and sources;
- a sources page generated from SOURCES.md;
- Portuguese and English, with the language choice in the URL (?lang=en);
- readable on 360 px to 1440 px screens, with visible focus and keyboard navigation.
Constraints: no cookies, localStorage, accounts, submission forms, analytics or network calls.
```

**Before playing:** freeze the walkthrough's reference version (for example, `v1.0` on GitHub). It records what the player had available during the playthrough.

## Step 5 · Play

Play for real. You do not have to follow the guide's route: the trajectory you take is the data.

**Session sheet (one per session)**

```text
session:           S03
date:              [yyyy-mm-dd]
start/end:         [hh:mm] / [hh:mm]
game version:      [edition/platform]
guide version:     v1.0
familiarity:       [never played | played before | finished before]
goal:              [what you plan to do in this session]
recording:         [yes: file and segment | no]
```

## Step 6 · Record episodes

An episode is a game situation plus what you did and what happened. Record it during the session or right after, and note which.

**Measures worth taking**
- **Frequency:** number of attempts until solved (for example, 4 strikes without the axe).
- **Latency:** time from first contact with the situation to the solution (mm:ss).
- **Duration:** time spent in an area or a fight.
- **Timestamp:** position in the video (hh:mm:ss), if recorded.
- **Assistance:** none, map, hint, solution or adaptive AI, in the order used.

**Observation states (do not mix them)**

| Code | When to use |
|---|---|
| `observed` | it happened and you saw it |
| `did_not_occur` | the situation was tested and the response did not happen |
| `not_tested` | you never faced or tried it |
| `unknown` | something happened, but you cannot tell what |
| `not_recorded` | it may have happened, but nobody wrote it down |

**Prompt 5 · turn an account into episodes**

```text
I will describe what happened in session [S03] of [game]. Organize it into episodes, one per row, with the fields:
episode | guide_step (ID or "outside the guide") | antecedent | response | outcome | attempts | latency
| assistance (in order) | observation_status | timestamp | recorded (during | retrospective)
Rules:
- Do not fill in any field I did not report: write "not_recorded".
- Do not infer outcomes. If I did not say what happened, the outcome is "unknown".
- Do not confuse "did not test" (not_tested) with "did not happen" (did_not_occur).
- At the end, list anything ambiguous for me to confirm.
Show me the table to check before anything else.
[session account]
```

## Step 7 · Audit

Compare the playthrough with the guide. Agreement is evidence; a discrepancy is valuable information, never an error to hide.

**Prompt 6 · audit**

```text
Compare the episodes below with the steps predicted by the guide (version [v1.0]), using the IDs.
List them in three blocks:
1. Agreements: step, what the guide predicted, episode that confirms it.
2. Discrepancies: step, what the guide predicted, what happened, possible explanations (version, order, assistance).
3. Not tested: steps the playthrough did not cover.
Rules:
- Do not change the guide. Propose corrections with justification and evidence (episode, timestamp, source).
- Repeated documentary information does not count as an independent observation.
- A single attempt does not demonstrate a behavioral function.
[paste the episodes and the guide steps here]
```

**CHANGELOG entry template**

```text
v1.1 · [date]
C02-P05  corrected  the barrier also opens with the fire spell
         evidence: S03-E12 (00:41:10); [S4], section 3
         status: documentary → checked in a playthrough
```

## Step 8 · Share

Publish the guide on GitHub Pages, with sources and changelog. Keep your records yourself: the BGRE collaborative repository does not accept data yet.

**Before publishing**
- Credit every FAQ, guide and map author, in the step where the information appears and in `SOURCES.md`.
- No third-party text, map or image copied in full without permission.
- No personal data in public files: no names, e-mails or player profiles.
- AI appears in the production history (model, date, procedure), never in place of the FAQ author.

## Final checklist

- [ ] Project sheet with the exact game version
- [ ] At least 3 independent sources catalogued and credited
- [ ] Route with stable IDs; discrepancies and gaps flagged
- [ ] A–R–C in every step; hypotheses kept apart from facts
- [ ] Site readable at 360 px, with no data collection
- [ ] Guide reference version frozen before playing
- [ ] Sessions and episodes recorded with an observation state
- [ ] Audit done; corrections in the CHANGELOG
- [ ] Sources and credits checked before publishing

---

CRIACOM Walkthroughs (Detonados CRIACOM) · CRIAtividade & COMportamento · Universidade Estadual de Londrina. Lab: https://criacom.github.io/lab/ · Instagram @criacom.uel. Theoretical basis: de Oliveira, Mazza & Neves Filho (2026), *Perspectives on Behavior Science*, https://doi.org/10.1007/s40614-026-00528-x
