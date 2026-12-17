# Human-Centered AI Literacy — project rules

Renamed from "AI Literacy — Using AI Well" on 2026-09-25 (David). The repository
and the GitHub Pages address keep the old name, so shared links still work.

Read this before touching anything. It is the contract, not a summary.

## What this is

A twelve-lesson AI literacy course, plus Essentials (Essentials 1, 2, 3 and 4 built), for three audiences — educators, professionals
and students — built on the same CPA method as
`grade6-singapore-math-cpa`, with every factual claim governed by
`attestation-ledger`. Static site, no build step, deployed to GitHub Pages from
`main`. Pages must be served over http (ES modules), so use `npm run preview`
locally rather than opening files from disk.

## Layout

```
course.js          SOURCE OF TRUTH: tracks, Bloom levels, evaluation plan, lesson list
lessons/lesson-NN.js   one lesson's data — objectives first, then everything else
claims.js          every factual claim, as a ledger record (model proposals; applies attestations.js on load)
attestations.js    David's sign-offs and rejections, written only by the attestation desk; never edited by hand or by Claude
sources.js         every cited source in APA 7th edition, with the lessons that use it (DOIs checked against Crossref)
lesson-core.js     renderer for both pages; no side effects on import
index.html         hub: course search, lessons, design basis, evaluation (Kirkpatrick levels, cool to warm), claims ledger
lesson.html        one page for every lesson: lesson.html?n=1&track=educators
sources.html       the Sources page: the APA reference list, linked from every footer and the claims section
course.css         tokens, fonts, header and themes from Singapore Math; status colours from live-sound-eq-sop
theme-toggle.js    light/dark toggle, loaded in <head> before first paint
fonts/             self-hosted Lexend + Fraunces (OFL); no third-party font requests
mark/              footer mark: shared-world.svg (animated, home page only, with a Pause/Play button from kind.js; the still image is served under reduce motion) and shared-world-still.svg The still image is also shown small, with empty alt text, beside the same two lines of text in a lockup above the title on the home and lesson pages, not the Sources page (David, 2026-12-16): `BRAND_MARK` and `BRAND_LINES` in `lesson-core.js`, plus the static header in `index.html`. A test keeps the header's words the same as the footer's.
vendor/            the attestation-ledger engine, hosted with the site so pages make no third-party requests
tests/             alignment · governance · render · ui · readability · attest
scripts/attest.mjs   the attestation desk (`npm run attest`): David runs it; a private page on 127.0.0.1:8091 (attest-desk.js/.css); rules in attest-core.mjs
scripts/serve.js   local preview on :8080
scripts/csp.mjs    builds each page's Content Security Policy (`npm run csp`); a test fails if a page's policy is stale
start.js, fallback.js  page start-up as files, not inline scripts, so the policy can forbid inline code
scripts/ui-audit.js  in-browser audit used by /build-lesson and /ship
docs/attestation-guide.md  how David attests, rejects and re-checks claims (examples)
docs/claims-review.md      model review of all 50 claims, with sources (not an attestation)
docs/lesson-13-design.md   Essentials 1 (Staying Secure in the Age of AI) design and checked sources; built 2026-10-05
docs/lesson-14-design.md   Essentials 2 (Keeping Your Devices and Accounts Safe) design and checked sources; built 2026-10-13
docs/lesson-15-design.md   Essentials 3 (Talking With AI on the Phone) design and checked sources; built 2026-10-16
docs/lesson-15-research.md Essentials 3 source research (2026-10-13), re-checked on the sources' own sites at build time
docs/lesson-16-design.md   Essentials 4 (When a Crisis Calls) design and checked sources; built 2026-12-15
docs/essentials-gaps-ai-calls-and-security.md  AI voice-bot calls (built into Essentials 1, 2026-10-08) and Essentials 2's plan, ranking and checked sources
docs/lesson-08-design.md   Lesson 8 (Human-Centered AI) design and checked sources
docs/dark-triad-series.md  plan for a later series on recognising exploitative behaviour
docs/security-and-privacy-checks.md  how the site protects privacy and security, and how an organisation can verify it
docs/student-safety.md     student safety and data protection protocol: children's law by country (checked 2026-10-05), how the course follows it
docs/fact-check-2026-10.md fact recheck of all twelve lessons (October 2026): sources by field, fixes, cautions
docs/link-check-2026-10.md link check of every outside address (20 October 2026): what moved, what was fixed, which sites block scripts
docs/ux-foundations.md     David's portable UX/UI standard (full; `ux-foundations-concise.md` is the Occam-trimmed twin, keep both in step)
```

