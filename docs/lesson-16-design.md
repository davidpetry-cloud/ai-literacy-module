# Essentials 4: When a Crisis Calls. Design

**Category:** an essential, like Essentials 1 to 3. It will be `lessons/lesson-16.js`
(`n: 16`, `label: "Essentials 4"`, objective ids `E4.`). Working title.

**Status:** objectives, the split wording of E4.2 and E4.4, and the warm-up and check
approved by David on 2026-12-10, and the stage design the same day (with "Crisis Clock"
capitalised). **Registered 2026-12-10:** `lessons/lesson-16.js` holds the objectives, warm-up
and check (`ready: false`), it is in `course.js`, and its colour is storm slate, `--l16`
#3E4A56 light / #AAB8C6 dark, `--f16` #3E4A56 / #4B5765 (text contrast 7.0 to 9.1 in
both themes). **Built 2026-12-15** on Opus (see Built, at the end). Its claims are model
proposals, open for review; none is attested.

**Why its own essential (David, 2026-12-09):** David asked for a scenario where a
person's bank or healthcare provider seems to call, but the call breaks the
organisation's own protocol or the rules that now govern it. The rules include state
and federal law in the US, EU law, and the rules that come into force during an
emergency such as an infrastructure failure, a weather warning or an earthquake. The
scenario has to show several departments coordinating across countries in real time.
Essentials 1 teaches spotting a scam and checking it another way. Essentials 3
practises one call at a time. Essentials 4 adds what neither covers:
- a real emergency that scammers ride on;
- healthcare as well as banking;
- many people and teams acting on the same events at once.

**Jurisdictions, in order (David, 2026-12-09):** the EU first, because it already has
guardrails in force; then the US (federal and states), the UK and Asia-Pacific.

## Objectives (approved 2026-12-10)

- **E4.1** *(understand)*: Explain how a real emergency alert, and a real contact from
  your bank or healthcare provider, differ from an impersonation. Use the rules that
  bind them where you live.
- **E4.2** *(apply)*: Respond to a call or message that claims to come from your bank or
  healthcare provider during an emergency. Check it against how they really work,
  refuse what they never ask for, and confirm on an official channel.
- **E4.3** *(analyze)*: Sort the events of a fast-moving emergency by who needs to act,
  which rule applies and how soon.
- **E4.4** *(evaluate)*: Judge a public message written during an emergency, perhaps
  drafted by AI. Check that it is accurate, says it used AI where the law requires,
  and tells people how to check it is genuine.

E4.2 and E4.4 were each split into two sentences on 2026-12-10: as approved they ran to
38 and 39 words, over the 35-word limit. The level, verb and meaning are unchanged; David confirmed the wording the same day.

One core, three tracks (the rule in `CLAUDE.md`): the objectives are shared. Only who
"needs to act" in E4.3 changes by track:
- **Professionals:** the teams.
- **Educators:** school roles.
- **Students:** a trusted adult, the bank, the clinic and the emergency number.

Readability (`tests/lib/readability.js`): objectives grade 8.1 (ceiling 11), longest
sentence 22 words (limit 35). Warm-up and check questions grade 3.0, notes 4.6
(ceiling 7).

## Warm-up and check (approved by David 2026-12-10)

One pre and one post item per objective. No item quotes a legal deadline: those wait
until their sources are opened (see Sources).

**Warm-up (5 min)**

- **w1 (E4.1):** "An emergency alert pops up on your phone. A minute later, a text asks
  you to confirm your details to keep getting alerts. Is that part of the same alert?"
  *Expected:* Many say yes. Note who says a real alert never asks for details.
- **w2 (E4.2):** "In a flood, your bank calls. It says your money is at risk and must move
  to a safe account now. Why might that feel right?" *Expected:* Most say the emergency
  makes it believable. Note who says a real bank never asks you to move money.
- **w3 (E4.3):** "A storm knocks out a bank's computers and fake bank calls start the same
  morning. Who should know first?" *Expected:* Most name one person or team. Note who
  says different people need to know different things, and at different times.
- **w4 (E4.4):** "A company posts an update during an emergency. How could you tell if it
  is really from them?" *Expected:* Most say the logo. Note who says to check it on the
  company's own site or a number you already have.

**Check (10 min)**

- **p1 (E4.1):** "Name two ways a real emergency alert differs from a scam that copies it."
  *Crit:* Names two: a real alert doesn't ask for personal details, doesn't need your
  number, and points to an official site or number. Reteach if they trust a message
  because it arrived during the emergency.
- **p2 (E4.2):** "During a flood, a text says it's from your clinic. It asks for your
  insurance number to move your records. What do you do?" *Crit:* Doesn't reply or tap
  the link. Calls the clinic on a number they already have. Students tell a trusted adult
  first. Reteach if they'd send part of the number "to be safe".
- **p3 (E4.3):** "Three things happen in one morning: a real alert, a fake bank call, and
  the clinic's booking system going down. For each, who acts and how soon?" *Crit:* Gives
  each event its own owner. Says some need action at once and some start a reporting
  clock. Students name a trusted adult, the bank and the clinic on official numbers.
  Reteach if one person handles everything, or nobody owns an event.
- **p4 (E4.4):** "Read this AI-drafted update (shown on the page). What would you change
  before it goes out?" *Crit:* Removes anything unchecked. Adds where to confirm it's
  genuine. Says it was made with AI where the rules require. Reteach if they'd post it
  because it sounds official.

**Exit ticket:** "How ready do you feel to handle calls and messages during an emergency?
(1 = not at all, 5 = very)" and "Who will you call, and on which number, if your bank or
clinic contacts you in an emergency?"

Two deliberate choices: p1's details come from GOV.UK's Emergency Alerts pages (read
2026-12-10); the EU and US equivalents are checked before the build. p2 says "a number you
already have", as Essentials 3 does, so learners don't use a number from the message.

## The scenario: one emergency, many messages

A fictional river flood in a fictional Danube city, keeping the course's look. A
second region joins later in the timeline. All organisations are made up; no real bank,
clinic or agency is named as the caller.

**Time is simulated, not live (access).** WCAG 2.2.1 requires that a time limit can be
turned off or adjusted. So the "real-time" clock moves only when the learner presses
**Next event**, and nothing expires. Each event carries timestamps in two time zones
(Central European and US Eastern; Japan joins when Asia-Pacific is added). That shows the coordination problem without
rushing anyone. There are no live model calls, as the course rules require.

**Draft event list (professionals track).** Each event is genuine or breaks a rule. For
each one the learner names the team that acts, the rule it touches, and how soon.

| # | Time (CET) | Event | Genuine? | Team | Rule it touches |
|---|---|---|---|---|---|
| 1 | 06:00 | A public flood warning arrives on every phone in the area | Genuine | Emergency liaison | EU public warning duty (EECC Art. 110); UK and US equivalents in the abstract table |
| 2 | 06:25 | Customers get calls from "the bank's flood team" in an AI voice: move your savings to a "safe account" | Impersonation | Fraud, communications | Real banks never ask you to move money to keep it safe (claim `bank-fraud-call-ftc`); AI voice rules (FCC 24-17 in the US) |
| 3 | 06:50 | Clinic patients get a text: "We are moving your records. Confirm your insurance number at this link" | Impersonation | Privacy, clinical, communications | Health data is a special category (GDPR Art. 9); a breach notice clock starts if real data leaked (GDPR Art. 33 and 34) |
| 4 | 07:30 | The bank's own AI phone line answers callers but never says it is an AI | Genuine bank, broken rule | Compliance | EU AI Act Art. 50 (from 2 Aug 2026; existing claim `ai-disclosure-laws`) |
| 5 | 08:15 | Water reaches the bank's data centre; payments stop | Genuine incident | Security, compliance | DORA major ICT incident reporting (financial entities) |
| 6 | 08:40 | The clinic network's appointment system goes down | Genuine incident | Security, clinical | NIS2 incident notification (health care is a listed sector) |
| 7 | 09:10 (03:10 New York) | US customers of the same bank get spoofed calls about "flood losses" | Impersonation | Fraud, US office | FCC 24-17; FTC impersonation guidance; report to FBI IC3 |
| 8 *(later)* | 10:00 (18:00 Tokyo) | A text in the Tokyo office's region says "Earthquake warning: verify your account to keep access" | Impersonation | Asia-Pacific office, communications | Real alerts never ask for details (GOV.UK wording; Japan and Australia to source) |
| 9 | 11:00 | Communications drafts a public update with an AI tool | To judge (E4.4) | Communications, compliance | Accuracy; AI Act Art. 50 duties for published text; "how to check this is genuine" |