## Essentials

A second category beside the numbered lessons (David, 2026-10-05): habits anyone
needs, at any point in the course. An essential is an ordinary lesson file with
`category: "essentials"`, a `label` ("Essentials 1") and an `idPrefix` ("E1") for its
objective ids. It keeps a lesson number `n` for its page address only. Learners
always see the label (`lessonLabel` in `course.js`), never "Lesson 13". The hub lists
essentials in their own section above the lessons, in a dark framed band like the Singapore Math hub's access section (David, 2026-10-20), the hub counts them separately,
and previous/next links stay within a category. Every lesson rule above and below
applies to essentials unchanged.

## Design basis

Each framework has one job. Don't add a sixth without removing one.

| Framework | Job |
|---|---|
| Backward design (Wiggins & McTighe) | Order of work: objectives → evidence → activities |
| Revised Bloom's (Anderson & Krathwohl) | A level and an observable verb on every objective |
| CPA | Concrete → Pictorial → Abstract inside every lesson |
| ARCS (Keller) | Motivation. Relevance is where the tracks differ |
| Kirkpatrick | Evaluation: exit ticket (1), pre/post (2), transfer + follow-up (3); level 4 belongs to the adopter |

## Non-negotiables

- **A model proposes. Only David attests.** Every factual claim about AI lives
  in `claims.js`. A Claude session may add or reword `source: "model"` records
  with a rationale. It must never write a `source: "practitioner"` block, fill
  in `by`, or set `verified` — not even when asked to "just mark it attested".
  David edits those after checking them. To withdraw a claim, reject it with
  a reason; don't delete it. David attests at the attestation desk
  (`npm run attest`, 2026-10-21), which writes `attestations.js`; `claims.js`
  applies it on load. A Claude session never edits `attestations.js`, starts
  the desk, or opens its page (port 8091); the guard and `tests/attest.test.js`
  hold this. To help, tell David which claims are ready for him to check.
- **Backward design order holds.** A lesson starts as objectives only, with
  `ready: false`. It gets assessments, then activities, and only then
  `ready: true`. The alignment tests refuse anything else.
- **One core, three tracks.** Only the concrete stage's context and passage,
  ARCS relevance, and the transfer task vary by track. Objectives, checks,
  pictorial and abstract stages are shared. The render tests enforce this.
  A pictorial figure may draw its content from the track's concrete artefact
  (Lesson 1's grid once revealed, Lesson 2's comparison tool), but its
  controls, headings, moves and script stay the same in every track.
- **Concrete means a real output in the learner's hands**, which they act on:
  mark it, check it, rewrite it. A description of an output isn't concrete.
- **Passages say where they came from.** `planted` means written by a model
  with errors placed on purpose, and the page says so. `captured` means a real
  output, with the model and capture date. Prefer captured outputs when good
  ones turn up. Answer keys must not follow a guessable position pattern.
- **Every passage's answer key is a claim** in `claims.js`, because a wrong key
  teaches the wrong thing with authority. That is worse than no lesson.
- **Sources are current** (David, 2026-10-14; he prefers newer references).
  Five years by default; three for anything about AI tools, scams, security
  or platform features; one to two for statistics, with the year in the
  sentence. Older only for originals (a law, standard, definition, or the
  theory a framework is named after), paired with a recent source showing it
  still holds. Prefer sources about AI itself. Check every DOI against
  Crossref, and read the abstract before quoting a number.
- **Chatbots for emotional support need care** (David, 2026-10-14: their
  effects on different populations and cultures are unknown, and age and
  development come first). Never present benefit or harm as settled; say
  what is and isn't known, with current sources. Don't shame people who use
  one, and don't assume a trusted person is always there: name helplines
  (Child Helpline International lists them by country). Give the students'
  track the most care, with a trusted adult and the safeguarding route, and
  don't make one culture's way of seeking help the default.
- **No live model calls from the site.** No keys, nothing to break mid-class.
- **Objective verbs are observable.** Not "understand", "know", "learn",
  "appreciate". Bloom level `understand` is fine; the verb must be "explain",
  "describe", or similar.
- **Access, as in Singapore Math:** every SVG gets an `aria-label` carrying the
  same information as the drawing; reduced motion is respected; colour is never
  the only cue (status badges carry a shape and a word); access notes are
  per-lesson and name the channel.