**Educators:** a school network in the same city. Fake "district payroll" and "school
nurse" calls. Pupils' health records. A parent text that rides on the alert. The head,
the office, the safeguarding lead and the IT contact coordinate.

**Students:** a family phone during the storm. The real alert comes first. Then a fake "bank"
call to a parent's phone that a student answers, and a fake "doctor's office" text. Who
to tell: a trusted adult first, then the bank or clinic on their official numbers. Call
the emergency number only for an emergency. As in Lesson 12 and Essentials 3, the
safeguarding route comes first and nothing shames the learner.

## Stages (approved by David 2026-12-10)

### Concrete · "Crisis Clock" (14 min), E4.1, E4.2, E4.3
A new `crisis-clock` exercise. Events appear one at a time with **Next event**. For each
event, the learner marks genuine or rule broken, picks the team (or the person to tell,
for students) and picks how soon. **Show the answer** toggles, hands focus to the answer,
and follows the learner's choice, as `pause-call` does in Essentials 3. Every event has a
text version, and its answer key is a claim.

### Pictorial · "Coordination board" (10 min), E4.3
A grid with the teams as rows and the clock as columns. Each event the learner placed
appears as a marked cell. Deadline bands show when a rule's clock starts and ends. The
grid is drawn twice: as an SVG and as a `table.grid-alt`, so it never scrolls sideways
at 320px. Status carries a shape and a word as well as a colour.

### Abstract · "Rules that hold in an emergency" (8 min), E4.1, E4.4
- A reference table by jurisdiction (EU, US federal, US states, UK, Asia-Pacific), written
  twice (table and `.ref-list`), as the UI rules require.
- **Habits that outlast any one law:**
  - real alerts and real banks never ask for your details or money;
  - hang up and call the official number;
  - check the source before you forward anything.
- A facilitator line to re-check the laws before each use. That matters most for rules
  being amended. It follows the precedent of Essentials 3's FCC waiver line.

### ARCS and transfer (draft)
- **Relevance:** professionals get a cross-team drill they can run at work; educators get
  a school emergency plan check; students get a family phone plan.
- **Transfer ("Use it this week"):** find your organisation's (or family's) official
  numbers and alert settings, and agree who calls whom.

## Sources

**Rule from `CLAUDE.md`:** three years for anything about scams, security or platform
features; laws as originals, paired with a recent source showing they still hold.