- **Reteach criteria are specific.** `crit` names the signal that triggers
  reteaching, not a score.

## UI rules

The UX/UI baseline is the live Singapore Math site
(`davidpetry-cloud.github.io/grade6-singapore-math-cpa`). When in doubt, do
what it does. `tests/ui.test.js` enforces everything below from `course.css`.

- **Both themes, always.** Every colour token in `:root` has a twin in
  `:root[data-theme="dark"]`. Print forces light, on white paper. On screen, the
  light theme is warm sandstone (`--paper` #EBE1CF, `--card` #F2E9DA) with no bright
  white anywhere (David, 2026-10-16: white is for print only). The dark theme is the Danube at
  night (`--paper` #081B2E, `--card` #0F2840, a teal lamplight `--glow`), not grey
  (David, 2026-10-20). Check new UI in both themes
  and at 320px (WCAG reflow) as well as 375px before calling it done.
- **Contrast is 4.5:1 minimum** for all text, in both themes. The allowed
  text/surface pairings are listed in `PAIRS` in the UI test. A new pairing
  goes there first, and must pass, before it's used.
- **Token naming:** a bare hue (`--teal`, `--att`, `--peri`, `--rose`) is for
  borders and fills only. Its `-text` twin is the shade that passes as text.
  `--ink*` flips in dark mode, so it is never a background. Dark bands use
  `--header-bg`, `--btn-bg` or `--chip-bg`. Text on a lesson colour uses
  `--on-lc`.
- **Non-text contrast is 3:1.** Grid lines use `--edge` and buttons carry a
  2px `--btn-edge` ring, so their shape shows in both themes. Boxes are outlined
  at 1.5px: a coloured box in its own colour, a white box in `--edge` (David,
  2026-10-05). `--line` is only for lines inside tables, never a box's outline. Nothing that
  carries text is faded with `opacity`; use a token.
- **Reference tables of three or more columns are written twice** (a table
  and a stacked `.ref-list`), swapped by a container query, so nothing scrolls
  sideways at 320px.
- **A figure must not scroll sideways on a phone.** Every grid is drawn twice,
  as an SVG and as a `table.grid-alt` with the same caption. A container query
  on `.figure` shows the table when the SVG would not fit. New figures do the same.
- **Facilitator and learner content are kept apart.** Moves, say and watch
  sit in a `.facil` box headed "Facilitator notes", with the answer-key card
  after it. Warm-up and check notes start "Facilitator ·".
- **A control's accessible name contains its visible words** (the theme toggle
  has no `aria-label`). Every `summary` shows an arrow.
- **Labels that carry meaning** (status badges, answer-key labels) sit on their
  own `--card` background, so they pass wherever they're placed.
- **Type:** Lexend for all non-heading text, Fraunces for headings; both are
  self-hosted. Body text is 17px with 1.62 line height, after Apple's Human
  Interface Guidelines (David, 2026-10-20, as in Singapore Math):
  `html{font-size:106.25%}`, so 1rem = 17px and the reader's own browser text
  size still applies. Nothing is under 11px, and every page works with text at
  200% (the sidebar is sized in rem and the one-column breakpoint in em).
- **One type scale, no one-off sizes.** Every `font-size` is a `--fs-*`
  token: xs 13.6 · sm 15.3 · base 17 · md 19.1 · lg 21.3 · xl 28.9px · display.
  The heading order is fixed and tested:
  - page title: display;
  - section heading and the "Lesson N · Track" line: xl;
  - block and card titles, header pills: lg;
  - subheads, track choices, the passage, relevance: md;
  - instructions (`.sense`): base.
- **xs is for labels only:** ids, tags, timings, legends. Never use it for a
  sentence or question addressed to the reader. Those are base or larger. The
  UI test holds the list of selectors allowed to use xs.
- **SVG text** must sit inside its drawing (the audit checks that no text runs past the edge), and is sized in viewBox units, so check it at the figure's narrowest
  width. It must still reach 12.8px on screen. The test does the arithmetic.
- **Spacing** uses one scale for every margin, padding and gap: 0 · 2 · 4 · 8 ·
  12 · 16 · 24 · 32 · 48px. Corners use `--r-sm` (tags and chips), `--r-md`
  (buttons and callouts), `--r-lg` (cards and blocks) or `--r-pill`. Headings
  take `--lh-display` or `--lh-heading`, and body text `--lh-body`.
- **No hex colours outside the token blocks.** The header's colours are
  constants in their own `:root` block, because the header is dark in both
  themes.
- **Line length stays within 45–75 characters.** Running text is capped at
  `--measure`, or `--measure-serif` for Fraunces. The base rule is wrapped in
  `:where()` so a component can override it. `ch` is the width of a "0", which
  differs by font, so `ui-audit.js` counts real characters per line and fails
  anything over 75.
- **Focus ring** is `--focus`: `#B06A00` in light, amber in dark. It must be
  at least 3:1 against every surface it can sit on (WCAG non-text contrast).
- **Structure:** each page has one h1 and never skips a heading level. Lesson
  stages and sidebar boxes are h2, and their subheads are h3. Every control
  has a distinct accessible name: repeated visible text like "Reveal" gets
  screen-reader-only context (`.sr`). Reveal buttons toggle ("Show…" /
  "Hide…") so an activity can be run again, and hand focus to what they
  revealed. Builders have a "Start again" button. A change that re-renders
  the page is announced in the static `#announce` live region.
- **Shared wording:**
  - stage headings follow "Stage · Name": "Warm-up · Pre-check",
    "Concrete · …", "Check · Post-check";
  - the transfer block is "Use it this week" for every track;
  - sidebar headings are "Alignment", "Access notes" and "What learners leave
    with";
  - lesson titles use APA title case ("What a Model Actually Does"), David's
    choice on 2026-10-05; every other heading, stage name and button stays in
    sentence case. The render test checks the titles.

- **Security:** no inline scripts or `on…=` handlers in pages or mock screens;
  after changing the import map or a mock screen's script, run `npm run csp`.
  Nothing may load from another site (tested).

## Readability rules

`tests/readability.test.js` measures every ready lesson by who reads each
piece of text, using the same function `/build-lesson` uses. It checks a
Flesch–Kincaid grade ceiling for each kind of text, set at Lesson 1's levels
plus headroom:

- learner questions, facilitator notes, answer-key notes: grade 7
- framing: grade 9
- relevance/transfer: grade 10 (Students 8)
- example passages: grade 11 (Students 10)
- objectives: grade 11

No sentence anywhere may run over 35 words. If a lesson fails, rewrite it
shorter and plainer. Never raise a ceiling to make a lesson pass.
- **Tap targets:** buttons, header pills and radios are at least 44px tall;
  inline disclosures (`<summary>`) at least 44px. Never under 28px (Apple's
  minimum; WCAG's is 24px).
- **The header row** (back pill + theme toggle) is static HTML, outside `#top`,
  so re-rendering never removes it. New pages copy it from `lesson.html`.
- **A colour per lesson, from natural materials** (David, 2026-10-20: earthy,
  texture oriented, not childish): the lessons fall into three themes (`GROUPS`
  in `course.js`), each a value ramp from deep to lighter, low in saturation:
  Using AI well 1–5 in fired clay, Building for people 6–8 in steely blue (David, 2026-10-21, from his colour study; it was olive),
  Recognising manipulation 9–12 in forest pine (David, 2026-10-21; it was charcoal). The Essentials are cool
  stones: cobalt slate (1, nudged toward cobalt on 2026-10-21 to stay clear of steely blue), verdigris (2), basalt (3) and storm slate (4, David, 2026-12-10). `--lN` is the accent (borders,
  links, labels), readable as text on a card; `--fN` is the fill under `--on-lc`
  text, deep in both themes. No pinks and no fluorescents. Every colour is always
  paired with the lesson number and the theme's name.
- **The hub copies the Singapore Math hub** (David, 2026-10-20): the header wears
  its frame (grain, lamplight and, David's pick, the `textures/roof-diamonds.svg`
  Zsolnay roof-tile pattern, on dark frames only; the page keeps its paper grain) and closes
  with the Danube wave and its amber line; hub section headings carry the
  `textures/flourish.svg` flourish; lesson cards have petal corners (`--r-xl`/`--r-sm`) and a soft `--lift`, and
  open with a band in the lesson's fill (David, 2026-10-21): the number large
  ("01", or "E1" for an essential) and the theme's shapes in three tints, so a
  theme reads by shape as well as colour: arches for Using AI well, columns for
  Building for people, spires for Recognising manipulation (not discs, which read as letters), Zsolnay diamonds for
  the Essentials. The band is `aria-hidden`; below it come a chip, an objectives
  count, the title, one line of framing, an outlined status and a small
  decorative arrow (the title stays the card's one link); the Essentials sit in a full-width dark band with solid
  cards, like its access section, opened and closed by the Danube wave (David:
  a box cut into the page looked "boxy"); the Evaluation levels are the same
  cards in stone and earth, cool to warm: slate, verdigris, pine, clay. Lessons in design get a dashed outline and a dashed
  "In design" status. Number chips carry the `textures/stone.svg` grain.
- **Lesson pages wear the same frame** (David, 2026-11-12): one `.top` rule serves
  every page, so a lesson's header has the grain, roof diamonds and Danube wave,
  with its lamplight in the lesson's fill (`--lcf`) instead of a flat colour bar.
  Stage blocks, the objectives box and sidebar boxes take petal corners and
  `--lift`; a stage's top rule is 6px in its own colour (`--stage`). Print hides the wave.
- **Depth by illusion, never real 3D:** light, shade and shadow; nothing rotates,
  skews or tilts, so text never warps. Hover lifts a card straight up (6px) and
  deepens its shadow (David: "bring the motion back"); the shadow is `--lift-hi`.
- **Motion follows the device's reduce-motion setting.** No on-site motion switch
  (David, 2026-10-16). With reduce motion on, movement becomes a fade (David,
  2026-10-20, after Apple's guidelines, as in Singapore Math): nothing slides,
  zooms or scales; colour and shadow changes still ease; a hover lift stays put;
  track and theme changes are a plain View Transition cross-fade (the theme's
  circle needs motion on).

## Voice

Plain and specific. Scripts read like a person talking. Warm-ups surface a
misconception rather than rehearse a skill. `watch` names the actual error and
what to do about it. No hype about AI in either direction. The course is
neither "AI will change everything" nor "never trust it". The stance is: it's
a source, so use it like one.

## Building a lesson

1. Objectives are already in `lessons/lesson-NN.js`. Confirm them with David
   before going further. Everything downstream depends on them.
2. Write `warmup` and `check`: one pre and one post item per objective.
3. Write `stages` in CPA order, with passages or artefacts for every track.
4. Add any new factual claims to `claims.js` as model proposals, with reasons.
5. Fill `arcs`, `transfer` and `access`. Set `ready: true`.
6. `npm test`. Don't ship on a failure.
7. `npm run preview`. Check every track, the reveal controls, both themes,
   and 320px and 375px widths.

## Model guidance

Lessons that need a new interactive tool are worth Opus. Lessons that reuse
the passage-and-grid pattern are template work, and Sonnet handles them well.
Singapore Math found that designing the tool on Opus and writing the lessons on
Sonnet worked well.

| lesson | model | why |
|---|---|---|
| 01 | done | pilot, built on Opus |
| 02 | done | built on Opus with the prompt-comparison tool (`promptCompare` in `lesson-core.js`) |
| 03 | done | built on Sonnet: passage pattern with source cards, plus the `check-scale` figure (`checkScale` in `lesson-core.js`) |
| 04 | done | built on Opus: `sign-offs` exercise and the `sign-off` builder (`signoffStatus`, `signoffTimeline` in `lesson-core.js`), judged by the real ledger engine |
| 05 | done | built on Sonnet: `classify` exercise (passage pattern, error-kind keys) and the `checklist` builder (`checklistStatus`, `checklistGrid` in `lesson-core.js`) |
| 06 | done | built on Opus: `screen` exercise (a made-up AI-built screen in a sandboxed `iframe`, with a text version) and the `fix-first` grid (`fixFirstGrid`, `fixOrder` in `lesson-core.js`); abstract stages can carry reference `tables` |
| 07 | done | built on Opus: `audit` exercise (Lesson 6's sandboxed screen with WCAG and pattern keys) and the `contrast` checker (`checkContrast`, `contrastRatio`, `nearestPassing` in `lesson-core.js`); its worked example audits this site, and each row is checked in `tests/ui.test.js` |
| 08 | done | built on Opus: `judge` exercise (a made-up AI product page, keep / change / stop and what it touches) and the `control` grid (`controlGrid`, `controlView` in `lesson-core.js`), after Shneiderman's human control × automation framework |
| 09 | done | built on Opus: first of the Dark Triad series. Lesson 1's passage exercise (a made-up popular article per track) and the new `overlap` figure (`overlapPlot`, `overlapView`, `overlapPick` in `lesson-core.js`) |
| 10 | done | built on Opus: the `thread` exercise (dated moments, face to face and online, ordinary or warning sign and its pattern) and the `pattern` timeline (`patternTimeline`, `patternView` in `lesson-core.js`); adds the Dark Tetrad |
| 11 | done | built on Opus: the `chat` exercise (a made-up AI chat; each reply helpful or a manipulative move) and the `gains` figure (what you give, what the company gets; `gainsFigure`, `gainsView` in `lesson-core.js`) |
| 12 | done | built on Opus: the `respond` exercise (situations with safe or risky responses) and the `plan` builder (a record, support and a boundary; `planStatus`, `planGrid`, `planView`, `planFor` in `lesson-core.js`). The learner first chooses one of the track's concrete situations, so the plan is for something real, and the first step is trusting your gut (David, 2026-10-05). Safeguarding rules are held by tests |
| 13 (Essentials 1) | done | built on Opus (2026-10-05): the `inbox` exercise (made-up messages, genuine or scam, with signs and a second-channel check; `INBOX_LABEL`, `SIGN_LABEL` in `lesson-core.js`) and the `share` sorter (what's safe to put into a public AI tool; `shareStatus`, `shareGrid`, `shareView` in `lesson-core.js`). A pictorial stage may carry its own answer-key `claim`, and a lesson its own `followUp` line. On 2026-10-08 one scam per track became an AI voice-bot call, shown with the `call` kind ("Phone call (written out)") |
| 14 (Essentials 2) | done | built on Opus (2026-10-13): the `requests` exercise (made-up on-screen requests keyed say yes, say no or check first, with what to look at: where it came from, what it asks to see, a rush; `REQUEST_LABEL`, `LOOK_LABEL` in `lesson-core.js`) and the `recover` builder (eight recovery steps put in order with Move up and Move down, each with a range of right places where the NCSC's and the FTC's orders differ; `recoverStatus`, `recoverMoveText`, `placesText`). Moves, show and Start again are announced in `#announce`. The inbox renderer is untouched; the two share message CSS. Prompt injection moved to the companion module "UX/UI for AI builders" |
| 15 (Essentials 3) | done | built on Opus (2026-10-16): the `pause-call` exercise (two written-out calls per track, one you didn't make and one you made to the official number, each stopped at four pause points with three choices and a toggling "Show the answer" that hands focus to the answer and follows the learner's choice; `CALL_KIND`, `pauseVerdict`, `pauseAnswer` in `lesson-core.js`) and Essentials 1's `share` sorter generalised to a stage's own `bins` (three here; `short` labels the drawing's rows). Essentials 1's two-bin sort is unchanged, and a test pins its drawing |
| 16 (Essentials 4) | done | built on Opus (2026-12-15): the `crisis-clock` exercise (one made-up storm, eight events per track (nine for professionals, with a Tokyo-office fake earthquake warning added 2026-12-16) shown one at a time with **Next event** and never on a timer, each asked real or fake, who acts and how soon, with a toggling "Show the answer" that follows the learner's choice; `REAL_LABEL`, `EVENT_KIND`, `clockStatus`, `clockVerdicts`, `clockAnswer` in `lesson-core.js`) and the `board` figure (the same choices of who acts, drawn as a grid of people or teams by events with a table twin; `boardStatus`, `boardGrid`, `boardView`). Claims proposed, open for review. |

One lesson per session.

## Testing

```
npm install
npm test
```

- `alignment`: backward design, Bloom, CPA order, timings, ARCS, Kirkpatrick,
  access, passage provenance, and answer keys that aren't positional.
- `governance`: every cited claim exists, there are no orphans, a model claim
  never resolves as attested (even when disguised), and the ledger version
  pinned in each page matches the installed one.
- `render`: jsdom. Stage order on the page, track switching changes only what
  it should, grid aria-labels before and after reveal, badges keep their text,
  and lesson colours.
- `ui`: contrast of every allowed pairing in both themes, token usage, type
  scale and heading order, xs reserved for labels, SVG label size, spacing
  and radius scales, no hex colours outside tokens, focus-ring contrast,
  heading line heights, prose measure,
  self-hosted fonts, tap targets, and theme toggle behaviour.
- `readability`: grade ceiling and sentence length per text role, for every
  ready lesson.

When bumping `attestation-ledger`, change the version in `package.json`, copy
`node_modules/attestation-ledger/src/index.js` into
`vendor/attestation-ledger@<version>/src/`, and change the import map in **every**
HTML page. The engine is hosted with the site so pages make no third-party
requests (privacy for students, 2026-10-05). The governance tests fail until the
pins agree and the hosted copy matches the installed one.

## Commits

One commit per lesson, message `lesson NN: <topic>`. Tool, claim and design
changes get their own commits, so `git log --oneline` reads as a build history.

## Status

Lessons 1–5 are built. Lesson 2 (2026-09-23) added the `prompt-pair`
exercise and `prompt-compare` figure (`docs/lesson-02-design.md`). Lesson 3
(2026-09-23) reuses the passage exercise and adds the `check-scale` figure.
Lesson 4 (2026-09-24) adds the `sign-offs` exercise and the `sign-off`
builder (`docs/lesson-04-design.md`); its sign-offs are fictional lesson
material, never in `claims.js`. Lesson 5 (2026-09-24) adds the `classify`
exercise and the `checklist` builder (`docs/lesson-05-design.md`). Its
objectives 5.1 and 5.2 were reworded on 2026-09-24 to meet the objectives
grade ceiling; the levels, verbs and meaning are unchanged, and David
confirmed the new wording the same day.

Lessons 6 and 7 were built on 2026-09-24, both approved by David the same day. Lesson 6, "UX/UI: Judging What AI Builds", teaches five
usability goals and the design principles by having learners judge AI-built
screens. Lesson 7, "Accessible and Mindful UX", covers WCAG by its four
principles and levels A, AA and AAA, a contrast checker, and wellbeing
(calmer defaults, natural pause points, auditing for addictive patterns). Both
designs are approved in `docs/lesson-06-design.md` and
`docs/lesson-07-design.md`. Both need Opus, because each adds a tool. All seven lessons are built.

**Lesson 8, "Human-Centered AI" (2026-09-25):** David asked for a section on
human dignity, children's rights, wisdom, ethics and human relationships, with
UNESCO as a source, all grounded in research. It is Lesson 8 of this course.
He approved its objectives and stage design on 2026-09-25, and it was built
the same day; the plan and checked sources are in `docs/lesson-08-design.md`.
Its ten claims are proposed, awaiting his attestation. He also wants a
later deep-dive series on recognising Dark Triad behaviour, framed as
behaviours, not labels, for all three tracks with the students track adapted
for safeguarding (`docs/dark-triad-series.md`). Lesson 8 does not use the term.

David decided on 2026-09-24 to keep them as Lessons 6 and 7 in this course
for now, and later to lift them into a companion module, working title
"UX/UI for AI builders". Build them so that move stays cheap: each lesson
self-contained in its own data file and design doc, and its tools in
`lesson-core.js` beside the others, with no Lesson 6 or 7 content hard-wired
into the hub or the shared page layout.

David also decided (2026-09-24) that Lesson 6 is a reusable UX/UI foundation
for his other projects, and that its goals and principles become their own set
of lessons in the companion module, for example one short lesson per goal or
principle, while staying in Lesson 6's abstract stage as the overview. That
series is not designed yet and goes through the backward-design gate like any
lesson.

There are 150 claims (Lessons 8, 9 and 10 each added ten on 2026-09-25, Lesson 11 six, Lesson 12 eight, the fact recheck one more, `bau-repeated-behavior`, Essentials 1 eleven on 2026-10-05, two more for its voice-bot rows, `ai-voice-calls` and `uk-159`, on 2026-10-08, and two for its in-call table, `answering-bot-calls` and `ai-disclosure-laws`, on 2026-10-13, and Essentials 2 eleven on 2026-10-13: seven sourced claims and four answer keys, and Essentials 3 twelve on 2026-10-16: eight sourced claims, one of them `bank-fraud-call-ftc` drafted for Essentials 1, and four answer keys; and Essentials 4 ten on 2026-12-15: seven sourced claims and three answer keys, then two US claims on 2026-12-16, `wea-us` and `hipaa-breach-clock`, read on the eCFR, and three Asia-Pacific claims the same day, `jma-eew-seconds`, `jma-fake-eew` and `au-scams-framework`, then `colorado-chatbot-disclosure` on 2026-12-16; and Lesson 7 one on 2026-12-17, `tiktok-dsa-fine`, the EU's Digital Services Act fine on TikTok's addictive design, still Proposed). All twelve lessons and Essentials 1, 2, 3 and 4 are built. David attests them
himself, one lesson at a time, writing each practitioner block by hand; never a
Claude session. By 2026-09-25 he had attested six, five of them in Lesson 1.

**Essentials 4, "When a Crisis Calls" (2026-12-15):** built on Opus to David's
approved stage design (`docs/lesson-16-design.md`, Built). Its sixteen new claims are
model proposals, shown as Proposed: none is attested, and David has not reviewed
them. He asked (2026-12-15) that the lesson ship with them open for review, and
that others can help: reviewers use the "Review a claim or source" issue form,
linked from the Sources page. The EU texts were read in the Official Journal
(EU Publications Office) and the UK alert pages on GOV.UK; each rationale quotes
what it rests on. US rows (FCC Wireless Emergency Alerts, FEMA IPAWS, HIPAA) and
Asia-Pacific were left out: those sites refused scripted reading, and David chose
to ship without them. Deviations from the design are listed in its Built section.

**Essentials 3, "Talking With AI on the Phone" (2026-10-16):** built to David's
approved stage design (`docs/lesson-15-design.md`, Built). Unlike Essentials 2, every
source was opened on its own site (the FCC's guide and the FTC alert in the browser
pane, because those sites refuse scripted requests). The professionals' "IT help desk"
call stayed, because CISA/FBI AA23-320A (revised 29 July 2025) has the one-time-code
line (decision 3). Two things go past the approved design, and David kept both (2026-10-16):
a California row in "What it must tell you" (AB 1609, chaptered 28 September 2026,
in force 1 January 2027: no bot may claim to be human, and customers can ask for a
person, on the phone too; claim `california-human-agent-law`), and a facilitator line
on the FCC's pending political AI-call waiver (DA 26-940; adults in the US only;
re-check before each use). The "Can you hear me" reveal says the FCC *warned* a
recorded "yes" could be misused, not that it has happened.

**Essentials 2, "Keeping Your Devices and Accounts Safe" (2026-10-13):** built to
David's approved stage design (`docs/lesson-14-design.md`, Built). The fake-update
items stayed because agency sources were found (CISA's update training page and the
CISA/FBI Interlock advisory, AA25-203A). The build session's network policy blocked
the agency sites, so new sources were checked through web search, not opened; each
claim's rationale says which, and David opens them before attesting.

Contrast ratios in the checker are rounded down, so a pair can never round up
into a pass; lesson copy quotes the checker's numbers (2.44, 1.94, 2.16, and
2.84 for #999999 on white). The sign-off builder counts whole calendar days to
the lapse date it shows, because the ledger's own count drops a day after
midday UTC.

## Security

This follows David's Security Standard (step 1: documentation only). **Project type: Static website (course, GitHub Pages).**

The principle: layered security, stronger than most people think necessary, and invisible to users: no extra steps unless they truly protect someone. Integrity is the point: what people receive must be exactly what was sent (order a TV, get a TV, not an inflatable unicorn pool toy).

### Layer 1: every project

- **Accounts:** passkeys (phishing-resistant) on GitHub and Google; no SMS codes.
- **Repository:** `main` is protected from force-push and deletion (a ruleset); secret scanning and push protection are on; Dependabot is on; private vulnerability reporting is on. David changes these settings; Claude can't, so flag it if one looks off.
- **Process:** every change goes on a branch with a draft pull request. Nothing merges without David's clear yes. Tools and sessions get least-privilege access. Never commit secrets or personal data.
- **Integrity:** what people receive must be exactly what was sent. Pin dependencies with lockfiles, verify downloads against checksums, add no unreviewed third-party code, and keep automated checks so a protection can't silently disappear. No QR codes in printed material; use a short, readable address instead.
- **Privacy:** collect nothing that isn't needed. No tracking or analytics by default. Follow children's-data rules for anything students may use.
- **No sensitive information:** nothing exploitable goes into code, pages, comments, docs, commit messages or pull request text: no personal emails, phone numbers or home addresses; no account names beyond the public GitHub handle; no secrets, tokens or passwords; no internal hostnames, server paths, local file paths or environment details; no software or version banners, debug output or stack traces; no lists of connected services or accounts; no notes about where defences are weak; no `claude.ai/code/session` links. Error messages shown to users stay generic. Commits use the GitHub noreply address. Security notes describe what is protected, not how to get around it.
- **Before building:** list the security layers in the plan.

### Layer 2: websites

- A strict Content-Security-Policy: `default-src 'none'`, then allow only `'self'` for what the page needs; `base-uri 'none'`; `form-action 'none'` unless a form is needed; `upgrade-insecure-requests`.
- No third-party scripts, fonts or trackers. Self-host them.
- HTTPS enforced.
- Referrer policy `no-referrer` or `strict-origin`.
- A `/.well-known/security.txt` file.
- An automated check that every page keeps the policy.

How to report a problem privately: see `SECURITY.md`.