### Opened and read for this design (2026-12-10)
- GOV.UK. *Emergency Alerts* (https://www.gov.uk/alerts), read 2026-12-10: "The
  Emergency Alerts service will never send you emails or ever ask you to provide personal
  details." "The government does not need to know your phone number or location to send
  you an alert." "An alert will include a phone number or a link to the GOV.UK website for
  more information." Alerts are based on current location.
- GOV.UK. *How alerts work* (https://www.gov.uk/alerts/how-alerts-work), read 2026-12-10:
  "Data about you, your device or location will not be collected or shared."

### Already checked and in the course (reuse; re-check at build)
- EU AI Act, Regulation (EU) 2024/1689, Art. 50 (in `sources.js`; claim `ai-disclosure-laws`).
- FCC 24-17, AI voices under the TCPA (in `sources.js`).
- FBI IC3 I-051525-PSA and I-091726-PSA, impersonation (in `sources.js`).
- FTC bank-impersonation guidance (claim `bank-fraud-call-ftc`).
- California AB 1609 (claim `california-human-agent-law`).

### To open before the build (not yet read in this session)
EUR-Lex refused automated reading from the build session (a bot check). These must be
opened in a browser, by David or a session that can, before any claim is written.
- **GDPR**, Regulation (EU) 2016/679: Art. 9 (health data), Art. 33 (breach notice to the
  authority), Art. 34 (telling the people affected).
- **NIS2**, Directive (EU) 2022/2555: Art. 23 (incident reporting stages and deadlines),
  Annex I (health and banking sectors).
- **DORA**, Regulation (EU) 2022/2554: Art. 19 (major ICT incident reporting), and
  Commission Delegated Regulation (EU) 2025/301 (time limits).
- **European Electronic Communications Code**, Directive (EU) 2018/1972, Art. 110 (public
  warning systems).
- **AI Act status:** check whether any amendment since 2024 changes when or how Art. 50
  applies, before quoting its date again.
- **US:** HHS on HIPAA and phone contact; FEMA IPAWS and FCC Wireless Emergency Alerts. The
  FCC and HHS sites refused scripted requests here, as they did for Essentials 3.
- **US states:** any new state AI-disclosure or impersonation laws since Essentials 3.
- **Asia-Pacific:** Japan's earthquake early warnings (Japan Meteorological Agency) and
  Australia's Scamwatch guidance on impersonation during disasters. Scamwatch refused
  scripted requests here.

No deadline or date in the event table above goes into the lesson until its source has
been opened. Those figures come from the model and may be wrong.

## Claims the build would need (model proposals; checked at build time)
Reuse `ai-disclosure-laws`, `bank-fraud-call-ftc` and `california-human-agent-law`.
New, as model proposals:
- `real-alerts-never-ask`
- `gdpr-health-special`
- `gdpr-breach-clock`
- `nis2-reporting`
- `dora-reporting`
- `public-warning-duty`
- `wea-us`
- `jp-eew`

There is also one answer-key claim per track for the Crisis Clock (three in all).

## Decisions (David, 2026-12-10)
1. Objectives approved; E4.2 and E4.4 split into two sentences each, wording confirmed.
2. **Setting:** a fictional Danube city. No real agency, bank or clinic is shown making a
   call.
3. **Asia-Pacific later:** the first build covers the EU, US (federal and states) and UK.
   Event 8 (Tokyo) was added on 2026-12-16 at David's request, with its claim still proposed.
4. **Colour:** storm slate, a deep blue-grey kept clear of Essentials 1's cobalt slate
   and Lessons 6–8's steely blue. Both themes' values are chosen and contrast-tested at
   registration (`--l16`, `--f16`).
5. **"Crisis Clock" is capitalised** at David's request, an exception to the
   sentence-case rule for stage names (like the APA-case lesson titles).
   "Coordination board" stays in sentence case unless David says otherwise.
6. **Model:** Opus for the build (two new tools). One lesson per session.

## Earlier open questions (now decided)
1. Approve, reword or replace the four objectives.
2. A fictional Danube city (recommended: no real agency or brand is shown making a call)
   or a named real city.
3. Keep event 8 (Asia-Pacific) in the first build, or add Asia-Pacific after the EU and
   US are attested.
4. Model: Opus for the build, since it adds two tools (`crisis-clock` and the coordination
   board). One lesson per session.

## Built (2026-12-15)

Built on Opus to the approved stage design. `ready: true`.

**Claims: proposed, not attested.** The ten new claims (`real-alerts-never-ask`,
`public-warning-duty`, `gdpr-health-special`, `gdpr-breach-clock`, `nis2-reporting`,
`dora-reporting`, `ai-public-text-disclosure`, and the answer keys `e4-key-educators`,
`e4-key-professionals`, `e4-key-students`) are model proposals and show as Proposed.
David asked (2026-12-15) that the lesson ship with them open for review, and that
others can help check them. To review one, use the "Review a claim or source" issue
form, linked from the Sources page. Only David attests, at the desk.

**How the sources were read.** The EU texts in the Official Journal PDFs from the EU
Publications Office: GDPR Arts 9, 33 and 34; EECC Art 110; NIS2 Arts 2, 4 and 23 and
Annex I; DORA Arts 1, 19 and 64 and Delegated Regulation (EU) 2025/301 Art 5; AI Act
Arts 50 and 113; and the AI Omnibus, Regulation (EU) 2026/1744, which leaves Art 50(4)
unchanged. The Commission's AI Act page (updated 27 November 2026). The UK alert pages
on GOV.UK. Each claim's rationale quotes the lines it rests on.

**US rows (added 2026-12-16).** Two rows, two proposed claims, two sources. `wea-us`: the four
Wireless Emergency Alert classes, that an alert may hold a link or phone number, and that
phone companies may let customers switch off three classes but not the Presidential Alert
(47 CFR 10.2, 10.280, 10.400 and 10.441). `hipaa-breach-clock`: HIPAA's 60-day limit to tell
people about a breach, the same limit for a business partner reporting to the organisation,
the notice to the US health department for 500 or more people, and media notice above 500
in a State (45 CFR 164.404, 164.406, 164.408, 164.410 and 164.412). Both were read on the
eCFR, the Government Publishing Office's electronic Code of Federal Regulations, current as
of 2026-12-01; the FCC, FEMA, HHS and ready.gov pages still refused scripted reading, so the
eCFR is the only US source opened. The existing "The US" row is now "The US: banks".
No US line that real alerts never ask for details is made: the rules let an alert carry a
link, and no readable official source says otherwise. Not opened: who counts as a covered
entity (45 CFR 160.103), US state breach laws, and new US state AI-disclosure laws since
Essentials 3. The ledger and the Sources page now list Essentials 1 to 4 first, as the hub does.

**Asia-Pacific rows (added 2026-12-16).** Three rows, three proposed claims, eight sources.
`jma-eew-seconds`: an Earthquake Early Warning comes a few seconds, at most a few tens of
seconds, before strong shaking and can come too late near the centre; protect yourself first.
`jma-fake-eew`: JMA says emails and posts disguised as warnings have nothing to do with it,
and it never visits homes or collects personal details in surveys. Both were read in Japanese
on JMA's own pages (the model's translations need checking); the fake-warning press releases
date from 2008 and 2014 but JMA's current page (updated 2026-12-15) still lists them.
`au-scams-framework`: the Scams Prevention Framework Act 2025 and the Regulated Sectors
Designation 2026 (banks, telecoms, and social media, search and messaging services), read on
the Federal Register of Legislation; most duties apply from 31 March 2027.

**Tokyo-office event (added 2026-12-16, at David's request).** Professionals track only, event 8
of 9, between the New York event and the AI-drafted update: staff at the Tokyo office get a
message with a link, styled as an earthquake early warning, that asks them to verify an
account. Answer: fake, Tokyo office, now. It rests on `jma-fake-eew` (JMA says such messages
have nothing to do with it and not to open their links) and `jma-eew-seconds` (the real routes:
TV, radio, local loudspeakers and phones). The design said it would join once those claims were
attested; they are still Proposed, so a reviewer should check them. The clock keeps its two
zones (Riverbend and New York); the Tokyo time (18:00) is in the event's own line, not a third
zone. The educators and students tracks keep eight events.

**Left out.** No Australian alert claim: Scamwatch and the Emergency Alert site refused scripted
reading. No third time zone on the clock.

**Deviations from the design, for David to keep or change:**
1. Crisis Clock is 12 minutes, not 14, so the lesson adds up to 45.
2. Check item p4 shows its draft in the prompt itself (a clinic update that asks for an
   insurance number), so the check needs nothing else on the page.
3. Reporting deadlines appear as a "Clock:" line in each event's answer, not as a
   separate timeline.
4. Students: the neighbour in floodwater is "Something you see", and the answer is to get
   an adult to call the emergency number, or call it yourself if no adult is near. The
   relief-payment scam says €200, since Riverbend is on the Danube.
5. Two event kinds were added for clarity: "Notice in an app" and "Something you see".
