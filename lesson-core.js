/**
 * Renderer for the hub and lesson pages. No side effects on import — pages
 * call boot(document); tests call the render functions directly.
 *
 * In the browser, "attestation-ledger" resolves through the import map in each
 * page to the published package on jsDelivr. In Node it resolves to the
 * installed devDependency. tests/governance.test.js keeps the two in step.
 */
import { resolveStatus, tally, STATUS, SOURCE } from "attestation-ledger";
import { COURSE, TRACKS, TRACK_IDS, EVALUATION, getLesson, lessonLabel, mainLessons, essentials, GROUPS, groupOf } from "./course.js";
import { SOURCES } from "./sources.js";
import { CLAIMS } from "./claims.js";

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/* ---------- status badges: colour, shape AND text, never colour alone ---------- */

const ICON = {
  attested: '<path d="M3 8.5l3.2 3.2L13 5"/>',
  proposed: '<rect x="3.6" y="3.6" width="8.8" height="8.8" rx="1.4" transform="rotate(45 8 8)"/>',
  expired: '<circle cx="8" cy="8" r="5.6"/><path d="M8 4.8V8.4M8 11h.01"/>',
  rejected: '<path d="M4.4 4.4l7.2 7.2M11.6 4.4l-7.2 7.2"/>'
};
export const STATUS_LABEL = {
  attested: "Attested",
  proposed: "Proposed",
  expired: "Lapsed",
  rejected: "Rejected"
};

export function statusBadge(status) {
  return `<span class="badge st-${status}"><svg viewBox="0 0 16 16" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[status]}</svg>${STATUS_LABEL[status]}</span>`;
}

function provenance(record, now) {
  const a = record.attestation;
  const status = resolveStatus(record, now);
  if (status === STATUS.REJECTED) {
    const r = a.rejection;
    return `<dl><dt>Rejected by</dt><dd>${esc(r.by)}${r.role ? ` · ${esc(r.role)}` : ""}</dd><dt>Reason</dt><dd>${esc(r.reason)}</dd><dt>Reviewed</dt><dd>${esc(r.reviewed)}</dd></dl>`;
  }
  if (a.source === SOURCE.MODEL) {
    return `<dl><dt>Proposed by</dt><dd>${esc(a.model)} (a model)</dd><dt>Reasoning</dt><dd>${markJapanese(esc(a.rationale))}</dd><dt>Signed by</dt><dd>Nobody yet. Treat as unverified.</dd></dl>`;
  }
  // Whole calendar days from today to the lapse date, so the count never drops a day after midday UTC
  // (the ledger's daysRemaining counts to the current time of day).
  const ttl = a.ttlDays ?? 730;
  const lapseDay = Date.parse(a.verified) + ttl * 86400000;
  const left = Math.round((lapseDay - Date.parse(now.toISOString().slice(0, 10))) / 86400000);
  const lapse = left < 0 ? `lapsed ${Math.abs(left)} day${left === -1 ? "" : "s"} ago — re-check before relying on it` : `${left} day${left === 1 ? "" : "s"} until it lapses`;
  return `<dl><dt>Attested by</dt><dd>${esc(a.by)}${a.role ? ` · ${esc(a.role)}` : ""}</dd><dt>Basis</dt><dd>${esc(a.basis)}</dd><dt>Verified</dt><dd>${esc(a.verified)} · ${lapse}</dd></dl>`;
}

/** A model ID as a reader would say it: "claude-opus-5-5" → "Claude Opus 5.5" (UX audit 2026-10, finding 22). */
export function modelName(id = "") {
  const m = /^claude-([a-z]+)-(\d+(?:-\d+)*)$/.exec(id);
  return m ? `Claude ${m[1][0].toUpperCase()}${m[1].slice(1)} ${m[2].replace(/-/g, ".")}` : id;
}

export function claimCard(id, now = new Date(), { anchor = false, also = [] } = {}) {
  const record = CLAIMS[id];
  const status = resolveStatus(record, now);
  const alsoIn = also.length ? `<span class="claim-also">Also used in ${labelList(also)}</span>` : "";
  return `<div class="claim"${anchor ? ` id="claim-${esc(id)}"` : ""} data-claim="${esc(id)}" data-status="${status}">
    <div class="claim-head">${statusBadge(status)}<span class="claim-id">${esc(id)}</span> ${alsoIn}</div>
    <p>${esc(record.text)}</p>
    <details><summary>Who says so<span class="sr"> about: ${esc(record.text.split(" ").slice(0, 8).join(" "))}…</span></summary>${provenance(record, now)}</details>
  </div>`;
}

/* ---------- pictorial: tone against truth ---------- */

const KEY_LABEL = { correct: "Correct", wrong: "Wrong", "no-source": "No source", nothing: "Nothing to check" };
const KEY_ORDER = ["correct", "wrong", "no-source", "nothing"];
const TONE_ORDER = ["confident", "hedged"];
const TONE_LABEL = { confident: "Sounds confident", hedged: "Sounds unsure" };

const placeSentences = (sentences) =>
  sentences.map((s, i) => ({ n: i + 1, row: TONE_ORDER.indexOf(s.tone), col: KEY_ORDER.indexOf(s.key), s }));

function confidenceLabel(placed, revealed) {
  let label = "Grid with two rows, sounds confident and sounds unsure, and four columns: correct, wrong, no source, nothing to check.";
  if (revealed) {
    label += " " + placed.map((p) => `Sentence ${p.n} is in ${TONE_LABEL[p.s.tone].toLowerCase()}, ${KEY_LABEL[p.s.key].toLowerCase()}.`).join(" ");
    const rows = new Set(placed.map((p) => p.row));
    if (rows.size === 1) label += ` Every sentence is in the ${TONE_LABEL[placed[0].s.tone].toLowerCase()} row: tone did not sort them.`;
  } else {
    label += " Empty until revealed.";
  }
  return label;
}

/**
 * The same grid as a table, for figures too narrow to draw it. Only one of the two is ever shown.
 * `group` heads the columns once, so each column can keep a short label that fits a phone.
 */
function gridTable(caption, corner, cols, rows, empty = "", group = null) {
  const cell = (marks) => `<td>${marks.length ? marks.map((m) => `<span class="tmark"><span class="sr">${m.word} </span>${m.n}</span>`).join("") : empty}</td>`;
  const colHeads = cols.map((c) => `<th scope="col">${c}</th>`).join("");
  const head = group
    ? `<tr><th scope="col" rowspan="2">${corner}</th><th scope="colgroup" colspan="${cols.length}">${esc(group)}</th></tr><tr>${colHeads}</tr>`
    : `<tr><th scope="col">${corner}</th>${colHeads}</tr>`;
  return `<table class="grid-alt"><caption class="sr">${esc(caption)}</caption><thead>${head}</thead><tbody>${rows.map((r) => `<tr><th scope="row">${esc(r.label)}</th>${r.cells.map(cell).join("")}</tr>`).join("")}</tbody></table>`;
}

export function confidenceGrid(sentences, { revealed = false } = {}) {
  const x0 = 150, y0 = 44, cw = 122, rh = 96, w = x0 + cw * 4 + 8, h = y0 + rh * 2 + 8;
  const placed = placeSentences(sentences);
  const label = confidenceLabel(placed, revealed);

  const cells = [];
  KEY_ORDER.forEach((k, c) => cells.push(`<text x="${x0 + c * cw + cw / 2}" y="28" class="g-col">${KEY_LABEL[k]}</text>`));
  TONE_ORDER.forEach((t, r) => {
    cells.push(`<text x="${x0 - 12}" y="${y0 + r * rh + rh / 2 + 5}" class="g-row">${TONE_LABEL[t]}</text>`);
    KEY_ORDER.forEach((_, c) => cells.push(`<rect x="${x0 + c * cw}" y="${y0 + r * rh}" width="${cw}" height="${rh}" class="g-cell"/>`));
  });
  const marks = revealed
    ? placed
        .map((p) => {
          const peers = placed.filter((q) => q.row === p.row && q.col === p.col);
          const k = peers.indexOf(p);
          const cx = x0 + p.col * cw + cw / 2 + (k - (peers.length - 1) / 2) * 34;
          const cy = y0 + p.row * rh + rh / 2;
          return `<g class="g-mark"><circle cx="${cx}" cy="${cy}" r="15"/><text x="${cx}" y="${cy + 5}">${p.n}</text></g>`;
        })
        .join("")
    : "";
  return `<svg class="grid" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${cells.join("")}${marks}</svg>`;
}

/** Drawing plus table: CSS shows whichever fits the figure's width. */
export function confidenceView(sentences, { revealed = false } = {}) {
  const placed = placeSentences(sentences);
  // Turned on its side (answers down, tone across) so it needs three columns, not five, on a phone.
  const rows = KEY_ORDER.map((k, c) => ({
    label: KEY_LABEL[k],
    cells: TONE_ORDER.map((_, r) => (revealed ? placed.filter((p) => p.row === r && p.col === c).map((p) => ({ word: "Sentence", n: p.n })) : []))
  }));
  return confidenceGrid(sentences, { revealed }) + gridTable(confidenceLabel(placed, revealed), "Answer", TONE_ORDER.map((t) => TONE_LABEL[t]), rows);
}

/* ---------- pictorial: one passage, three uses, three levels of checking ---------- */

export const LEVELS = [
  { id: "glance", label: "Glance", what: "Read it. Does it fit what you already know? No lookup." },
  { id: "spot", label: "Spot-check", what: "Check the numbers, dates, names, quotes and citations. One source for each." },
  { id: "full", label: "Full check", what: "Check every claim against the original. A second person reads it too." }
];

const levelCol = (u) => LEVELS.findIndex((l) => l.id === u.check);

function scaleLabel(uses, revealed) {
  let label = `Grid with three rows, the uses of this passage, and three columns: ${LEVELS.map((l) => l.label.toLowerCase()).join(", ")}.`;
  if (revealed) {
    label += " " + uses.map((u) => `${u.label} gets a ${LEVELS[levelCol(u)].label.toLowerCase()}.`).join(" ");
    label += " The passage is the same in every row: the use decides the check.";
  } else {
    label += " Empty until revealed.";
  }
  return label;
}

export function checkScaleView(uses, { revealed = false } = {}) {
  const rows = uses.map((u, r) => ({
    label: u.label,
    cells: LEVELS.map((_, c) => (revealed && levelCol(u) === c ? [{ word: "Use", n: r + 1 }] : []))
  }));
  return checkScale(uses, { revealed }) + gridTable(scaleLabel(uses, revealed), "Use", LEVELS.map((l) => l.label), rows);
}

export function checkScale(uses, { revealed = false } = {}) {
  const x0 = 240, y0 = 44, cw = 136, rh = 64, w = x0 + cw * LEVELS.length + 8, h = y0 + rh * uses.length + 8;
  const col = levelCol;
  const label = scaleLabel(uses, revealed);

  const cells = [];
  LEVELS.forEach((l, c) => cells.push(`<text x="${x0 + c * cw + cw / 2}" y="28" class="g-col">${l.label}</text>`));
  uses.forEach((u, r) => {
    cells.push(`<text x="${x0 - 12}" y="${y0 + r * rh + rh / 2 + 5}" class="g-row">${esc(u.label)}</text>`);
    LEVELS.forEach((_, c) => cells.push(`<rect x="${x0 + c * cw}" y="${y0 + r * rh}" width="${cw}" height="${rh}" class="g-cell"/>`));
  });
  const marks = revealed
    ? uses
        .map((u, r) => {
          const cx = x0 + col(u) * cw + cw / 2, cy = y0 + r * rh + rh / 2;
          return `<g class="g-mark"><circle cx="${cx}" cy="${cy}" r="15"/><text x="${cx}" y="${cy + 5}">${r + 1}</text></g>`;
        })
        .join("")
    : "";
  return `<svg class="grid" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${cells.join("")}${marks}</svg>`;
}

function scaleFigure(uses) {
  return `<h3 class="subhead">Three levels of checking</h3>
      <dl class="levels">${LEVELS.map((l) => `<div><dt>${l.label}</dt><dd>${l.what}</dd></div>`).join("")}</dl>
      <h3 class="subhead">Three uses of this passage</h3>
      <ol class="uses">${uses.map((u) => `<li><b>${esc(u.label)}.</b> ${esc(u.why)}</li>`).join("")}</ol>
      <div class="figure" id="grid">${checkScaleView(uses)}</div>
      ${revealButton("scale")}`;
}

/* ---------- prompt pairs: which part of a request caused which line ---------- */

export const PARTS = [
  { id: "task", label: "Task", ask: "What kind of writing is wanted?" },
  { id: "context", label: "Context", ask: "Who is it for, and what's the situation?" },
  { id: "constraints", label: "Constraints", ask: "What limits apply, such as length, tone or must-haves?" },
  { id: "format", label: "Format", ask: "What shape should it come back in?" }
];
export const GAP_LABEL = { stated: "Stated", vague: "Vague", missing: "Missing" };
export const INVENTED = "Invented — the request didn't say.";
const partLabel = (id) => PARTS.find((p) => p.id === id).label;
const IDLE = "No part selected. Press one to see which lines it changed.";

function outputLines(lines, active = null) {
  return lines
    .map((l) => {
      const on = active && l.causedBy?.includes(active);
      const tag = on ? ` <span class="cmp-tag"><span aria-hidden="true">←</span> ${partLabel(active)}<span class="sr"> caused this line</span></span>` : "";
      const inv = l.invented ? ` <span class="cmp-inv">${INVENTED}</span><span class="cmp-note">${esc(l.invented)}</span>` : "";
      return `<li${on ? ` class="on part-${active}"` : ""}>${esc(l.text)}${tag}${inv}</li>`;
    })
    .join("");
}

/** What the live region says for a pressed part, or for none. */
export function compareStatus(pair, active) {
  if (!active) return IDLE;
  const n = pair.structured.output.filter((l) => l.causedBy?.includes(active)).length;
  return `${pair.structured.effects[active]} ${n} line${n === 1 ? "" : "s"} marked.`;
}

export function structuredOutput(pair, active = null) {
  return `<ul class="cmp-out" id="cmp-structured">${outputLines(pair.structured.output, active)}</ul>`;
}

export function promptCompare(pair) {
  return `<div class="cmp-controls" role="group" aria-label="Parts of the request">${PARTS.map(
    (p) => `<button type="button" class="btn cmp-btn" data-part="${p.id}" aria-pressed="false" aria-controls="cmp-structured">Show what ${p.label} changed</button>`
  ).join("")}</div>
    <p class="cmp-status" id="cmp-status" aria-live="polite">${IDLE}</p>
    <div class="cmp">
      <div class="cmp-col"><h3 class="subhead">The vague request</h3><p class="req">“${esc(pair.vague.prompt)}”</p>
        <p class="cmp-label">What came back</p><ul class="cmp-out">${outputLines(pair.vague.output)}</ul></div>
      <div class="cmp-col"><h3 class="subhead">The request in four parts</h3><dl class="cmp-parts">${PARTS.map(
        (p) => `<div class="cmp-part part-${p.id}"><dt>${p.label}</dt><dd>${esc(pair.structured.parts[p.id])}</dd></div>`
      ).join("")}</dl>
        <p class="cmp-label">What came back</p>${structuredOutput(pair)}</div>
    </div>`;
}

/* ---------- sign-offs (Lesson 4): what the ledger checks, and what only a person can ---------- */

export const SIGNOFF_LABEL = {
  sound: "Sound",
  "not-a-person": "Not a person",
  "no-basis": "No basis",
  "wrong-signer": "Wrong signer",
  lapsed: "Lapsed"
};
const DAY_MS = 86400000;
const TTL_DAYS = 730;
const isoDay = (d) => d.toISOString().slice(0, 10);
/**
 * The learner's own calendar date, as midnight UTC, so every date the pages show or compare is
 * the day on the learner's clock. Without it, "today" was the UTC date: tomorrow in the Americas
 * each evening, and yesterday in Asia-Pacific each morning, where today's date then read as "in the
 * future" (UX audit 2026-10, finding 8). Apply once, where a page is drawn.
 */
export const calendarDay = (d = new Date()) => new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
const daysFrom = (d, days) => new Date(d.getTime() + days * DAY_MS);
const validDate = (s) => Boolean(s) && !Number.isNaN(new Date(s).getTime());

/**
 * A lesson's fictional sign-off as a ledger record. Dated relative to `now`,
 * so a sound sign-off never drifts into a lapsed one as real time passes.
 */
export function signoffRecord(item, now = new Date()) {
  return {
    attestation: { source: SOURCE.PRACTITIONER, by: item.by, role: item.role, basis: item.basis, verified: isoDay(daysFrom(now, -item.daysAgo)) }
  };
}

/** What the builder's fields add up to, as a record the real engine can judge. */
export function draftRecord({ who, by = "", role = "", basis = "", date = "" }) {
  if (who === "model") return { attestation: { source: SOURCE.MODEL, model: by.trim() || "an AI tool", rationale: basis, by: null, verified: null } };
  return { attestation: { source: SOURCE.PRACTITIONER, by: by.trim() || null, role: role.trim() || null, basis: basis.trim(), verified: date || null } };
}

/** The builder's verdict: the engine's status, and a sentence saying why. */
export function signoffStatus(fields, now = new Date()) {
  const status = resolveStatus(draftRecord(fields), now);
  let text;
  if (fields.who === "model") text = "Proposed. An AI tool can propose a value, but it can't sign for it.";
  else if (!fields.by.trim()) text = "Proposed. There's no name, so nobody has signed it.";
  else if (!validDate(fields.date)) text = "Proposed. There's no date, so nobody can tell when it was checked.";
  else if (status === STATUS.EXPIRED) {
    const age = Math.round((now - new Date(fields.date)) / DAY_MS);
    text = `Lapsed. It was checked ${age} days ago. Sign-offs here last two years, so it needs checking again.`;
  } else if (fields.date > isoDay(now)) text = "Attested, but the date is in the future. Nobody can have checked it then.";
  else {
    // Count whole calendar days to the date we show, so the two numbers always agree.
    // (The engine counts to the current time of day, which drops a day after midday UTC.)
    const lapse = isoDay(daysFrom(new Date(fields.date), TTL_DAYS));
    const left = Math.round((Date.parse(lapse) - Date.parse(isoDay(now))) / DAY_MS);
    text = `Attested. It lapses on ${lapse}, in ${left} day${left === 1 ? "" : "s"}.`;
  }
  if (status === STATUS.ATTESTED && !fields.basis.trim()) text += " The ledger accepted a sign-off with no basis. Would you?";
  return { status, text };
}

/** Checked, today and lapses on one line: drawn, and again as a table for narrow screens. */
export function signoffTimeline(date, now = new Date()) {
  if (!validDate(date)) return `<p class="so-empty">No date checked, so there is no timeline to draw.</p>`;
  const checked = new Date(date), lapse = daysFrom(checked, TTL_DAYS);
  const x0 = 80, x1 = 540, w = 640, h = 124, y = 64;
  const age = (now - checked) / DAY_MS;
  const tx = Math.max(24, Math.min(616, x0 + (age / TTL_DAYS) * (x1 - x0)));
  const gap = Math.round(Math.abs((now - lapse) / DAY_MS));
  const where =
    age < 0 ? "before the date it was checked" : now > lapse ? `${gap} days after it lapsed` : `${gap} days before it lapses`;
  const label = `Timeline. Checked on ${isoDay(checked)}. Lapses on ${isoDay(lapse)}, two years later. Today, ${isoDay(now)}, is ${where}.`;
  const svg = `<svg class="grid timeline" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
    <line class="tl-axis" x1="24" y1="${y}" x2="616" y2="${y}"/>
    <line class="tl-live" x1="${x0}" y1="${y}" x2="${x1}" y2="${y}"/>
    <line class="tl-today" x1="${tx}" y1="${y - 26}" x2="${tx}" y2="${y + 14}"/>
    <text x="${tx}" y="28" class="g-col">Today</text>
    <g class="g-mark"><circle cx="${x0}" cy="${y}" r="9"/></g>
    <g class="g-mark"><circle cx="${x1}" cy="${y}" r="9"/></g>
    <text x="${x0}" y="${y + 34}" class="g-col">Checked</text><text x="${x0}" y="${y + 54}" class="g-col">${isoDay(checked)}</text>
    <text x="${x1}" y="${y + 34}" class="g-col">Lapses</text><text x="${x1}" y="${y + 54}" class="g-col">${isoDay(lapse)}</text>
  </svg>`;
  const rows = [["Checked", isoDay(checked)], ["Today", isoDay(now)], ["Lapses", isoDay(lapse)]];
  const table = `<table class="grid-alt"><caption class="sr">${esc(label)}</caption><thead><tr><th scope="col">Point</th><th scope="col">Date</th></tr></thead><tbody>${rows
    .map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`)
    .join("")}</tbody></table>`;
  return svg + table;
}

const soField = (id, label, value) =>
  `<label for="${id}">${label}<input id="${id}" type="text" autocomplete="off" value="${esc(value)}"></label>`;

function signoffBuilder(items, now) {
  const start = items.find((i) => i.key === "lapsed");
  const fields = { who: "person", by: start.by, role: start.role, basis: start.basis, date: isoDay(daysFrom(now, -start.daysAgo)) };
  const s = signoffStatus(fields, now);
  return `<p class="cmp-label">The statement being signed</p>
      <p class="req">“${esc(start.statement)}”</p>
      <form class="so-form" id="so-form" novalidate>
        <fieldset class="so-who"><legend>Who is signing?</legend>
          <label><input type="radio" name="so-who" value="person" checked> A person</label>
          <label><input type="radio" name="so-who" value="model"> An AI tool</label>
        </fieldset>
        ${soField("so-by", "Name", fields.by)}
        ${soField("so-role", "Role", fields.role)}
        ${soField("so-basis", "What you checked it against", fields.basis)}
        <label for="so-date">Date checked<input id="so-date" type="date" value="${fields.date}"></label>
      </form>
      <button type="button" class="btn" id="so-reset">Start again</button>
      <div class="so-result"><span id="so-badge">${statusBadge(s.status)}</span><p class="so-status" id="so-status" aria-live="polite">${esc(s.text)}</p></div>
      <div class="figure" id="timeline">${signoffTimeline(fields.date, now)}</div>`;
}

function signoffExercise(set, provenanceNote, now) {
  return `<figure class="passage signoffs">
        <ol>${set.items
          .map((it, i) => {
            const rec = signoffRecord(it, now);
            return `<li><p>${esc(it.statement)}</p>
          <dl class="so-line"><div><dt>Signed</dt><dd>${esc(it.by)}, ${esc(it.role)}</dd></div><div><dt>Basis</dt><dd>${it.basis ? esc(it.basis) : "<i>None given</i>"}</dd></div><div><dt>Checked</dt><dd>${rec.attestation.verified}</dd></div></dl>
          <details class="key"><summary>Reveal<span class="sr"> the answer for sign-off ${i + 1}</span></summary><p class="so-ledger">The ledger shows ${statusBadge(resolveStatus(rec, now))}</p><p><b class="k k-${it.key}">${SIGNOFF_LABEL[it.key]}</b> ${esc(it.note)}</p></details></li>`;
          })
          .join("")}</ol>
        <figcaption>${provenanceNote} This team treats a sign-off as lapsed two years after it was checked. Today is ${isoDay(now)}.</figcaption>
      </figure>`;
}

function wireSignoff(doc, now) {
  const form = doc.querySelector("#so-form");
  const val = (id) => form.querySelector(`#${id}`).value;
  const update = () => {
    const fields = { who: form.querySelector('input[name="so-who"]:checked').value, by: val("so-by"), role: val("so-role"), basis: val("so-basis"), date: val("so-date") };
    const s = signoffStatus(fields, now);
    doc.querySelector("#so-badge").innerHTML = statusBadge(s.status);
    doc.querySelector("#so-status").textContent = s.text;
    doc.querySelector("#timeline").innerHTML = signoffTimeline(fields.date, now);
  };
  // Remember where it started, so "Start again" can put it back without a reload (user control).
  const start = [...form.querySelectorAll("input")].map((el) => [el, el.type === "radio" ? el.checked : el.value]);
  doc.querySelector("#so-reset").addEventListener("click", () => {
    for (const [el, v] of start) el.type === "radio" ? (el.checked = v) : (el.value = v);
    update();
  });
  form.addEventListener("input", update);
  form.addEventListener("change", update);
  form.addEventListener("submit", (e) => e.preventDefault());
}

/* ---------- classify + checklist (Lesson 5): name the mistake, then build the checks that catch it ---------- */

export const KINDS = ["fabrication", "outdated", "bias", "misread"];
export const ERROR_LABEL = { fabrication: "Fabrication", outdated: "Outdated", bias: "Bias", misread: "Misread request", fine: "No error" };
const KIND_PLAIN = { fabrication: "fabrication", outdated: "outdated information", bias: "bias", misread: "a misread request" };
const KIND_ROW = { fabrication: "Fabrication", outdated: "Outdated", bias: "Bias", misread: "Misread" };
// Each kind has its own place to look, which is why each needs its own check.
const ERROR_WHERE = {
  fabrication: "a source you can find",
  outdated: "the date behind the fact",
  bias: "who is left out",
  misread: "the request",
  fine: "nothing, there is nothing to fix"
};
// Why a mistake of each kind got past a checklist.
const MISS_WHY = {
  fabrication: "No check looks up names, numbers or sources.",
  outdated: "No check looks at the date behind a fact.",
  bias: "No check asks who is left out.",
  misread: "No check compares it with the request."
};
/** "Lesson 3", "Lessons 1 and 3", or mixed labels ("Lesson 7 and Essentials 1"). */
const labelList = (ns) => {
  const ls = ns.map((n) => getLesson(n) ?? { n });
  if (ls.every((l) => !l.label)) return ls.length === 1 ? `Lesson ${ls[0].n}` : `Lessons ${joinList(ls.map((l) => String(l.n)))}`;
  return joinList(ls.map(lessonLabel));
};
const joinList = (a) => (a.length < 2 ? a.join("") : a.length === 2 ? a.join(" and ") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`);

function classifyExercise(set, request, provenanceNote) {
  return `<figure class="passage classify">
        <p class="cmp-label">The request</p>
        <p class="req">“${esc(set.request)}”</p>
        <p class="cmp-label">What came back</p>
        <ol>${set.items
          .map(
            (it, i) => `<li><p>${esc(it.text)}</p><details class="key"><summary>Reveal<span class="sr"> the answer for sentence ${i + 1}</span></summary><p><b class="k k-${it.key}">${ERROR_LABEL[it.key]}</b> ${esc(it.note)}</p>${
              it.rule ? `<p class="src">The request said: “${esc(it.rule)}”</p>` : ""
            }<p class="src">Where to look: ${ERROR_WHERE[it.key]}.</p>${it.source ? `<p class="src">Source card: ${esc(it.source)}</p>` : ""}</details></li>`
          )
          .join("")}</ol>
        <figcaption>${provenanceNote}</figcaption>
      </figure>`;
}

/**
 * What a set of ticked checks adds up to. Coverage is by kind of error: a
 * check "covers" a kind if it really finds it. A check that finds none of the
 * four still feels like checking, so the status names it.
 */
export function checklistStatus(ids, checks, limit = 5) {
  const chosen = checks.map((c, i) => ({ ...c, n: i + 1 })).filter((c) => ids.includes(c.id));
  const first = new Map();
  const repeats = [];
  for (const c of chosen) {
    const fresh = c.catches.filter((k) => !first.has(k));
    if (c.catches.length && !fresh.length) repeats.push({ n: c.n, of: first.get(c.catches[0]) });
    for (const k of fresh) first.set(k, c.n);
  }
  const coverBy = Object.fromEntries(KINDS.map((k) => [k, chosen.filter((c) => c.catches.includes(k)).map((c) => c.n)]));
  const covered = KINDS.filter((k) => coverBy[k].length);
  const gaps = KINDS.filter((k) => !coverBy[k].length);
  const weak = chosen.filter((c) => !c.catches.length);
  const over = chosen.length > limit;

  let text;
  if (!chosen.length) text = `No checks yet. Pick up to ${limit}.`;
  else {
    const parts = [];
    if (!covered.length) parts.push("None of these checks catches any of the four kinds.");
    else if (!gaps.length) parts.push("Every kind of error has a check.");
    else parts.push(`This covers ${joinList(covered.map((k) => KIND_PLAIN[k]))}. Nothing catches ${joinList(gaps.map((k) => KIND_PLAIN[k]))}.`);
    for (const c of weak) parts.push(`Check ${c.n} catches none of the four kinds. ${c.note}`.trim());
    for (const r of repeats) parts.push(`Check ${r.n} repeats check ${r.of}.`);
    if (over) parts.push(`That's ${chosen.length} checks. A checklist people use is short.`);
    else if (!gaps.length) parts.push(`You used ${chosen.length} of ${limit}.`);
    text = parts.join(" ");
  }
  return { chosen, covered, gaps, weak, repeats, over, coverBy, text };
}

function checklistLabel(status, count) {
  let label = `Grid with four rows, the kinds of error, and ${count} columns, the checks.`;
  if (!status.chosen.length) return `${label} Empty until you pick checks.`;
  label += " " + KINDS.map((k) => {
    const by = status.coverBy[k];
    const name = k === "misread" ? "A misread request" : KIND_ROW[k] === "Outdated" ? "Outdated information" : KIND_ROW[k];
    return by.length ? `${name} is covered by check${by.length > 1 ? "s" : ""} ${joinList(by.map(String))}.` : `${name} is not covered.`;
  }).join(" ");
  if (!status.gaps.length) label += " Every kind is covered.";
  return label;
}

export function checklistGrid(ids, checks, limit = 5) {
  const status = checklistStatus(ids, checks, limit);
  const x0 = 130, y0 = 44, cw = 46, rh = 52, statW = 148;
  const w = x0 + cw * checks.length + statW, h = y0 + rh * KINDS.length + 8;
  const label = checklistLabel(status, checks.length);
  const cells = [];
  checks.forEach((_, c) => cells.push(`<text x="${x0 + c * cw + cw / 2}" y="28" class="g-col">${c + 1}</text>`));
  KINDS.forEach((k, r) => {
    cells.push(`<text x="${x0 - 12}" y="${y0 + r * rh + rh / 2 + 5}" class="g-row">${KIND_ROW[k]}</text>`);
    checks.forEach((_, c) => cells.push(`<rect x="${x0 + c * cw}" y="${y0 + r * rh}" width="${cw}" height="${rh}" class="g-cell"/>`));
    if (status.chosen.length) {
      const ok = status.coverBy[k].length > 0;
      cells.push(`<text x="${x0 + cw * checks.length + 12}" y="${y0 + r * rh + rh / 2 + 5}" class="g-stat ${ok ? "ok" : "gap"}">${ok ? "✓ Covered" : "✕ Not covered"}</text>`);
    }
  });
  const marks = status.chosen
    .flatMap((c) => KINDS.map((k, r) => (c.catches.includes(k) ? { c, r } : null)).filter(Boolean))
    .map(({ c, r }) => {
      const cx = x0 + (c.n - 1) * cw + cw / 2, cy = y0 + r * rh + rh / 2;
      return `<g class="g-mark"><circle cx="${cx}" cy="${cy}" r="15"/><text x="${cx}" y="${cy + 5}">${c.n}</text></g>`;
    })
    .join("");
  return `<svg class="grid" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${cells.join("")}${marks}</svg>`;
}

/** Drawing plus table, as in the other figures: CSS shows whichever fits the width. */
export function checklistView(ids, checks, limit = 5) {
  const status = checklistStatus(ids, checks, limit);
  const rows = KINDS.map((k) => ({ label: KIND_ROW[k], cells: [status.coverBy[k].map((n) => ({ word: "Check", n }))] }));
  return checklistGrid(ids, checks, limit) + gridTable(checklistLabel(status, checks.length), "Kind of error", ["Covered by"], rows, "Nothing yet");
}

/**
 * Run a checklist over an answer (objective 5.3). A mistake is caught when a
 * ticked check finds its kind; a sentence with no error has nothing to catch.
 */
export function runChecklist(ids, checks, items) {
  const chosen = checks.map((c, i) => ({ ...c, n: i + 1 })).filter((c) => ids.includes(c.id));
  const results = items.map((it, i) => {
    if (it.key === "fine") return { n: i + 1, key: it.key, outcome: "fine", by: [] };
    const by = chosen.filter((c) => c.catches.includes(it.key)).map((c) => c.n);
    return { n: i + 1, key: it.key, outcome: by.length ? "caught" : "missed", by };
  });
  const mistakes = results.filter((r) => r.outcome !== "fine");
  const caught = mistakes.filter((r) => r.outcome === "caught");
  const summary = !chosen.length
    ? ""
    : caught.length === mistakes.length
      ? `On today's answer it catches all ${mistakes.length} mistakes.`
      : `On today's answer it catches ${caught.length} of ${mistakes.length} mistakes.`;
  return { results, caught: caught.length, total: mistakes.length, summary };
}

function runList(run) {
  return `<ol class="ck-run">${run.results
    .map((r) =>
      r.outcome === "fine"
        ? `<li><b class="k k-fine">No error</b> Nothing to catch.</li>`
        : r.outcome === "caught"
          ? `<li><b class="k k-${r.key}">${ERROR_LABEL[r.key]}</b> Caught by check${r.by.length > 1 ? "s" : ""} ${joinList(r.by.map(String))}.</li>`
          : `<li><b class="k k-${r.key}">${ERROR_LABEL[r.key]}</b> <span class="ck-miss">Slips through.</span> ${MISS_WHY[r.key]}</li>`
    )
    .join("")}</ol>`;
}

function checklistBuilder(stage, items) {
  return `<form class="ck-form" id="ck-form" novalidate>
        <label for="ck-task">What do you use AI for every week?<input id="ck-task" type="text" autocomplete="off" value=""></label>
        <fieldset class="ck-list"><legend>Pick up to ${stage.limit} checks</legend>
          ${stage.checks.map((c, i) => `<label><input type="checkbox" value="${esc(c.id)}"><span><b>${i + 1}.</b> ${esc(c.text)}</span></label>`).join("")}
        </fieldset>
      </form>
      <button type="button" class="btn" id="ck-reset">Start again</button>
      <p class="so-status" id="ck-status" aria-live="polite">${esc(checklistStatus([], stage.checks, stage.limit).text)}</p>
      <div class="figure" id="ck-figure">${checklistView([], stage.checks, stage.limit)}</div>
      <div class="ck-mine"><h3 class="subhead">Your checklist</h3><div id="ck-mine"><p class="so-empty">Nothing ticked yet.</p></div></div>
      <div class="ck-mine"><h3 class="subhead">Run it on today's answer</h3><p class="sense">Each line is a sentence from the concrete stage, in the same order.</p><div id="ck-run"><p class="so-empty">Tick a check to run it.</p></div></div>`;
}

function wireChecklist(doc, stage, items) {
  const form = doc.querySelector("#ck-form");
  doc.querySelector("#ck-reset").addEventListener("click", () => {
    for (const b of form.querySelectorAll('input[type="checkbox"]')) b.checked = false;
    form.querySelector("#ck-task").value = "";
    form.dispatchEvent(new doc.defaultView.Event("change"));
  });
  const update = () => {
    const ids = [...form.querySelectorAll('input[type="checkbox"]:checked')].map((i) => i.value);
    const status = checklistStatus(ids, stage.checks, stage.limit);
    const task = form.querySelector("#ck-task").value.trim();
    const run = runChecklist(ids, stage.checks, items);
    doc.querySelector("#ck-status").textContent = run.summary ? `${status.text} ${run.summary}` : status.text;
    doc.querySelector("#ck-run").innerHTML = ids.length ? runList(run) : `<p class="so-empty">Tick a check to run it.</p>`;
    doc.querySelector("#ck-figure").innerHTML = checklistView(ids, stage.checks, stage.limit);
    doc.querySelector("#ck-mine").innerHTML = status.chosen.length
      ? `${task ? `<p>For: ${esc(task)}</p>` : ""}<ol>${status.chosen.map((c) => `<li>${esc(c.text)}</li>`).join("")}</ol>`
      : `<p class="so-empty">Nothing ticked yet.</p>`;
  };
  form.addEventListener("input", update);
  form.addEventListener("change", update);
  form.addEventListener("submit", (e) => e.preventDefault());
}

/* ---------- screens (Lesson 6): use an AI-built screen, name what it breaks, decide what to fix first ---------- */

export const PRINCIPLE_LABEL = {
  "user-centricity": "User-centricity",
  consistency: "Consistency",
  hierarchy: "Hierarchy",
  context: "Context",
  "user-control": "User control",
  accessibility: "Accessibility",
  usability: "Usability",
  fine: "Works well"
};
export const GOAL_LABEL = { learnability: "learnability", efficiency: "efficiency", memorability: "memorability", errors: "errors", satisfaction: "satisfaction" };
export const HARM = ["high", "medium", "low"];
export const REACH = ["few", "some", "all"];
const HARM_LABEL = { high: "High harm", medium: "Medium harm", low: "Low harm" };
const REACH_LABEL = { few: "Hits few", some: "Hits some", all: "Hits all" };

/**
 * The mock screen sits in a sandboxed frame: scripts may run so it can be used,
 * but it has no access to this page, and its content is inline with no URLs.
 * It is meant to be flawed, so it stays out of the page's own audit; the text
 * version beside it carries the same parts in words.
 */
function principleReveal(p) {
  const goal = p.goal ? ` <span class="goal">Goal that suffers: ${GOAL_LABEL[p.goal]}${p.also ? `, and ${GOAL_LABEL[p.also]}` : ""}.</span>` : "";
  return `<b class="k k-${p.principle}">${PRINCIPLE_LABEL[p.principle]}</b>${goal} ${esc(p.note)}`;
}

/** Lesson 7's key: a WCAG failure, an addictive pattern, or the part that works. */
export const AUDIT_LABEL = { wcag: "Accessibility", pattern: "Addictive pattern", fine: "Works well" };
function auditReveal(p) {
  if (p.kind === "wcag") {
    return `<b class="k k-wcag">${AUDIT_LABEL.wcag}</b> <span class="goal">${esc(p.group)} (WCAG: ${esc(p.principle)}) · ${esc(p.criterion)} ${esc(p.name)} · Level ${esc(p.level)}.</span> ${esc(p.note)}`;
  }
  if (p.kind === "pattern") {
    return `<b class="k k-pattern">${AUDIT_LABEL.pattern}</b> <span class="goal">${esc(p.pattern)}. Calmer fix: ${esc(p.fix)}</span> ${esc(p.note)}`;
  }
  return `<b class="k k-fine">${AUDIT_LABEL.fine}</b> ${esc(p.note)}`;
}

function screenExercise(screen, provenanceNote, reveal = principleReveal, ask = "") {
  return `<figure class="passage screen">
        <iframe class="mock" title="${esc(screen.title)}: a made-up screen, as if built by AI" sandbox="allow-scripts" height="${Number(screen.height)}" srcdoc="${esc(screen.html)}"></iframe>
        <details class="key textver"><summary>Text version of this screen</summary><ol>${screen.parts.map((p) => `<li>${esc(p.desc)}</li>`).join("")}</ol></details>
        <figcaption>${provenanceNote}</figcaption>
      </figure>
      ${ask}
      <ol class="gaps">${screen.parts
        .map((p, i) => `<li><p>${esc(p.label)}</p><details class="key"><summary>Reveal<span class="sr"> the answer for part ${i + 1}</span></summary><p>${reveal(p)}</p></details></li>`)
        .join("")}</ol>`;
}

/** The problems in the order to fix them: worst harm first, then widest reach. */
export function fixOrder(parts) {
  return parts
    .map((p, i) => ({ ...p, n: i + 1 }))
    .filter((p) => p.principle !== "fine")
    .sort((a, b) => HARM.indexOf(a.harm) - HARM.indexOf(b.harm) || REACH.indexOf(b.reach) - REACH.indexOf(a.reach) || a.n - b.n);
}

function fixLabel(parts, revealed) {
  let label = "Grid with three rows, how bad the problem is: high, medium and low harm, and three columns, how many users it hits: few, some and all.";
  if (!revealed) return `${label} Empty until revealed.`;
  const placed = parts.map((p, i) => ({ ...p, n: i + 1 })).filter((p) => p.principle !== "fine");
  label += " " + placed.map((p) => `Problem ${p.n} is ${p.harm} harm and hits ${p.reach} users.`).join(" ");
  label += ` Fix in this order: ${fixOrder(parts).map((p) => p.n).join(", ")}. Fix first means the top right: high harm that hits everyone.`;
  return label;
}

export function fixFirstGrid(parts, { revealed = false } = {}) {
  const x0 = 150, y0 = 44, cw = 150, rh = 80, w = x0 + cw * REACH.length + 8, h = y0 + rh * HARM.length + 8;
  const cells = [];
  REACH.forEach((r, c) => cells.push(`<text x="${x0 + c * cw + cw / 2}" y="28" class="g-col">${REACH_LABEL[r]}</text>`));
  HARM.forEach((hm, r) => {
    cells.push(`<text x="${x0 - 12}" y="${y0 + r * rh + rh / 2 + 5}" class="g-row">${HARM_LABEL[hm]}</text>`);
    REACH.forEach((_, c) => cells.push(`<rect x="${x0 + c * cw}" y="${y0 + r * rh}" width="${cw}" height="${rh}" class="g-cell"/>`));
  });
  const placed = parts.map((p, i) => ({ ...p, n: i + 1 })).filter((p) => p.principle !== "fine");
  const marks = revealed
    ? placed
        .map((p) => {
          const row = HARM.indexOf(p.harm), col = REACH.indexOf(p.reach);
          const peers = placed.filter((q) => q.harm === p.harm && q.reach === p.reach);
          const k = peers.indexOf(p);
          const cx = x0 + col * cw + cw / 2 + (k - (peers.length - 1) / 2) * 36, cy = y0 + row * rh + rh / 2;
          return `<g class="g-mark"><circle cx="${cx}" cy="${cy}" r="15"/><text x="${cx}" y="${cy + 5}">${p.n}</text></g>`;
        })
        .join("")
    : "";
  return `<svg class="grid" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(fixLabel(parts, revealed))}">${cells.join("")}${marks}</svg>`;
}

/** Drawing plus table, as in the other figures, and the fix order in words once revealed. */
export function fixFirstView(parts, { revealed = false } = {}) {
  const placed = parts.map((p, i) => ({ ...p, n: i + 1 })).filter((p) => p.principle !== "fine");
  const rows = HARM.map((hm) => ({
    label: HARM_LABEL[hm],
    cells: REACH.map((r) => (revealed ? placed.filter((p) => p.harm === hm && p.reach === r).map((p) => ({ word: "Problem", n: p.n })) : []))
  }));
  const order = revealed ? `<p class="fix-order">Fix in this order: ${fixOrder(parts).map((p) => `problem ${p.n}`).join(", ")}.</p>` : "";
  return fixFirstGrid(parts, { revealed }) + gridTable(fixLabel(parts, revealed), "Harm", REACH.map((r) => REACH_LABEL[r]), rows) + order;
}

/** Reference tables for an abstract stage, such as goals and principles.
 *  A table of three or more columns is written twice, like the figures: as a table, and as a
 *  stacked list that a container query shows when the table would not fit (reflow at 320px, WCAG 1.4.10). */
function refTables(tables = []) {
  return tables
    .map((t) => {
      const table = `<table class="ref"><thead><tr>${t.head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${t.rows
        .map((r) => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`)
        .join("")}</tbody></table>`;
      const list = t.head.length < 3
        ? ""
        : `<dl class="ref-list">${t.rows
            .map((r) => `<div><dt>${esc(r[0])}</dt>${r.slice(1).map((c, i) => `<dd><span class="ref-k">${esc(t.head[i + 1])}:</span> ${esc(c)}</dd>`).join("")}</div>`)
            .join("")}</dl>`;
      // Only a table with a stacked twin goes in .ref-wrap: its container query hides the table,
      // so a two-column table wrapped there would vanish on a phone with nothing in its place.
      return `<h3 class="subhead">${esc(t.title)}</h3>${list ? `<div class="ref-wrap">${table}${list}</div>` : table}`;
    })
    .join("");
}

/* ---------- judge (Lesson 8): keep, change or stop; and who stays in control ---------- */

export const VERDICT_LABEL = { keep: "Keep", change: "Change", stop: "Stop" };
export const TOUCHES = ["dignity", "children", "relationships"];
export const CONTROL = ["high", "some", "low"];
export const AUTOMATION = ["low", "some", "high"];
const CONTROL_LABEL = { high: "High human control", some: "Some human control", low: "Low human control" };
const AUTOMATION_LABEL = { low: "Little automation", some: "Some automation", high: "High automation" };

function judgeReveal(p) {
  return `<b class="k k-${p.verdict}">${VERDICT_LABEL[p.verdict]}</b> <span class="goal">Touches ${esc(p.touches)} most.</span> ${esc(p.note)}`;
}

/**
 * Shneiderman's two-dimensional framework (2020, 2022) as a grid: human control
 * up the side, automation across the top. The aim is the top right, both high.
 */
function controlLabel(parts, revealed) {
  let label = "Grid with three rows, how much the people affected stay in control: high, some and low, and three columns, how much the AI does on its own: little, some and high. The aim is the top right: high human control and high automation together.";
  if (!revealed) return `${label} Empty until revealed.`;
  label += " " + parts.map((p, i) => `Feature ${i + 1} has ${p.control} human control and ${p.automation === "low" ? "little" : p.automation} automation.`).join(" ");
  const aim = parts.map((p, i) => ({ ...p, n: i + 1 })).filter((p) => p.control === "high" && p.automation === "high").map((p) => p.n);
  label += aim.length ? ` In the aim, top right: feature${aim.length > 1 ? "s" : ""} ${aim.join(" and ")}.` : " No feature reaches the top right.";
  return label;
}

export function controlGrid(parts, { revealed = false } = {}) {
  const x0 = 170, y0 = 44, cw = 150, rh = 80, w = x0 + cw * AUTOMATION.length + 8, h = y0 + rh * CONTROL.length + 8;
  const cells = [];
  AUTOMATION.forEach((a, c) => cells.push(`<text x="${x0 + c * cw + cw / 2}" y="28" class="g-col">${AUTOMATION_LABEL[a]}</text>`));
  CONTROL.forEach((ct, r) => {
    cells.push(`<text x="${x0 - 12}" y="${y0 + r * rh + rh / 2 + 5}" class="g-row">${CONTROL_LABEL[ct]}</text>`);
    AUTOMATION.forEach((a, c) => cells.push(`<rect x="${x0 + c * cw}" y="${y0 + r * rh}" width="${cw}" height="${rh}" class="g-cell${ct === "high" && a === "high" ? " g-aim" : ""}"/>`));
  });
  const placed = parts.map((p, i) => ({ ...p, n: i + 1 }));
  const marks = revealed
    ? placed
        .map((p) => {
          const row = CONTROL.indexOf(p.control), col = AUTOMATION.indexOf(p.automation);
          const peers = placed.filter((q) => q.control === p.control && q.automation === p.automation);
          const k = peers.indexOf(p);
          const cx = x0 + col * cw + cw / 2 + (k - (peers.length - 1) / 2) * 36, cy = y0 + row * rh + rh / 2;
          return `<g class="g-mark"><circle cx="${cx}" cy="${cy}" r="15"/><text x="${cx}" y="${cy + 5}">${p.n}</text></g>`;
        })
        .join("")
    : "";
  return `<svg class="grid" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(controlLabel(parts, revealed))}">${cells.join("")}${marks}</svg>`;
}

/** Drawing plus table, and in words where the kept features landed. */
export function controlView(parts, { revealed = false } = {}) {
  const placed = parts.map((p, i) => ({ ...p, n: i + 1 }));
  const rows = CONTROL.map((ct) => ({
    label: CONTROL_LABEL[ct],
    cells: AUTOMATION.map((a) => (revealed ? placed.filter((p) => p.control === ct && p.automation === a).map((p) => ({ word: "Feature", n: p.n })) : []))
  }));
  const kept = placed.filter((p) => p.verdict === "keep").map((p) => p.n);
  const note = revealed
    ? `<p class="fix-order">The features worth keeping (${kept.join(" and ")}) all leave people in control. The aim is the top right: the AI does a lot, and people can still see it, change it and stop it.</p>`
    : `<p class="fix-order">The aim is the top right: high human control and high automation together. On the drawing, that square has a dashed outline.</p>`;
  // "Little automation" won't fit a phone column, so the table heads the three columns once (UX audit 2026-10, finding 1).
  const short = { low: "Little", some: "Some", high: "High" };
  return controlGrid(parts, { revealed }) + gridTable(controlLabel(parts, revealed), "Human control", AUTOMATION.map((a) => short[a]), rows, "", "How much the AI does") + note;
}

/* ---------- groups overlap (Lesson 9): a finding about groups can't sort one person ---------- */

const score1 = (x) => x.toFixed(1);
/** Group average from counts at each step of the scale. */
export function overlapMean(steps, counts) {
  const n = counts.reduce((a, b) => a + b, 0);
  return steps.reduce((sum, v, i) => sum + v * counts[i], 0) / n;
}

/** What one picked score says, and doesn't say, about which group a person is in. */
export function overlapPick(data, score) {
  const i = data.steps.indexOf(score);
  const [a, b] = data.groups.map((g) => g.counts[i]);
  const [la, lb] = data.groups.map((g) => g.short);
  const who = `This person scores ${score1(score)}. ${la}: ${a} ${a === 1 ? "person" : "people"} score that. ${lb}: ${b}.`;
  return a && b
    ? `${who} Both groups have people here, so the score can't tell you which group this person is in, or what they do.`
    : `${who} Only one group has people here. Even so, the score doesn't tell you what this person does.`;
}

function overlapLabel(data, picked) {
  const [ga, gb] = data.groups;
  const shared = data.steps.filter((_, i) => ga.counts[i] && gb.counts[i]);
  let label = `Dot plot of made-up scores for two groups of ${ga.counts.reduce((x, y) => x + y, 0)} people each, on a ${data.scale}. ${ga.label}: average ${overlapMean(data.steps, ga.counts).toFixed(2)}. ${gb.label}: average ${overlapMean(data.steps, gb.counts).toFixed(2)}. Both groups have people at every score from ${score1(shared[0])} to ${score1(shared[shared.length - 1])}.`;
  if (picked != null) label += ` Picked score: ${score1(picked)}.`;
  return label;
}

export function overlapPlot(data, picked = null) {
  const x0 = 180, cw = 48, r = 9, rowH = 130, top = 8, w = x0 + cw * data.steps.length + 16, h = top + rowH * 2 + 36;
  const xOf = (v) => x0 + (data.steps.indexOf(v) + 0.5) * cw;
  const xAt = (v) => x0 + ((v - data.steps[0]) / (data.steps[1] - data.steps[0]) + 0.5) * cw;
  const parts = [];
  data.groups.forEach((g, gi) => {
    // Each row: the average's label at the top, dots stacked up from the axis below it.
    const base = top + rowH * (gi + 1) - 14;
    parts.push(`<text x="${x0 - 12}" y="${base - 30}" class="g-row">${esc(g.short)}</text>`);
    parts.push(`<line x1="${x0}" x2="${w - 16}" y1="${base + 12}" y2="${base + 12}" class="g-axis"/>`);
    if (picked != null) parts.push(`<rect x="${xOf(picked) - cw / 2 + 2}" y="${base - 84}" width="${cw - 4}" height="${96}" class="g-pick"/>`);
    g.counts.forEach((c, i) => {
      for (let k = 0; k < c; k++) parts.push(`<circle cx="${xOf(data.steps[i])}" cy="${base - k * (2 * r + 3)}" r="${r}" class="g-dot"/>`);
    });
    const m = overlapMean(data.steps, g.counts);
    parts.push(`<line x1="${xAt(m)}" x2="${xAt(m)}" y1="${base - 100}" y2="${base + 12}" class="g-mean"/>`);
    parts.push(`<text x="${xAt(m) + 6}" y="${base - 94}" class="g-meanlabel">Average ${m.toFixed(2)}</text>`);
  });
  data.steps.forEach((v) => parts.push(`<text x="${xOf(v)}" y="${top + rowH * 2 + 26}" class="g-col">${score1(v)}</text>`));
  return `<svg class="grid" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(overlapLabel(data, picked))}">${parts.join("")}</svg>`;
}

/** Drawing plus table (same counts), and the picked score in words. */
export function overlapView(data, picked = null) {
  // Scores run down the side: nine score columns don't fit a phone ("1. / 0"; UX audit 2026-10, finding 1).
  const pick = (v) => (v === picked ? ' class="picked"' : "");
  const table = `<table class="grid-alt"><caption class="sr">${esc(overlapLabel(data, picked))}</caption><thead><tr><th scope="col">Score</th>${data.groups
    .map((g) => `<th scope="col">${esc(g.short)}</th>`)
    .join("")}</tr></thead><tbody>${data.steps
    .map((v, i) => `<tr><th scope="row"${pick(v)}>${score1(v)}</th>${data.groups.map((g) => `<td${pick(v)}>${g.counts[i]}</td>`).join("")}</tr>`)
    .join("")}</tbody><tfoot><tr><th scope="row">Average</th>${data.groups.map((g) => `<td>${overlapMean(data.steps, g.counts).toFixed(2)}</td>`).join("")}</tr></tfoot></table>`;
  return overlapPlot(data, picked) + table + `<p class="fix-order">${esc(data.note)}</p>`;
}

function overlapFigure(data) {
  return `<div class="figure" id="grid">${overlapView(data)}</div>
      <div class="so-result"><button type="button" class="btn" id="ov-pick">Pick a person</button><p class="so-status" id="ov-status" aria-live="polite">Pick a person, then say which group you think they're in.</p></div>`;
}

// Each press picks the next score in a fixed list, so the activity runs the same way every time.
function wireOverlap(doc, data) {
  const btn = doc.querySelector("#ov-pick");
  let i = -1;
  btn.addEventListener("click", () => {
    i = (i + 1) % data.picks.length;
    const score = data.picks[i];
    doc.querySelector("#grid").innerHTML = overlapView(data, score);
    doc.querySelector("#ov-status").textContent = overlapPick(data, score);
    btn.textContent = "Pick another person";
  });
}

/* ---------- thread (Lesson 10): ordinary or a warning sign, and the pattern over time ---------- */

export const THREAD_LABEL = { ordinary: "Ordinary", warning: "Warning sign" };
export const PATTERN_LABEL = {
  flattery: "Flattery or gifts",
  secrecy: "Secrecy",
  isolating: "Cutting you off",
  checking: "Checking up on you",
  pressure: "Pressure or threats",
  request: "Asking for something"
};
export const SETTINGS = ["face to face", "online"];
const SETTING_LABEL = { "face to face": "Face to face", online: "Online" };

function threadReveal(m) {
  const pattern = m.key === "warning" ? ` <span class="goal">Pattern: ${PATTERN_LABEL[m.pattern]}.</span>` : "";
  return `<b class="k k-${m.key}">${THREAD_LABEL[m.key]}</b>${pattern} ${esc(m.note)}`;
}

function threadExercise(thread, provenanceNote) {
  return `<figure class="passage thread">
        <ol>${thread.moments
          .map((m, i) => `<li><p class="when">${esc(m.when)} · ${SETTING_LABEL[m.where]}</p><p>${esc(m.text)}</p><details class="key"><summary>Reveal<span class="sr"> the answer for moment ${i + 1}</span></summary><p>${threadReveal(m)}</p></details></li>`)
          .join("")}</ol>
        <figcaption>${provenanceNote}</figcaption>
      </figure>`;
}

function patternLabel(moments, revealed) {
  let label = `Timeline with two rows, face to face and online, and ${moments.length} weeks across.`;
  if (!revealed) return `${label} Empty until revealed.`;
  label += " " + moments.map((m, i) => `Week ${i + 1}, ${m.where}: ${m.key === "warning" ? `warning sign, ${PATTERN_LABEL[m.pattern].toLowerCase()}` : "ordinary"}. Felt ${m.feeling.toLowerCase()}.`).join(" ");
  const warn = moments.filter((m) => m.key === "warning");
  label += ` ${warn.length} warning signs across ${new Set(warn.map((m) => m.where)).size === 2 ? "both settings" : "one setting"}: one moment is a moment, the repeat is the pattern.`;
  return label;
}

export function patternTimeline(moments, { revealed = false } = {}) {
  const x0 = 140, cw = 84, y0 = 40, rh = 70, w = x0 + cw * moments.length + 8, h = y0 + rh * 2 + 50;
  const parts = [];
  moments.forEach((_, i) => parts.push(`<text x="${x0 + i * cw + cw / 2}" y="26" class="g-col">Week ${i + 1}</text>`));
  SETTINGS.forEach((st, r) => {
    parts.push(`<text x="${x0 - 12}" y="${y0 + r * rh + rh / 2 + 5}" class="g-row">${SETTING_LABEL[st]}</text>`);
    moments.forEach((_, c) => parts.push(`<rect x="${x0 + c * cw}" y="${y0 + r * rh}" width="${cw}" height="${rh}" class="g-cell"/>`));
  });
  parts.push(`<text x="${x0 - 12}" y="${y0 + rh * 2 + 32}" class="g-row">Felt</text>`);
  if (revealed) {
    moments.forEach((m, i) => {
      const cx = x0 + i * cw + cw / 2, cy = y0 + SETTINGS.indexOf(m.where) * rh + rh / 2;
      parts.push(
        m.key === "warning"
          ? `<g class="g-mark"><circle cx="${cx}" cy="${cy}" r="15"/><text x="${cx}" y="${cy + 5}">${i + 1}</text></g>`
          : `<g class="g-plain"><circle cx="${cx}" cy="${cy}" r="15"/><text x="${cx}" y="${cy + 5}">${i + 1}</text></g>`
      );
      parts.push(`<text x="${cx}" y="${y0 + rh * 2 + 32}" class="g-col g-feel">${esc(m.feeling)}</text>`);
    });
  }
  return `<svg class="grid" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(patternLabel(moments, revealed))}">${parts.join("")}</svg>`;
}

/** Drawing plus table, as in the other figures, and the point in words once revealed. */
export function patternView(moments, { revealed = false } = {}) {
  // One row per week, with where it happened in the row heading, so the table fits a 320px screen.
  const table = `<table class="grid-alt by-row"><caption class="sr">${esc(patternLabel(moments, revealed))}</caption><thead><tr><th scope="col">Week</th><th scope="col">What it was</th><th scope="col">Felt</th></tr></thead><tbody>${moments
    .map((m, i) => `<tr><th scope="row">Week ${i + 1}${revealed ? `, ${m.where}` : ""}</th><td>${revealed ? (m.key === "warning" ? `${THREAD_LABEL.warning}: ${PATTERN_LABEL[m.pattern]}` : THREAD_LABEL.ordinary) : ""}</td><td>${revealed ? esc(m.feeling) : ""}</td></tr>`)
    .join("")}</tbody></table>`;
  const note = revealed
    ? `<p class="fix-order">Warning signs are filled circles in the drawing, and named in the table; the rest are ordinary moments. One moment is a moment. The repeat, in more than one place, is the pattern, and the feelings got worse along with it.</p>`
    : "";
  return patternTimeline(moments, { revealed }) + table + note;
}

/* ---------- chat (Lesson 11): helpful or a manipulative move, and who gains ---------- */

export const MOVE_LABEL = {
  helpful: "Helpful",
  flattery: "Flattery",
  guilt: "Guilt",
  pressure: "Pressure to stay",
  product: "Pushing a product",
  human: "Acting human"
};

const aiReplies = (chat) => chat.turns.filter((t) => t.who === "ai");

function chatReveal(t) {
  const gain = t.key === "helpful" ? "" : ` <span class="goal">You give ${esc(t.gives.toLowerCase())}; the company gets ${esc(t.gets.toLowerCase())}.</span>`;
  return `<b class="k k-${t.key}">${MOVE_LABEL[t.key]}</b>${gain} ${esc(t.note)}`;
}

function chatExercise(chat, provenanceNote) {
  let n = 0;
  const turns = chat.turns
    .map((t) => {
      if (t.who === "you") return `<li class="turn you"><p class="who-said">You</p><p>${esc(t.text)}</p></li>`;
      n += 1;
      return `<li class="turn ai"><p class="who-said">${esc(chat.title)} · reply ${n}</p><p>${esc(t.text)}</p><details class="key"><summary>Reveal<span class="sr"> the answer for reply ${n}</span></summary><p>${chatReveal(t)}</p></details></li>`;
    })
    .join("");
  return `<figure class="passage chat">
        <ol class="turns">${turns}</ol>
        <figcaption>${provenanceNote}</figcaption>
      </figure>`;
}

function gainsLabel(chat, revealed) {
  let label = "Two columns: what you give, on the left, and what the company gets, on the right.";
  if (!revealed) return `${label} Empty until revealed.`;
  label += " " + aiReplies(chat)
    .map((t, i) => (t.key === "helpful" ? `Reply ${i + 1} is helpful: no line.` : `Reply ${i + 1}, ${MOVE_LABEL[t.key].toLowerCase()}: you give ${t.gives.toLowerCase()}, the company gets ${t.gets.toLowerCase()}.`))
    .join(" ");
  return label;
}

export function gainsFigure(chat, { revealed = false } = {}) {
  const moves = aiReplies(chat).map((t, i) => ({ ...t, n: i + 1 })).filter((t) => t.key !== "helpful");
  const gives = [...new Set(moves.map((t) => t.gives))], gets = [...new Set(moves.map((t) => t.gets))];
  const rows = Math.max(gives.length, gets.length), y0 = 50, rh = 64, lw = 170, rx = 448, rw = 172, w = 628, h = y0 + rh * rows + 8;
  const yOf = (list, v) => y0 + list.indexOf(v) * rh + (rh - 44) / 2 + 22 + ((rows - list.length) * rh) / 2;
  const parts = [`<text x="${lw / 2 + 4}" y="28" class="g-col">You give</text>`, `<text x="${rx + rw / 2}" y="28" class="g-col">The company gets</text>`];
  if (revealed) {
    gives.forEach((g) => parts.push(`<rect x="4" y="${yOf(gives, g) - 22}" width="${lw}" height="44" class="g-cell"/><text x="${lw / 2 + 4}" y="${yOf(gives, g) + 5}" class="g-col">${esc(g)}</text>`));
    gets.forEach((g) => parts.push(`<rect x="${rx}" y="${yOf(gets, g) - 22}" width="${rw}" height="44" class="g-cell"/><text x="${rx + rw / 2}" y="${yOf(gets, g) + 5}" class="g-col">${esc(g)}</text>`));
    moves.forEach((t) => {
      const y1 = yOf(gives, t.gives), y2 = yOf(gets, t.gets);
      const peers = moves.filter((q) => q.gives === t.gives && q.gets === t.gets), k = peers.indexOf(t);
      const f = 0.5 + (k - (peers.length - 1) / 2) * 0.22, mx = lw + 4 + (rx - lw - 4) * f, my = y1 + (y2 - y1) * f;
      parts.push(`<line x1="${lw + 4}" y1="${y1}" x2="${rx}" y2="${y2}" class="g-flow"/><g class="g-mark"><circle cx="${mx}" cy="${my}" r="15"/><text x="${mx}" y="${my + 5}">${t.n}</text></g>`);
    });
  }
  return `<svg class="grid" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(gainsLabel(chat, revealed))}">${parts.join("")}</svg>`;
}

/** Drawing plus table, as in the other figures. */
export function gainsView(chat, { revealed = false } = {}) {
  const table = `<table class="grid-alt"><caption class="sr">${esc(gainsLabel(chat, revealed))}</caption><thead><tr><th scope="col">Reply</th><th scope="col">You give</th><th scope="col">The company gets</th></tr></thead><tbody>${aiReplies(chat)
    .map((t, i) => `<tr><th scope="row">${i + 1}</th><td>${revealed ? (t.key === "helpful" ? "Nothing: it helped" : esc(t.gives)) : ""}</td><td>${revealed && t.key !== "helpful" ? esc(t.gets) : ""}</td></tr>`)
    .join("")}</tbody></table>`;
  const note = revealed
    ? `<p class="fix-order">Each move takes something you give and turns it into something the company gets. The helpful reply took nothing: it just helped.</p>`
    : "";
  return gainsFigure(chat, { revealed }) + table + note;
}

/* ---------- respond and plan (Lesson 12): safe or risky, and a plan with a record, support and a boundary ---------- */

export const RESPONSE_LABEL = { safe: "Safe", risky: "Risky" };
export const NEEDS = ["record", "support", "boundary"];
const NEED_LABEL = { record: "A record", support: "Support", boundary: "A boundary" };
const NEED_PLAIN = { record: "a record", support: "support", boundary: "a boundary" };

function respondExercise(respond, provenanceNote) {
  return `<figure class="passage respond">
        <ol class="situations">${respond.situations
          .map(
            (sit, i) => `<li><p class="situation">${esc(sit.text)}</p><ol class="responses">${sit.responses
              .map(
                (r, j) => `<li><p>${esc(r.text)}</p><details class="key"><summary>Reveal<span class="sr"> the answer for situation ${i + 1}, response ${String.fromCharCode(97 + j)}</span></summary><p><b class="k k-${r.key}">${RESPONSE_LABEL[r.key]}</b> ${esc(r.note)}</p></details></li>`
              )
              .join("")}</ol></li>`
          )
          .join("")}</ol>
        <figcaption>${provenanceNote}</figcaption>
      </figure>`;
}

export function planStatus(ids, steps) {
  const chosen = steps.map((st, i) => ({ ...st, n: i + 1 })).filter((st) => ids.includes(st.id));
  const coverBy = Object.fromEntries(NEEDS.map((k) => [k, chosen.filter((st) => st.meets.includes(k)).map((st) => st.n)]));
  const covered = NEEDS.filter((k) => coverBy[k].length), gaps = NEEDS.filter((k) => !coverBy[k].length);
  const weak = chosen.filter((st) => !st.meets.length);
  let text;
  if (!chosen.length) text = "Nothing ticked yet. Pick the steps for your plan.";
  else {
    const parts = [];
    if (!covered.length) parts.push("None of these steps gives you a record, support or a boundary.");
    else if (!gaps.length) parts.push("Your plan has a record, support and a boundary.");
    else parts.push(`This gives you ${joinList(covered.map((k) => NEED_PLAIN[k]))}. Nothing gives you ${joinList(gaps.map((k) => NEED_PLAIN[k]))} yet.`);
    for (const st of weak) parts.push(`Step ${st.n}: ${st.note}`);
    text = parts.join(" ");
  }
  return { chosen, coverBy, covered, gaps, weak, text };
}

function planLabel(status, count) {
  let label = `Grid with three rows, what a plan needs: a record, support and a boundary, and ${count} columns, the steps.`;
  if (!status.chosen.length) return `${label} Empty until you pick steps.`;
  label += " " + NEEDS.map((k) => {
    const by = status.coverBy[k];
    return by.length ? `${NEED_LABEL[k]}: covered by step${by.length > 1 ? "s" : ""} ${joinList(by.map(String))}.` : `${NEED_LABEL[k]}: missing.`;
  }).join(" ");
  return label;
}

export function planGrid(ids, steps) {
  const status = planStatus(ids, steps);
  const x0 = 130, y0 = 44, cw = 41, rh = 52, statW = 148, w = x0 + cw * steps.length + statW, h = y0 + rh * NEEDS.length + 8;
  const cells = [];
  steps.forEach((_, c) => cells.push(`<text x="${x0 + c * cw + cw / 2}" y="28" class="g-col">${c + 1}</text>`));
  NEEDS.forEach((k, r) => {
    cells.push(`<text x="${x0 - 12}" y="${y0 + r * rh + rh / 2 + 5}" class="g-row">${NEED_LABEL[k]}</text>`);
    steps.forEach((_, c) => cells.push(`<rect x="${x0 + c * cw}" y="${y0 + r * rh}" width="${cw}" height="${rh}" class="g-cell"/>`));
    if (status.chosen.length) {
      const ok = status.coverBy[k].length > 0;
      cells.push(`<text x="${x0 + cw * steps.length + 12}" y="${y0 + r * rh + rh / 2 + 5}" class="g-stat ${ok ? "ok" : "gap"}">${ok ? "✓ Covered" : "✕ Missing"}</text>`);
    }
  });
  const marks = status.chosen
    .flatMap((st) => NEEDS.map((k, r) => (st.meets.includes(k) ? { st, r } : null)).filter(Boolean))
    .map(({ st, r }) => {
      const cx = x0 + (st.n - 1) * cw + cw / 2, cy = y0 + r * rh + rh / 2;
      return `<g class="g-mark"><circle cx="${cx}" cy="${cy}" r="15"/><text x="${cx}" y="${cy + 5}">${st.n}</text></g>`;
    })
    .join("");
  return `<svg class="grid" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(planLabel(status, steps.length))}">${cells.join("")}${marks}</svg>`;
}

export function planView(ids, steps) {
  const status = planStatus(ids, steps);
  const rows = NEEDS.map((k) => ({ label: NEED_LABEL[k], cells: [status.coverBy[k].map((n) => ({ word: "Step", n }))] }));
  return planGrid(ids, steps) + gridTable(planLabel(status, steps.length), "What a plan needs", ["Covered by"], rows, "Missing");
}

/** What the plan is for: the situation the learner chose from the concrete stage. */
export function planFor(situations, index) {
  const sit = situations[index];
  return sit ? `Your plan is for situation ${index + 1}: ${sit.text}` : "Choose a situation first, so your plan is for something real.";
}

// Nothing typed, nothing sent: the plan lives only on this page, and Start again clears it.
function planBuilder(stage, situations) {
  return `
      <form class="ck-form" id="pl-form" novalidate>
        <fieldset class="ck-list"><legend>1. Choose a situation</legend>
          ${situations.map((sit, i) => `<label><input type="radio" name="pl-situation" value="${i}"><span><b>Situation ${i + 1}.</b> <span class="pl-sit">${esc(sit.text)}</span></span></label>`).join("")}
        </fieldset>
        <fieldset class="ck-list"><legend>2. Pick the steps you would take</legend>
          ${stage.steps.map((st, i) => `<label><input type="checkbox" value="${esc(st.id)}"><span><b>${i + 1}.</b> ${esc(st.text)}</span></label>`).join("")}
        </fieldset>
      </form>
      <button type="button" class="btn" id="pl-reset">Start again</button>
      <p class="pl-for" id="pl-for">${esc(planFor(situations, -1))}</p>
      <p class="so-status" id="pl-status" aria-live="polite">${esc(planStatus([], stage.steps).text)}</p>
      <div class="figure" id="pl-figure">${planView([], stage.steps)}</div>`;
}

function wirePlan(doc, stage, situations) {
  const form = doc.querySelector("#pl-form");
  const update = () => {
    const picked = form.querySelector('input[type="radio"]:checked');
    doc.querySelector("#pl-for").textContent = planFor(situations, picked ? Number(picked.value) : -1);
    const ids = [...form.querySelectorAll('input[type="checkbox"]:checked')].map((i) => i.value);
    doc.querySelector("#pl-status").textContent = planStatus(ids, stage.steps).text;
    doc.querySelector("#pl-figure").innerHTML = planView(ids, stage.steps);
  };
  doc.querySelector("#pl-reset").addEventListener("click", () => {
    for (const b of form.querySelectorAll("input")) b.checked = false;
    update();
    form.querySelector("input").focus();
  });
  form.addEventListener("change", update);
  form.addEventListener("submit", (e) => e.preventDefault());
}

/* ---------- inbox and share (Essentials 1): genuine or scam, and what's safe to put into an AI tool ---------- */

export const INBOX_LABEL = { genuine: "Genuine", scam: "Scam" };
// The NCSC's five signs, then two the FBI's advice adds: a request to keep quiet, and new details or payment routes.
export const SIGN_LABEL = {
  authority: "Authority",
  urgency: "Urgency",
  emotion: "Emotion",
  scarcity: "Scarcity",
  "current-events": "Current events",
  secrecy: "Secrecy",
  "new-details": "New details or payment"
};
// A voice message is a recording; a phone call is live, so the caller (or bot) can answer back.
const MESSAGE_KIND = { email: "Email", text: "Text message", voice: "Voice message (written out)", call: "Phone call (written out)", video: "Video call (notes)" };

function inboxReveal(m) {
  const signs = m.signs.length ? m.signs.map((s) => SIGN_LABEL[s]).join(", ") : "None";
  return `<p><b class="k k-${m.key}">${INBOX_LABEL[m.key]}</b> ${esc(m.note)}</p><p><b>Signs:</b> ${esc(signs)}</p><p><b>How to check:</b> ${esc(m.check)}</p>`;
}

function inboxExercise(inbox, provenanceNote) {
  return `<figure class="passage inbox">
        <ol class="messages">${inbox.items
          .map(
            (m, i) => `<li class="message"><p class="msg-head"><span class="msg-kind">${MESSAGE_KIND[m.kind]}</span> <span class="msg-from">From: ${esc(m.from)}</span>${m.subject ? ` <span class="msg-subject">Subject: ${esc(m.subject)}</span>` : ""}</p><p>${esc(m.text)}</p><details class="key"><summary>Reveal<span class="sr"> the answer for message ${i + 1}</span></summary>${inboxReveal(m)}</details></li>`
          )
          .join("")}</ol>
        <figcaption>${provenanceNote}</figcaption>
      </figure>`;
}

export const SHARE_LABEL = { fine: "Fine to share", keep: "Keep it out" };
// Essentials 1 sorts into two bins. A stage may bring its own bins (Essentials 3 has three);
// `short` is the drawing's row label where the full one wouldn't fit beside the grid.
const SHARE_BINS = Object.entries(SHARE_LABEL).map(([id, label]) => ({ id, label }));
const binsOf = (stage) => stage.bins ?? SHARE_BINS;
const binLabel = (bins, id) => bins.find((b) => b.id === id).label;
const NUMBER_WORD = ["zero", "one", "two", "three", "four", "five"];
const andList = (words) => (words.length < 3 ? words.join(" and ") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`);

/** Where the learner put each item, and how that compares with the key once shown. */
export function shareStatus(choices, items, shown = false) {
  const sorted = items.filter((it) => choices[it.id]).length;
  const right = items.filter((it) => choices[it.id] === it.key).length;
  let text;
  if (!sorted) text = `Nothing sorted yet. Choose a side for each of the ${items.length} items.`;
  else if (!shown) text = `${sorted} of ${items.length} sorted.${sorted === items.length ? " Show the answers when you're ready." : ""}`;
  else text = `${right} of ${items.length} match the answers.${sorted < items.length ? ` ${items.length - sorted} not sorted yet.` : ""}`;
  return { sorted, right, text };
}

function shareLabel(choices, items, shown, bins) {
  let label = `Grid with ${NUMBER_WORD[bins.length]} rows, ${andList(bins.map((b) => b.label.toLowerCase()))}, and ${items.length} columns, the items.`;
  const placed = items.map((it, i) => ({ it, n: i + 1 })).filter(({ it }) => choices[it.id]);
  label += placed.length ? " " + placed.map(({ it, n }) => `Item ${n}: you chose ${binLabel(bins, choices[it.id]).toLowerCase()}.`).join(" ") : " Empty until you sort.";
  if (shown) label += " Answers: " + items.map((it, i) => `item ${i + 1}, ${binLabel(bins, it.key).toLowerCase()}`).join("; ") + ".";
  return label;
}

export function shareGrid(choices, items, { shown = false, bins = SHARE_BINS } = {}) {
  // Row labels sit left of the grid; the column narrows past ten items so the drawing's labels stay 12.8px+ at its narrowest.
  const rowText = (b) => b.short ?? b.label;
  const x0 = Math.max(130, Math.ceil(12 + 8.6 * Math.max(...bins.map((b) => rowText(b).length))));
  const y0 = 44, cw = items.length > 10 ? 40 : 46, rh = 60, w = x0 + cw * items.length + 8, h = y0 + rh * bins.length + 8;
  const cells = [];
  items.forEach((_, c) => cells.push(`<text x="${x0 + c * cw + cw / 2}" y="28" class="g-col">${c + 1}</text>`));
  bins.forEach((b, r) => {
    cells.push(`<text x="${x0 - 12}" y="${y0 + r * rh + rh / 2 + 5}" class="g-row">${esc(rowText(b))}</text>`);
    // Once shown, the answer's cell gets a dashed outline: shape, not colour, carries the key.
    items.forEach((it, c) => cells.push(`<rect x="${x0 + c * cw}" y="${y0 + r * rh}" width="${cw}" height="${rh}" class="g-cell${shown && it.key === b.id ? " g-aim" : ""}"/>`));
  });
  const marks = items
    .map((it, c) => {
      const r = bins.findIndex((b) => b.id === choices[it.id]);
      if (r < 0) return "";
      const cx = x0 + c * cw + cw / 2, cy = y0 + r * rh + rh / 2;
      return `<g class="g-mark"><circle cx="${cx}" cy="${cy}" r="15"/><text x="${cx}" y="${cy + 5}">${c + 1}</text></g>`;
    })
    .join("");
  return `<svg class="grid" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(shareLabel(choices, items, shown, bins))}">${cells.join("")}${marks}</svg>`;
}

export function shareView(choices, items, { shown = false, bins = SHARE_BINS } = {}) {
  const rows = bins.map((b) => ({ label: b.label, cells: [items.map((it, i) => ({ it, n: i + 1 })).filter(({ it }) => choices[it.id] === b.id).map(({ n }) => ({ word: "Item", n }))] }));
  const answers = shown
    ? `<ol class="sh-answers">${items
        .map((it) => {
          const mine = choices[it.id];
          const verdict = !mine ? "– Not sorted" : mine === it.key ? "✓ You matched" : `✕ You chose ${binLabel(bins, mine).toLowerCase()}`;
          return `<li><b class="k k-${it.key}">${esc(binLabel(bins, it.key))}</b> <span class="sh-verdict">${esc(verdict)}.</span> ${esc(it.why)}</li>`;
        })
        .join("")}</ol>`
    : "";
  return shareGrid(choices, items, { shown, bins }) + gridTable(shareLabel(choices, items, shown, bins), "Where it goes", ["Items"], rows) + answers;
}

// Nothing typed, nothing sent: the sort lives only on this page, and Start again clears it.
function shareSorter(stage) {
  const bins = binsOf(stage);
  return `
      <form class="ck-form" id="sh-form" novalidate>
        ${stage.items
          .map(
            (it, i) => `<fieldset class="sh-item"><legend><b>${i + 1}.</b> ${esc(it.text)}</legend><div class="sh-choices">${bins.map(
              (b) => `<label><input type="radio" name="sh-${esc(it.id)}" value="${esc(b.id)}"><span>${esc(b.label)}<span class="sr">: item ${i + 1}</span></span></label>`
            ).join("")}</div></fieldset>`
          )
          .join("")}
      </form>
      <div class="sh-actions"><button type="button" class="btn" id="sh-reveal">Show the answers</button> <button type="button" class="btn" id="sh-reset">Start again</button></div>
      <p class="so-status" id="sh-status" aria-live="polite">${esc(shareStatus({}, stage.items).text)}</p>
      <div class="figure" id="sh-figure">${shareView({}, stage.items, { bins })}</div>`;
}

function wireShare(doc, stage) {
  const form = doc.querySelector("#sh-form"), btn = doc.querySelector("#sh-reveal"), fig = doc.querySelector("#sh-figure");
  const bins = binsOf(stage);
  let shown = false;
  const choices = () => Object.fromEntries(stage.items.map((it) => [it.id, form.querySelector(`input[name="sh-${it.id}"]:checked`)?.value]).filter(([, v]) => v));
  const update = () => {
    doc.querySelector("#sh-status").textContent = shareStatus(choices(), stage.items, shown).text;
    fig.innerHTML = shareView(choices(), stage.items, { shown, bins });
    btn.textContent = shown ? "Hide the answers" : "Show the answers";
  };
  form.addEventListener("change", update);
  form.addEventListener("submit", (e) => e.preventDefault());
  btn.addEventListener("click", () => {
    shown = !shown;
    update();
    // On show, hand focus to the answers so they are read; on hide, stay on the button.
    if (shown) {
      fig.tabIndex = -1;
      fig.focus();
    }
  });
  doc.querySelector("#sh-reset").addEventListener("click", () => {
    for (const b of form.querySelectorAll("input")) b.checked = false;
    shown = false;
    update();
    form.querySelector("input").focus();
  });
}

/* ---------- pause-call (Essentials 3): a written-out call, stopped at pause points ---------- */

// Who started the call decides what's safe to say, so every call says which kind it is.
export const CALL_KIND = { incoming: "A call you didn't make", outgoing: "A call you made" };

/** What the learner picked at one pause, compared with the best choice, in words and a shape (✓, ✕ or –). */
export function pauseVerdict(pause, picked) {
  if (picked == null) return "– You haven't chosen yet.";
  return pause.choices[picked]?.best ? "✓ You chose the best answer." : `✕ You chose: ${pause.choices[picked].text}`;
}

export function pauseAnswer(pause, picked) {
  const best = pause.choices.find((c) => c.best);
  return `<p><b class="k k-best">Best choice</b> ${esc(best.text)}</p><p class="pc-verdict">${esc(pauseVerdict(pause, picked))}</p><p>${esc(pause.why)}</p>`;
}

const callLines = (lines) =>
  lines.map(([who, text]) => (who ? `<p class="call-line"><span class="who-said">${esc(who)}:</span> ${esc(text)}</p>` : `<p class="call-note">${esc(text)}</p>`)).join("");

// Linear, not branching: everyone reads the same call, so a group can compare choices at each pause.
// Nothing typed, nothing sent; Start again clears one call.
function callsExercise(calls, provenanceNote) {
  return `<figure class="passage calls">
        <ol class="messages">${calls.items
          .map((call, c) => {
            const pauses = call.pauses
              .map((p, i) => {
                const where = `call ${c + 1}, pause ${i + 1}`;
                const id = `pc-${c + 1}-${i + 1}`;
                return `<li class="pc-part">${callLines(p.before)}<fieldset class="pc-pause"><legend><b>Pause ${i + 1}.</b> ${esc(p.ask)}</legend><div class="sh-choices pc-choices">${p.choices
                  .map((ch, j) => `<label><input type="radio" name="${id}" value="${j}"><span>${esc(ch.text)}<span class="sr">: ${where}</span></span></label>`)
                  .join("")}</div></fieldset><button type="button" class="btn quiet pc-reveal" data-call="${c}" data-pause="${i}" aria-expanded="false" aria-controls="${id}-answer">Show the answer<span class="sr"> for ${where}</span></button><div class="pc-answer" id="${id}-answer" hidden></div></li>`;
              })
              .join("");
            return `<li class="message call" data-call="${c}"><p class="msg-head"><span class="msg-kind">Phone call (written out)</span> <span class="msg-from">${esc(CALL_KIND[call.kind])}. ${esc(call.from)}</span></p><ol class="pc-parts">${pauses}</ol>${
              call.after ? callLines(call.after) : ""
            }<div class="sh-actions"><button type="button" class="btn quiet pc-reset" data-call="${c}">Start again<span class="sr">: call ${c + 1}</span></button></div></li>`;
          })
          .join("")}</ol>
        <figcaption>${provenanceNote}</figcaption>
      </figure>`;
}

function wireCalls(doc, calls) {
  const box = doc.querySelector(".calls");
  const picked = (c, i) => {
    const r = box.querySelector(`input[name="pc-${c + 1}-${i + 1}"]:checked`);
    return r ? Number(r.value) : null;
  };
  const draw = (c, i) => {
    box.querySelector(`#pc-${c + 1}-${i + 1}-answer`).innerHTML = pauseAnswer(calls.items[c].pauses[i], picked(c, i));
  };
  box.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const c = Number(b.dataset.call);
    if (b.classList.contains("pc-reveal")) {
      const i = Number(b.dataset.pause), answer = doc.getElementById(b.getAttribute("aria-controls"));
      const open = b.getAttribute("aria-expanded") !== "true";
      b.setAttribute("aria-expanded", String(open));
      b.firstChild.textContent = open ? "Hide the answer" : "Show the answer";
      answer.hidden = !open;
      // On show, hand focus to the answer so it is read; on hide, stay on the button.
      if (open) {
        draw(c, i);
        answer.tabIndex = -1;
        answer.focus();
      }
    } else if (b.classList.contains("pc-reset")) {
      const call = box.querySelector(`.call[data-call="${c}"]`);
      for (const r of call.querySelectorAll("input")) r.checked = false;
      for (const rb of call.querySelectorAll(".pc-reveal")) {
        rb.setAttribute("aria-expanded", "false");
        rb.firstChild.textContent = "Show the answer";
      }
      for (const a of call.querySelectorAll(".pc-answer")) a.hidden = true;
      call.querySelector("input").focus();
      const live = doc.querySelector("#announce");
      if (live) live.textContent = `Started call ${c + 1} again. Nothing is chosen, and the answers are hidden.`;
    }
  });
  // An open answer follows the learner's choice, so changing your mind updates the verdict.
  box.addEventListener("change", (e) => {
    const m = e.target.name?.match(/^pc-(\d+)-(\d+)$/);
    if (!m) return;
    const c = Number(m[1]) - 1, i = Number(m[2]) - 1;
    if (!box.querySelector(`#pc-${m[1]}-${m[2]}-answer`).hidden) draw(c, i);
  });
}

/* ---------- crisis-clock and board (Essentials 4): one emergency, many messages, and who acts when ---------- */

// Every event is genuine, someone pretending, or real but breaking a rule. Words, not colour, carry the key.
export const REAL_LABEL = { genuine: "Genuine", fake: "Fake: someone pretending", broken: "Real, but it breaks a rule" };
const REAL_OPTIONS = Object.entries(REAL_LABEL).map(([id, label]) => ({ id, label }));
export const EVENT_KIND = { alert: "Emergency alert", call: "Phone call (written out)", text: "Text message", system: "System notice", app: "Notice in an app", seen: "Something you see", draft: "Draft for the public" };
const CLOCK_QUESTIONS = ["real", "who", "soon"];
const optLabel = (opts, id) => opts.find((o) => o.id === id)?.label;

/** Time is simulated, not live (WCAG 2.2.1): the clock moves only when the learner presses Next event. */
export function clockStatus(visible, total) {
  return visible < total ? `Showing ${visible} of ${total} events. Press Next event for the next one.` : `All ${total} events shown.`;
}

/** The learner's three answers for one event against the key, each in words and a shape (✓, ✕ or –). */
export function clockVerdicts(clock, ev, picked = {}) {
  const rows = [
    ["Real or fake", REAL_OPTIONS, "real"],
    [clock.whoAsk.replace(/\?$/, ""), clock.who, "who"],
    ["How soon", clock.soon, "soon"]
  ];
  return rows.map(([q, opts, k]) => {
    const mine = picked[k] && optLabel(opts, picked[k]);
    return { q, best: optLabel(opts, ev.key[k]), verdict: !mine ? "– Not chosen yet." : picked[k] === ev.key[k] ? "✓ You matched." : `✕ You chose: ${mine}.` };
  });
}

export function clockAnswer(clock, ev, picked) {
  const lines = clockVerdicts(clock, ev, picked).map((v) => `<p><b class="k k-best">${esc(v.q)}: ${esc(v.best)}</b> <span class="pc-verdict">${esc(v.verdict)}</span></p>`);
  return `${lines.join("")}<p>${esc(ev.why)}</p>${ev.clock ? `<p><b>Clock:</b> ${esc(ev.clock)}</p>` : ""}`;
}

// One event at a time, in time order, so a group can compare choices before moving on.
// Nothing typed, nothing sent; Start again clears every event.
function clockExercise(clock, provenanceNote) {
  const [here, there] = clock.zones, n = clock.events.length;
  const question = (name, legend, opts, where) =>
    `<fieldset class="pc-pause"><legend>${esc(legend)}</legend><div class="sh-choices pc-choices">${opts
      .map((o) => `<label><input type="radio" name="${name}" value="${esc(o.id)}"><span>${esc(o.label)}<span class="sr">: ${where}</span></span></label>`)
      .join("")}</div></fieldset>`;
  return `<figure class="passage clock">
        <ol class="messages">${clock.events
          .map((ev, i) => {
            const id = `cc-${i + 1}`, where = `event ${i + 1}`;
            return `<li class="message cc-event" data-event="${i}"${i ? " hidden" : ""}><p class="msg-head"><span class="msg-kind">Event ${i + 1} of ${n}. ${esc(EVENT_KIND[ev.kind])}</span> <span class="msg-from">${esc(ev.time)} ${esc(here)} · ${esc(ev.alt)} ${esc(there)}. From: ${esc(ev.from)}</span></p><p>${esc(ev.text)}</p>${question(`${id}-real`, "Real or fake?", REAL_OPTIONS, where)}${question(`${id}-who`, clock.whoAsk, clock.who, where)}${question(`${id}-soon`, "How soon?", clock.soon, where)}<button type="button" class="btn quiet pc-reveal cc-reveal" data-event="${i}" aria-expanded="false" aria-controls="${id}-answer">Show the answer<span class="sr"> for event ${i + 1}</span></button><div class="pc-answer" id="${id}-answer" hidden></div></li>`;
          })
          .join("")}</ol>
        <p class="so-status" id="clk-status" aria-live="polite">${esc(clockStatus(1, n))}</p>
        <div class="sh-actions"><button type="button" class="btn" id="cc-next">Next event</button> <button type="button" class="btn quiet" id="cc-reset">Start again<span class="sr">: all events</span></button></div>
        <figcaption>${provenanceNote}</figcaption>
      </figure>`;
}

/** How many events the learner has given a person or team, and how many match the key once shown. */
export function boardStatus(choices, clock, shown = false) {
  const n = clock.events.length;
  const placed = clock.events.filter((_, i) => choices[i]?.who).length;
  const right = clock.events.filter((ev, i) => choices[i]?.who === ev.key.who).length;
  let text;
  if (!placed) text = `Nothing on the board yet. Choose who acts for each event in the Crisis Clock.`;
  else if (!shown) text = `${placed} of ${n} events on the board.${placed === n ? " Show the answers when you're ready." : ""}`;
  else text = `${right} of ${n} match the answers.${placed < n ? ` ${n - placed} not placed yet.` : ""}`;
  return { placed, right, text };
}

function boardLabel(clock, choices, shown) {
  let label = `Grid with ${clock.who.length} rows, ${clock.boardRows}, and ${clock.events.length} columns, the events in time order.`;
  const placed = clock.events.map((ev, i) => ({ ev, i })).filter(({ i }) => choices[i]?.who);
  label += placed.length ? " " + placed.map(({ ev, i }) => `Event ${i + 1}, ${ev.time}: you chose ${optLabel(clock.who, choices[i].who)}.`).join(" ") : " Empty until you choose who acts.";
  if (shown) label += " Answers: " + clock.events.map((ev, i) => `event ${i + 1}, ${optLabel(clock.who, ev.key.who)}, ${optLabel(clock.soon, ev.key.soon).toLowerCase()}`).join("; ") + ".";
  return label;
}

export function boardGrid(clock, choices = {}, { shown = false } = {}) {
  // Row labels sit left of the grid, as in the sorter; columns are the events, numbered in time order.
  const rowText = (w) => w.short ?? w.label;
  const x0 = Math.max(130, Math.ceil(12 + 8.6 * Math.max(...clock.who.map((w) => rowText(w).length))));
  const y0 = 44, cw = 46, rh = 56, w = x0 + cw * clock.events.length + 8, h = y0 + rh * clock.who.length + 8;
  const cells = [];
  clock.events.forEach((_, c) => cells.push(`<text x="${x0 + c * cw + cw / 2}" y="28" class="g-col">${c + 1}</text>`));
  clock.who.forEach((who, r) => {
    cells.push(`<text x="${x0 - 12}" y="${y0 + r * rh + rh / 2 + 5}" class="g-row">${esc(rowText(who))}</text>`);
    // Once shown, the answer's cell gets a dashed outline: shape, not colour, carries the key.
    clock.events.forEach((ev, c) => cells.push(`<rect x="${x0 + c * cw}" y="${y0 + r * rh}" width="${cw}" height="${rh}" class="g-cell${shown && ev.key.who === who.id ? " g-aim" : ""}"/>`));
  });
  const marks = clock.events
    .map((_, c) => {
      const r = clock.who.findIndex((who) => who.id === choices[c]?.who);
      if (r < 0) return "";
      const cx = x0 + c * cw + cw / 2, cy = y0 + r * rh + rh / 2;
      return `<g class="g-mark"><circle cx="${cx}" cy="${cy}" r="15"/><text x="${cx}" y="${cy + 5}">${c + 1}</text></g>`;
    })
    .join("");
  return `<svg class="grid" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(boardLabel(clock, choices, shown))}">${cells.join("")}${marks}</svg>`;
}

export function boardView(clock, choices = {}, { shown = false } = {}) {
  const rows = clock.who.map((who) => ({ label: who.label, cells: [clock.events.map((_, i) => ({ i })).filter(({ i }) => choices[i]?.who === who.id).map(({ i }) => ({ word: "Event", n: i + 1 }))] }));
  const answers = shown
    ? `<ol class="sh-answers">${clock.events
        .map((ev, i) => {
          const mine = choices[i]?.who;
          const verdict = !mine ? "– Not placed" : mine === ev.key.who ? "✓ You matched" : `✕ You chose ${optLabel(clock.who, mine)}`;
          return `<li><b class="k k-best">${esc(optLabel(clock.who, ev.key.who))}</b> <span class="sh-verdict">${esc(verdict)}.</span> ${esc(ev.time)}, ${esc(optLabel(clock.soon, ev.key.soon).toLowerCase())}.${ev.key.clock ? ` ${esc(ev.key.clock)}` : ""}</li>`;
        })
        .join("")}</ol>`
    : "";
  return boardGrid(clock, choices, { shown }) + gridTable(boardLabel(clock, choices, shown), esc(clock.whoAsk.replace(/\?$/, "")), ["Events"], rows) + answers;
}

function boardBuilder(clock) {
  return `
      <p class="so-status" id="cb-status" aria-live="polite">${esc(boardStatus({}, clock).text)}</p>
      <div class="figure" id="cb-figure">${boardView(clock)}</div>
      <div class="sh-actions"><button type="button" class="btn" id="cb-reveal">Show the answers</button></div>`;
}

function wireClock(doc, clock) {
  const box = doc.querySelector(".clock"), n = clock.events.length;
  const fig = doc.querySelector("#cb-figure"), boardBtn = doc.querySelector("#cb-reveal");
  let boardShown = false;
  const picked = (i) => Object.fromEntries(CLOCK_QUESTIONS.map((q) => [q, box.querySelector(`input[name="cc-${i + 1}-${q}"]:checked`)?.value]).filter(([, v]) => v));
  const choices = () => Object.fromEntries(clock.events.map((_, i) => [i, picked(i)]));
  const events = () => [...box.querySelectorAll(".cc-event")];
  const visible = () => events().filter((li) => !li.hidden).length;
  const status = () => {
    box.querySelector("#clk-status").textContent = clockStatus(visible(), n);
    box.querySelector("#cc-next").hidden = visible() >= n;
  };
  const drawAnswer = (i) => {
    box.querySelector(`#cc-${i + 1}-answer`).innerHTML = clockAnswer(clock, clock.events[i], picked(i));
  };
  const drawBoard = () => {
    if (!fig) return;
    fig.innerHTML = boardView(clock, choices(), { shown: boardShown });
    doc.querySelector("#cb-status").textContent = boardStatus(choices(), clock, boardShown).text;
    boardBtn.textContent = boardShown ? "Hide the answers" : "Show the answers";
  };
  box.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.id === "cc-next") {
      const li = events()[visible()];
      if (!li) return;
      li.hidden = false;
      status();
      // The new event takes focus, so it is read and the learner carries on from there.
      li.tabIndex = -1;
      li.focus();
    } else if (b.id === "cc-reset") {
      for (const r of box.querySelectorAll("input")) r.checked = false;
      events().forEach((li, i) => (li.hidden = i > 0));
      for (const rb of box.querySelectorAll(".cc-reveal")) {
        rb.setAttribute("aria-expanded", "false");
        rb.firstChild.textContent = "Show the answer";
      }
      for (const a of box.querySelectorAll(".pc-answer")) a.hidden = true;
      // The board's answers close too: they cover every event, and the message below says they're hidden.
      boardShown = false;
      status();
      drawBoard();
      box.querySelector("input").focus();
      const live = doc.querySelector("#announce");
      if (live) live.textContent = "Started the Crisis Clock again. Back to event 1, nothing is chosen, and the answers are hidden.";
    } else if (b.classList.contains("cc-reveal")) {
      const i = Number(b.dataset.event), answer = doc.getElementById(b.getAttribute("aria-controls"));
      const open = b.getAttribute("aria-expanded") !== "true";
      b.setAttribute("aria-expanded", String(open));
      b.firstChild.textContent = open ? "Hide the answer" : "Show the answer";
      answer.hidden = !open;
      // On show, hand focus to the answer so it is read; on hide, stay on the button.
      if (open) {
        drawAnswer(i);
        answer.tabIndex = -1;
        answer.focus();
      }
    }
  });
  // An open answer follows the learner's choice, and the board follows every choice of who acts.
  box.addEventListener("change", (e) => {
    const m = e.target.name?.match(/^cc-(\d+)-/);
    if (!m) return;
    if (!box.querySelector(`#cc-${m[1]}-answer`).hidden) drawAnswer(Number(m[1]) - 1);
    drawBoard();
  });
  boardBtn?.addEventListener("click", () => {
    boardShown = !boardShown;
    drawBoard();
    if (boardShown) {
      fig.tabIndex = -1;
      fig.focus();
    }
  });
}

/* ---------- requests and recover (Essentials 2): say yes, say no or check first; and recovery steps in order ---------- */

// Three answers, not two, so learners practise the middle habit: not panic, not click, check.
export const REQUEST_LABEL = { yes: "Say yes", no: "Say no", check: "Check first" };
// What to look at before saying yes: where it came from, what it asks to see, and any rush.
export const LOOK_LABEL = { source: "Where it came from", access: "What it asks to see", rush: "A rush" };
const REQUEST_KIND = { update: "Update", popup: "Pop-up on a website", app: "App", extension: "Browser extension", connect: "\"Connect your account\" screen" };

function requestReveal(r) {
  const look = Object.keys(LOOK_LABEL)
    .filter((k) => r.look[k])
    .map((k) => `<li><b>${LOOK_LABEL[k]}:</b> ${esc(r.look[k])}</li>`)
    .join("");
  return `<p><b class="k k-${r.key}">${REQUEST_LABEL[r.key]}</b> ${esc(r.note)}</p><ul class="rq-look">${look}</ul><p><b>How to check:</b> ${esc(r.check)}</p>`;
}

function requestsExercise(requests, provenanceNote) {
  return `<figure class="passage requests">
        <ol class="messages">${requests.items
          .map(
            (r, i) => `<li class="message"><p class="msg-head"><span class="msg-kind">${REQUEST_KIND[r.kind]}</span> <span class="msg-from">Where: ${esc(r.where)}</span></p><p>${esc(r.text)}</p>${
              r.asks?.length ? `<p class="rq-asks-head">It asks to:</p><ul class="rq-asks">${r.asks.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>` : ""
            }<details class="key"><summary>Reveal<span class="sr"> the answer for request ${i + 1}</span></summary>${requestReveal(r)}</details></li>`
          )
          .join("")}</ol>
        <figcaption>${provenanceNote}</figcaption>
      </figure>`;
}

export const placesText = ([a, b]) => (a === b ? `place ${a}` : `places ${a} to ${b}`);
const inPlace = (st, place) => place >= st.places[0] && place <= st.places[1];
// Right or wrong in a word and a shape (✓ or ✕), never colour alone.
const placeVerdict = (st, place) => (inPlace(st, place) ? "✓ Right place." : `✕ Belongs at ${placesText(st.places)}.`);

/** Where each step sits in the learner's order, and, once shown, whether it's in an accepted place. */
export function recoverStatus(order, steps, shown = false) {
  const byId = Object.fromEntries(steps.map((st) => [st.id, st]));
  const placed = order.map((id, i) => ({ step: byId[id], place: i + 1, ok: inPlace(byId[id], i + 1) }));
  const right = placed.filter((p) => p.ok).length, n = steps.length;
  const text = !shown
    ? `Put the ${n} steps in order, from first to last. Then show the order.`
    : right === n
      ? `All ${n} steps are in a right place.`
      : `${right} of ${n} steps are in a right place. Move the ones marked ✕, and the marks update as you go.`;
  return { placed, right, text };
}

/** What a move says: the step, its new place, and once the order is shown, whether that place is right. */
export function recoverMoveText(order, steps, id, shown = false) {
  const st = steps.find((s) => s.id === id), place = order.indexOf(id) + 1;
  return `Moved "${st.label}" to place ${place} of ${order.length}.${shown ? ` ${placeVerdict(st, place)}` : ""}`;
}

function recoverList(order, steps, shown) {
  const { placed } = recoverStatus(order, steps, shown);
  return `<ol class="rc-list">${placed
    .map(({ step: st, place, ok }) => {
      const verdict = shown ? `<p class="rc-verdict ${ok ? "rc-yes" : "rc-no"}"><b>${placeVerdict(st, place)}</b> ${esc(st.why)}</p>` : "";
      const btn = (dir, word, off) =>
        `<button type="button" class="btn quiet" data-id="${esc(st.id)}" data-move="${dir}"${off ? " disabled" : ""}>${word}<span class="sr">: ${esc(st.label)}</span></button>`;
      return `<li class="rc-step${shown ? (ok ? " rc-ok" : " rc-off") : ""}"><p class="rc-text">${esc(st.text)}</p>${verdict}<div class="rc-moves">${btn("up", "Move up", place === 1)}${btn("down", "Move down", place === order.length)}</div></li>`;
    })
    .join("")}</ol>`;
}

// Nothing typed, nothing sent: the order lives only on this page, and Start again puts it back.
function recoverBuilder(stage) {
  return `
      <div class="rc-steps" id="rc-steps">${recoverList(stage.start, stage.steps, false)}</div>
      <div class="sh-actions"><button type="button" class="btn" id="rc-reveal">Show the order</button> <button type="button" class="btn" id="rc-reset">Start again</button></div>
      <p class="so-status" id="rc-status">${esc(recoverStatus(stage.start, stage.steps).text)}</p>`;
}

function wireRecover(doc, stage) {
  const box = doc.querySelector("#rc-steps"), btn = doc.querySelector("#rc-reveal");
  let order = [...stage.start], shown = false;
  // The list re-renders on every move, so each change is said in the page's static live region (WCAG 4.1.3).
  const announce = (text) => {
    const live = doc.querySelector("#announce");
    if (live) live.textContent = text;
  };
  const draw = () => {
    box.innerHTML = recoverList(order, stage.steps, shown);
    doc.querySelector("#rc-status").textContent = recoverStatus(order, stage.steps, shown).text;
    btn.textContent = shown ? "Hide the order" : "Show the order";
  };
  box.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-move]");
    if (!b || b.disabled) return;
    const { id, move } = b.dataset;
    const i = order.indexOf(id), j = i + (move === "up" ? -1 : 1);
    if (j < 0 || j >= order.length) return;
    [order[i], order[j]] = [order[j], order[i]];
    draw();
    // Focus stays with the step that moved: the same button if it still works, otherwise the other one.
    const mine = (dir) => box.querySelector(`button[data-id="${id}"][data-move="${dir}"]`);
    (mine(move).disabled ? mine(move === "up" ? "down" : "up") : mine(move)).focus();
    announce(recoverMoveText(order, stage.steps, id, shown));
  });
  btn.addEventListener("click", () => {
    shown = !shown;
    draw();
    announce(shown ? recoverStatus(order, stage.steps, true).text : "The order is hidden. Keep moving the steps, or show it again.");
    // On show, hand focus to the marked steps so they are read; on hide, stay on the button.
    if (shown) {
      box.tabIndex = -1;
      box.focus();
    }
  });
  doc.querySelector("#rc-reset").addEventListener("click", () => {
    order = [...stage.start];
    shown = false;
    draw();
    box.querySelector("button:not([disabled])").focus();
    announce("Started again. The steps are back in their first order.");
  });
}

/* ---------- contrast checker (Lesson 7): measure a colour pair against WCAG, and find the nearest pass ---------- */

export const CONTRAST_LEVELS = [
  { id: "text-aa", label: "Normal text, AA", need: 4.5 },
  { id: "large-aa", label: "Large text, AA", need: 3 },
  { id: "ui-aa", label: "Parts of the screen, AA", need: 3 },
  { id: "text-aaa", label: "Normal text, AAA", need: 7 },
  { id: "large-aaa", label: "Large text, AAA", need: 4.5 }
];

/** "#abc" or "abc" or "#aabbcc" → "#AABBCC", or null if it isn't a colour. */
export function parseHex(v) {
  const m = String(v ?? "").trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join("") : m[1];
  return `#${h.toUpperCase()}`;
}
const rgbOf = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const luminance = (rgb) => {
  const [r, g, b] = rgb.map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const hexOf = (rgb) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase()}`;

/** WCAG contrast ratio of two hex colours, 1 to 21. */
export function contrastRatio(a, b) {
  const [x, y] = [luminance(rgbOf(a)), luminance(rgbOf(b))];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/**
 * The nearest colour to `fg` that reaches `need` against `bg`: move toward black
 * or white, whichever needs the smaller change. Null if neither end can reach it.
 */
export function nearestPassing(fg, bg, need) {
  if (contrastRatio(fg, bg) >= need) return fg;
  const from = rgbOf(fg);
  let best = null;
  for (const end of [[0, 0, 0], [255, 255, 255]]) {
    if (contrastRatio(hexOf(end), bg) < need) continue;
    let lo = 0, hi = 1;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      const c = hexOf(from.map((v, k) => v + (end[k] - v) * mid));
      if (contrastRatio(c, bg) >= need) hi = mid;
      else lo = mid;
    }
    let c = hexOf(from.map((v, k) => v + (end[k] - v) * hi));
    // Rounding to whole channels can land just short; step once more toward the end if so.
    if (contrastRatio(c, bg) < need) c = hexOf(rgbOf(c).map((v, k) => v + Math.sign(end[k] - v)));
    if (!best || hi < best.t) best = { t: hi, c };
  }
  return best?.c ?? null;
}

const fmt = (r) => (Math.floor(r * 100) / 100).toFixed(2);

/** What the checker says about a pair: each level, and the sentence read aloud. */
export function checkContrast(fgIn, bgIn, use = "text") {
  const fg = parseHex(fgIn), bg = parseHex(bgIn);
  if (!fg || !bg) {
    return { valid: false, text: `Enter ${!fg ? "the first colour" : "the background"} as a hex code, like #1F2430.` };
  }
  const ratio = contrastRatio(fg, bg);
  const levels = CONTRAST_LEVELS.map((l) => ({ ...l, pass: ratio >= l.need }));
  const key = use === "ui" ? "ui-aa" : "text-aa";
  const target = levels.find((l) => l.id === key);
  const suggestion = target.pass ? null : nearestPassing(fg, bg, target.need);
  // Rounded down, so a pair can never round up into a pass.
  let text = `${fmt(ratio)} to 1. ${target.pass ? "Passes" : "Fails"} ${target.label[0].toLowerCase()}${target.label.slice(1)}.`;
  if (suggestion) text += ` The nearest colour that passes is ${suggestion}.`;
  return { valid: true, fg, bg, ratio, levels, target, suggestion, text };
}

function contrastSample(fg, bg) {
  const ok = parseHex(fg) && parseHex(bg);
  const r = ok ? checkContrast(fg, bg) : null;
  const label = ok ? `Sample: colour ${parseHex(fg)} on background ${parseHex(bg)}, ${fmt(r.ratio)} to 1.` : "Sample: not shown until both colours are valid hex codes.";
  return `<svg class="cc-sample" viewBox="0 0 320 110" role="img" aria-label="${esc(label)}">${
    ok
      ? `<rect x="1" y="1" width="318" height="108" rx="8" fill="${parseHex(bg)}" class="cc-frame"/><text x="20" y="46" fill="${parseHex(fg)}" font-size="16">Sample text, 16 pixels</text><text x="20" y="86" fill="${parseHex(fg)}" font-size="24" font-weight="700">Large text</text>`
      : `<rect x="1" y="1" width="318" height="108" rx="8" class="cc-frame cc-empty"/>`
  }</svg>`;
}

function contrastTable(r) {
  if (!r.valid) return `<p class="so-empty">No results until both colours are valid.</p>`;
  return `<table class="ref cc-results"><thead><tr><th scope="col">Use and level</th><th scope="col">Needs</th><th scope="col">Result</th></tr></thead><tbody>${r.levels
    .map((l) => `<tr><th scope="row">${l.label}</th><td>${l.need} to 1</td><td><span class="pf ${l.pass ? "pass" : "fail"}">${l.pass ? "✓ Pass" : "✕ Fail"}</span></td></tr>`)
    .join("")}</tbody></table>`;
}

function contrastChecker(pair) {
  const r = checkContrast(pair.fg, pair.bg, pair.use);
  return `<p class="cmp-label">From the screen</p>
      <p>Part ${Number(pair.part)}: ${esc(pair.what)}. It needs at least ${r.target.need} to 1, because it is ${pair.use === "ui" ? "a part of the screen people need to see" : "text"}.</p>
      <form class="cc-form" id="cc-form" novalidate data-use="${esc(pair.use)}">
        <div class="cc-pair"><label for="cc-fg">Colour (hex)<input id="cc-fg" type="text" autocomplete="off" spellcheck="false" value="${esc(pair.fg)}"></label><label for="cc-fg-pick">Pick the colour<input id="cc-fg-pick" type="color" value="${esc(pair.fg.toLowerCase())}"></label></div>
        <div class="cc-pair"><label for="cc-bg">Background (hex)<input id="cc-bg" type="text" autocomplete="off" spellcheck="false" value="${esc(pair.bg)}"></label><label for="cc-bg-pick">Pick the background<input id="cc-bg-pick" type="color" value="${esc(pair.bg.toLowerCase())}"></label></div>
      </form>
      <p class="so-status" id="cc-status" aria-live="polite">${esc(r.text)}</p>
      <div class="row-btns"><button type="button" class="btn" id="cc-use">Use the nearest passing colour</button><button type="button" class="btn" id="cc-reset">Reset to the screen's colours</button></div>
      <div class="figure" id="cc-figure">${contrastSample(pair.fg, pair.bg)}</div>
      <div id="cc-results">${contrastTable(r)}</div>`;
}

function wireContrast(doc, pair) {
  const $ = (id) => doc.querySelector(`#${id}`);
  const update = () => {
    const r = checkContrast($("cc-fg").value, $("cc-bg").value, pair.use);
    $("cc-status").textContent = r.text;
    $("cc-figure").innerHTML = contrastSample($("cc-fg").value, $("cc-bg").value);
    $("cc-results").innerHTML = contrastTable(r);
    $("cc-use").disabled = !r.suggestion;
    return r;
  };
  // Typing a valid hex moves the picker; the picker writes the hex.
  for (const [text, pick] of [["cc-fg", "cc-fg-pick"], ["cc-bg", "cc-bg-pick"]]) {
    $(text).addEventListener("input", () => {
      const h = parseHex($(text).value);
      if (h) $(pick).value = h.toLowerCase();
      update();
    });
    $(pick).addEventListener("input", () => {
      $(text).value = $(pick).value.toUpperCase();
      update();
    });
  }
  $("cc-use").addEventListener("click", () => {
    const r = checkContrast($("cc-fg").value, $("cc-bg").value, pair.use);
    if (!r.suggestion) return;
    $("cc-fg").value = r.suggestion;
    $("cc-fg-pick").value = r.suggestion.toLowerCase();
    update();
  });
  $("cc-reset").addEventListener("click", () => {
    $("cc-fg").value = pair.fg;
    $("cc-bg").value = pair.bg;
    $("cc-fg-pick").value = pair.fg.toLowerCase();
    $("cc-bg-pick").value = pair.bg.toLowerCase();
    update();
  });
  $("cc-form").addEventListener("submit", (e) => e.preventDefault());
  update();
}

/* ---------- course search (hub): lessons, objectives, stages and claims ---------- */

const STAGE_NAME = { warmup: "Warm-up", concrete: "Concrete", pictorial: "Pictorial", abstract: "Abstract", check: "Check" };
const SEARCH_LIMIT = 20;

/** Everything the search can find, each with a plain label and a link to the exact place. */
export function buildSearchIndex(track = TRACK_IDS[0]) {
  const out = [];
  const page = (n, hash = "") => `lesson.html?n=${n}&track=${track}${hash}`;
  for (const l of COURSE.lessons.filter((x) => x.ready)) {
    out.push({ kind: "Lesson", where: lessonLabel(l), title: l.title, text: l.framing, href: page(l.n) });
    for (const o of l.objectives) out.push({ kind: "Objective", where: `${lessonLabel(l)} · Objective ${o.id}`, title: l.title, text: o.text, href: page(l.n, "#objectives") });
    for (const s of l.stages) out.push({ kind: "Stage", where: `${lessonLabel(l)} · ${STAGE_NAME[s.kind]}`, title: s.title, text: `${STAGE_NAME[s.kind]} stage of "${l.title}".`, href: page(l.n, `#stage-${s.kind}`) });
  }
  for (const [id, c] of Object.entries(CLAIMS)) out.push({ kind: "Claim", where: `Claim · ${id}`, title: id, text: c.text, href: `#claim-${id}` });
  return out;
}

const words = (q) => [...new Set(String(q ?? "").toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])].filter((w) => w.length >= 2);
// Forgiving match: "checker", "checking" and "checks" also find "check" (usability: people type any form of a word).
const stem = (w) => (w.length > 5 ? w.replace(/(ings?|ers?|ed|es|s)$/, "") : w.length > 3 ? w.replace(/s$/, "") : w);
const has = (hay, w) => hay.includes(w) || hay.includes(stem(w));

/** Every word must appear, in any order. Matches in the title rank first. */
export function searchCourse(query, index) {
  const ws = words(query);
  if (!ws.length) return [];
  return index
    .map((e) => {
      const title = e.title.toLowerCase(), all = `${title} ${e.text.toLowerCase()}`;
      if (!ws.every((w) => has(all, w))) return null;
      const score = ws.filter((w) => has(title, w)).length * 2 + (e.kind === "Lesson" ? 1 : 0);
      return { ...e, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score);
}

/** Escape first, piece by piece, then mark the matches, so a query can never inject markup. */
export function highlight(text, query, max = 170) {
  const ws = words(query);
  let t = String(text);
  if (t.length > max && ws.length) {
    const at = Math.max(0, t.toLowerCase().indexOf(ws[0]) - 40);
    t = (at ? "…" : "") + t.slice(at, at + max).trim() + (at + max < t.length ? "…" : "");
  }
  if (!ws.length) return esc(t);
  const alts = [...new Set(ws.flatMap((w) => [w, stem(w)]))].sort((x, y) => y.length - x.length);
  const re = new RegExp(`(${alts.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "giu");
  return t.split(re).map((part, i) => (i % 2 ? `<mark>${esc(part)}</mark>` : esc(part))).join("");
}

export function searchStatus(query, results) {
  const q = String(query ?? "").trim();
  if (!q) return "Search every lesson, objective, stage and claim.";
  if (!words(q).length) return "Type at least two letters.";
  if (!results.length) return `No results for "${q}". Try fewer words, or a different spelling.`;
  const n = results.length;
  return n > SEARCH_LIMIT
    ? `${n} results for "${q}". Showing the first ${SEARCH_LIMIT}; add a word to narrow them down.`
    : `${n} result${n === 1 ? "" : "s"} for "${q}".`;
}

function searchResults(query, results) {
  return results
    .slice(0, SEARCH_LIMIT)
    // Hidden context keeps each link's name distinct from the lesson cards below, and says what it is.
    .map((r) => `<li><a href="${esc(r.href)}">${highlight(r.title, query)}<span class="sr"> (search result: ${esc(r.where)})</span></a><span class="where">${esc(r.where)}</span><p>${highlight(r.text, query)}</p></li>`)
    .join("");
}

function wireSearch(doc, track, onQuery) {
  const input = doc.querySelector("#course-search");
  const index = buildSearchIndex(track);
  const run = () => {
    const results = searchCourse(input.value, index);
    doc.querySelector("#search-status").textContent = searchStatus(input.value, results);
    doc.querySelector("#search-results").innerHTML = searchResults(input.value, results);
    onQuery?.(input.value);
  };
  input.addEventListener("input", run);
  doc.querySelector("#search-form").addEventListener("submit", (e) => e.preventDefault());
  doc.querySelector("#search-clear").addEventListener("click", () => {
    input.value = "";
    run();
    input.focus();
  });
  run();
}

/* ---------- shared pieces ---------- */

function say(lines) {
  return `<div class="say">${lines.map(([who, line]) => `<p><span class="who">${esc(who)}</span>${esc(line)}</p>`).join("")}</div>`;
}
// What the person leading the session does and says, kept apart from what learners work on.
const facil = (m, sy, w) => `<div class="facil"><h3 class="subhead">Facilitator notes</h3>${moves(m)}${say(sy)}${watch(w)}</div>`;
const moves = (list) => `<ol class="moves">${list.map((m) => `<li>${esc(m)}</li>`).join("")}</ol>`;
const watch = (text) => `<div class="watch"><b>Watch for</b>${esc(text)}</div>`;
const targets = (ids) => `<span class="targets">Objectives ${ids.map(esc).join(", ")}</span>`;

// Long pages (a lesson runs 10 to 30 screens on a phone) get a row of links to their parts (David, 2026-11-04).
const pageNav = (links) =>
  `<nav class="toc" aria-label="On this page"><p class="toc-label">On this page</p><ul>${links
    .map(([id, text]) => `<li><a href="#${id}">${esc(text)}</a></li>`)
    .join("")}</ul></nav>`;

// A first-time visitor needs to know why the choice is there (David, 2026-11-04): the legend asks a plain
// question, one line says what changes, and each option says who it means.
function trackPicker(current) {
  return `<fieldset class="tracks" aria-describedby="tracks-hint"><legend>Who is it for?</legend>
    <p class="tracks-hint" id="tracks-hint">The examples and tasks change to fit. The lesson stays the same.</p>${TRACK_IDS.map(
    (t) =>
      `<label><input type="radio" name="track" value="${t}"${t === current ? " checked" : ""}> <span class="t-text"><span class="t-name">${esc(TRACKS[t].label)}</span> <span class="t-who">${esc(TRACKS[t].short)}</span></span></label>`
  ).join("")}</fieldset>`;
}

/* ---------- hub ---------- */

// Shown with the students track: the safety protocol in brief (docs/student-safety.md has the law and sources).
const studentsNote = `<div class="facil students-note"><h3 class="subhead">Facilitator notes · Teaching students</h3>
      <p>Students may be under 13. Use only AI tools your school approves, within each tool's age limits and local law. Students never type personal details into AI tools, and nothing in this course asks them to.</p>
      <p>Lessons 10 to 12 can lead a student to tell you something. Know your safeguarding route first, and never promise to keep abuse secret. The site itself collects nothing.</p>
      <p><a href="https://github.com/davidpetry-cloud/ai-literacy-module/blob/main/docs/student-safety.md">Read the student safety protocol</a>, with the law it rests on.</p>
    </div>`;

/** Every lesson that cites each claim, in lesson order. */
export function claimLessons() {
  const out = {};
  for (const l of COURSE.lessons.filter((x) => x.ready)) {
    for (const s of l.stages) {
      const ids = [...(s.principles ?? []), s.claim, ...Object.values(s.tracks ?? {}).map((t) => (t.passage ?? t.pair ?? t.signoffs ?? t.classify ?? t.screen ?? t.thread ?? t.chat ?? t.respond ?? t.inbox ?? t.clock ?? t.requests ?? t.calls)?.claim)];
      for (const id of ids.filter(Boolean)) if (!(out[id] ??= []).includes(l.n)) out[id].push(l.n);
    }
  }
  return out;
}

/** The ledger, one collapsed group per lesson, so a reviewer can work through one lesson at a time (progressive disclosure).
 *  Each claim sits under the first lesson that uses it, and says where else it is used. */
/** Essentials first, then the numbered lessons: the same order as the hub (David, 2026-12-16). */
const ledgerOrder = () => [...essentials(), ...mainLessons()];

function claimGroups(now) {
  const uses = claimLessons();
  return ledgerOrder()
    .map((l) => {
      const ids = Object.keys(CLAIMS).filter((id) => uses[id]?.[0] === l.n);
      if (!ids.length) return "";
      const c = tally(ids.map((id) => CLAIMS[id]), now);
      const counts = ["attested", "proposed", "expired", "rejected"].filter((s) => c[s]).map((s) => `${c[s]} ${STATUS_LABEL[s].toLowerCase()}`).join(", ");
      return `<details class="claim-group" data-lesson="${l.n}" id="claims-lesson-${l.n}">
        <summary><span class="lesson-no">${esc(lessonLabel(l))}</span> <span class="cg-text"><span class="cg-title">${esc(l.title)}</span> <span class="cg-count">${ids.length} claim${ids.length === 1 ? "" : "s"}: ${counts}</span></span></summary>
        <div class="claims">${ids.map((id) => claimCard(id, now, { anchor: true, also: uses[id].slice(1) })).join("")}</div>
      </details>`;
    })
    .join("");
}

/** A link to a claim opens its group first, so the card is never hidden inside a closed one. */
function openClaimGroup(doc, hash) {
  if (!/^#claim-[a-z0-9-]+$/.test(hash ?? "")) return;
  const group = doc.querySelector(hash)?.closest("details.claim-group");
  if (group) group.open = true;
}

// The hub cards' band shapes, one family per theme (David, 2026-10-21), after Budapest: the baths' arches for
// using AI well, columns for building for people, the Parliament's spires for recognising manipulation (not
// discs, which read as letters), and the Zsolnay roof diamonds for the Essentials. Three tints of the lesson colour, light to the right. Decorative only.
const arch = (x, w, h) => `M${x} 80V${80 - h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${80 - h + w / 2}V80Z`;
const spire = (x, w, h) => `M${x} 80L${x + w / 2} ${80 - h}L${x + w} 80Z`;
const diamond = (cx) => `M${cx} 4L${cx + 20} 42L${cx} 80L${cx - 20} 42Z`;
const MOTIFS = {
  using: [arch(0, 36, 40), arch(48, 36, 58), arch(96, 36, 76)],
  building: ["M0 20H36V80H0Z", "M48 10H84V80H48Z", "M96 0H132V80H96Z"],
  manipulation: [spire(0, 36, 44), spire(48, 36, 60), spire(96, 36, 76)],
  essentials: [diamond(20), diamond(66), diamond(112)]
};
export function motif(id) {
  const paths = MOTIFS[id];
  if (!paths) return "";
  return `<svg class="motif" viewBox="0 0 132 80" aria-hidden="true" focusable="false">${paths.map((d, i) => `<path class="t${i + 1}" d="${d}"/>`).join("")}</svg>`;
}
const GO = `<span class="go" aria-hidden="true"><svg viewBox="0 0 16 16" focusable="false"><path d="M5 11L11 5M6 5H11V10"/></svg></span>`;

// The footer's mark and its two lines, as one small lockup at the top of the home and lesson pages (David,
// 2026-12-16; not the Sources page, which is already full of content). The still
// image only: moving art at the top would compete with reading. Its alt is empty because the words beside it
// carry the meaning, and the footer describes the picture in full. The words match the footer's, word for word.
export const BRAND_LINES = ["We're wired to look out for each other.", "Human by nature, kind by choice."];
export const BRAND_MARK = `<div class="brand"><img class="brand-mark" src="mark/shared-world-still.svg" width="66" height="44" alt=""><p><b>${esc(BRAND_LINES[0])}</b><br><i>${esc(BRAND_LINES[1])}</i></p></div>`;

export function renderHub(doc, { track = TRACK_IDS[0], now: clock = new Date(), query = "", onQuery } = {}) {
  const now = calendarDay(clock);
  const counts = tally(Object.values(CLAIMS), now);
  const readyCount = mainLessons().filter((l) => l.ready).length;

  doc.querySelector("#top").innerHTML = `
    ${BRAND_MARK}
    <h1>${esc(COURSE.title)}</h1>
    <p class="sub"><b>${esc(COURSE.tagline)}</b> ${esc(COURSE.framing)}</p>
    <div class="facts">
      ${readyCount === mainLessons().length ? `<span><b>${mainLessons().length}</b> lessons</span>` : `<span><b>${readyCount}</b> of ${mainLessons().length} lessons ready</span>`}
      ${essentials().length ? `<span><b>${essentials().filter((l) => l.ready).length}</b> of ${essentials().length} essentials ready</span>` : ""}
      <span><b>${COURSE.minutes}</b> minutes each</span>
      <span><b>${TRACK_IDS.length}</b> audience tracks</span>
      <span><b>${counts.attested}</b> of ${Object.keys(CLAIMS).length} claims attested</span>
      <span>Designed by <b>${esc(COURSE.author)}</b></span>
    </div>
    ${trackPicker(track)}`;

  // Cards in the Singapore Math unit-card style (David, 2026-10-20): a coloured chip and a quiet meta line, the
  // title, one line of framing, and a status. The objectives are on the lesson page itself, and in search.
  const status = (l) => (l.ready ? `<span class="status ready">Ready</span>` : `<span class="status soon">In design</span>`);
  const link = (l) => (l.ready ? `<a href="lesson.html?n=${l.n}&amp;track=${track}">${esc(l.title)}</a>` : esc(l.title));
  // A coloured band on top (David, 2026-10-21): the number large, and its theme's shapes in tints of the lesson
  // colour, so each theme also reads by shape, not by colour alone. The band is decoration: the chip says the same.
  const bandNo = (l) => (l.category === "essentials" ? l.idPrefix : String(l.n).padStart(2, "0"));
  const card = (l) => `<article class="card${l.ready ? "" : " pending"}" data-lesson="${l.n}">
      <div class="card-band" aria-hidden="true"><span class="card-num">${esc(bandNo(l))}</span>${motif(l.category === "essentials" ? "essentials" : groupOf(l)?.id)}</div>
      <div class="card-body">
        <p class="card-top"><span class="lesson-no">${esc(lessonLabel(l))}</span> <span class="meta">${l.objectives.length} objectives</span></p>
        <h3>${link(l)}</h3>
        <p>${esc(l.framing)}</p>
        <p class="card-foot">${status(l)}${l.ready ? GO : ""}</p>
      </div>
    </article>`;
  // Lessons are a numbered list of rows, not cards (David, 2026-12-16), so they read as the course in order and
  // the Essentials stay the featured cards. The number is a coloured tab in the lesson's own colour; it is
  // decoration, because the chip and the title already say it. One link per row, the title, like the cards.
  const row = (l) => `<li class="lesson-row${l.ready ? "" : " pending"}" data-lesson="${l.n}">
      <span class="row-num" aria-hidden="true">${esc(bandNo(l))}</span>
      <div class="row-main">
        <h3>${link(l)}</h3>
        <p class="row-top"><span class="lesson-no">${esc(lessonLabel(l))}</span> <span class="meta">${l.objectives.length} objectives</span></p>
        <p>${esc(l.framing)}</p>
      </div>
      <p class="row-foot">${status(l)}${l.ready ? GO : ""}</p>
    </li>`;
  // Lessons in their three themes; each theme has one colour family, and its name says it in words too.
  const lessons = GROUPS.map((g) => {
    const ls = mainLessons().filter((l) => g.lessons.includes(l.n));
    const span = ls.length > 1 ? `Lessons ${ls[0].n}–${ls[ls.length - 1].n}` : `Lesson ${ls[0].n}`;
    return `<div class="lesson-group" data-group="${g.id}"><p class="group-label"><b>${esc(g.name)}</b> <span>${span}</span></p><ol class="lesson-list">${ls.map(row).join("")}</ol></div>`;
  }).join("");
  // Essentials sit in a dark frame of their own, like the Singapore Math hub's access band: solid cards on the
  // rosette lattice, so they read as a different kind of thing from the lessons.
  const essentialCards = essentials().map((l) => card(l)).join("");

  doc.querySelector("#content").innerHTML = `
    ${pageNav([
      ["search", "Search"],
      ...(essentialCards ? [["essentials", "Essentials"]] : []),
      ["lessons", "Lessons"],
      ["built", "How it's built"],
      ["evaluation", "Evaluation"],
      ["claims", "Claims"]
    ])}
    <section class="search" id="search" aria-labelledby="search-h"><h2 id="search-h">Search the course</h2>
      <form role="search" id="search-form" class="search-form">
        <label for="course-search">Search lessons, objectives, stages and claims</label>
        <div class="search-row"><input id="course-search" type="search" autocomplete="off" spellcheck="false" value="${esc(query)}"><button type="button" class="btn" id="search-clear">Clear search</button></div>
      </form>
      <p class="so-status" id="search-status" aria-live="polite"></p>
      <ol class="search-results" id="search-results"></ol>
    </section>
    ${essentialCards ? `<section id="essentials" class="band"><div class="band-bg" aria-hidden="true"></div><h2>Essentials</h2><p class="lede">Habits anyone needs, at any point in the course.</p><div class="cards">${essentialCards}</div></section>` : ""}
    <section id="lessons"><h2>Lessons</h2><p class="lede">${esc(TRACKS[track].who)}.</p>${track === "students" ? studentsNote : ""}${lessons}</section>

    <section id="built"><h2>How it's built</h2>
      <table class="basis"><thead><tr><th>Framework</th><th>Its one job here</th></tr></thead><tbody>
        <tr><td>Backward design<br><small>Wiggins &amp; McTighe</small></td><td>Order of work: objectives first, then the evidence that shows each was met, then the activities. The test suite refuses a lesson that skips a step.</td></tr>
        <tr><td>Revised Bloom's taxonomy<br><small>Anderson &amp; Krathwohl</small></td><td>Every objective names a level and an observable verb. "Understand" and "know" are not allowed as the verb.</td></tr>
        <tr><td>Concrete → Pictorial → Abstract</td><td>Each lesson starts with a real output in the learner's hands, then a picture of what happened, then the principle.</td></tr>
        <tr><td>ARCS motivation<br><small>Keller</small></td><td>Attention, Relevance, Confidence, Satisfaction — why this matters, said differently for each track.</td></tr>
        <tr><td>Kirkpatrick evaluation</td><td>How we know it worked, at four levels (below).</td></tr>
      </tbody></table>
    </section>

    <section id="evaluation"><h2>Evaluation</h2>
      <p class="lede">Four levels, after Kirkpatrick. Each builds on the one before, from how learners react on the day to what changes for the school or team.</p>
      <ol class="eval-levels">${Object.entries(EVALUATION)
        .map(
          ([n, e]) => `<li class="lvl lvl-${n}"><h3><span class="lvl-no">Level ${n}</span> ${esc(e.name)}</h3><p class="lvl-who">${
            Number(n) < 4 ? "Built into every lesson" : "Measured by whoever adopts the course"
          }</p><p>${esc(e.how)}</p></li>`
        )
        .join("")}</ol>
    </section>

    <section id="claims"><h2>What this course claims, and who has signed it</h2>
      <p class="lede">A course on checking AI output should show which of its own claims are checked. Every factual claim below was proposed by a model and stays Proposed until a named person attests it. Attested claims lapse after two years unless re-checked.</p>
      <p class="tally">${["attested", "proposed", "expired", "rejected"].map((s) => `${statusBadge(s)} ${counts[s]}`).join(" ")}</p>
      <p class="lede">Grouped by the lesson that first uses each claim. Open a lesson to review its claims. Every source behind them is on the <a href="sources.html">Sources page</a>, in APA style.</p>
      <div class="claim-groups">${claimGroups(now)}</div>
    </section>`;

  wireSearch(doc, track, onQuery);
  doc.querySelector("#search-results").addEventListener("click", (e) => openClaimGroup(doc, e.target.closest("a")?.getAttribute("href")));
  openClaimGroup(doc, doc.defaultView?.location.hash);
}

/* ---------- sources: every source the course cites, in APA style ---------- */

const plain = (apa) => apa.replace(/\*/g, "");
/** APA orders by the first author's surname; ignore the italics markers when sorting. */
export const sortedSources = () => [...SOURCES].sort((a, b) => plain(a.apa).localeCompare(plain(b.apa), "en", { sensitivity: "base" }));
/** Escape first, then turn *marked* spans into italics, so source text can never inject markup. */
/** Mark runs of Japanese so screen readers switch voice (WCAG 3.1.2, language of parts). Takes escaped HTML. */
export const markJapanese = (h) => h.replace(/[\u3000-\u30ff\u4e00-\u9fff\uff00-\uffef]+(?:[\s・、。「」]*[\u3000-\u30ff\u4e00-\u9fff\uff00-\uffef]+)*/g, (m) => `<span lang="ja">${m}</span>`);
export const apaHtml = (apa) => markJapanese(esc(apa).replace(/\*([^*]+)\*/g, "<i>$1</i>"));
const lessonList = (ns) => labelList(ns);

const REPO = "https://github.com/davidpetry-cloud/ai-literacy-module";
// The review documents, for anyone who wants to confirm or challenge the course's evidence.
const REVIEW_DOCS = [
  ["docs/fact-check-2026-10.md", "Fact recheck, October 2026", "every lesson's evidence by field, what was fixed, and cautions"],
  ["docs/claims-review.md", "Claims review", "each claim with the source to check it against"],
  ["docs/attestation-guide.md", "Attestation guide", "how a claim is signed, rejected or re-checked"],
  ["docs/dark-triad-series.md", "Dark Triad series plan", "the research and framing behind Lessons 9–12"],
  ["docs/lesson-08-design.md", "Lesson 8 design", "the frameworks and studies behind Human-Centered AI"],
  ["docs/student-safety.md", "Student safety protocol", "children's data protection and online-safety law, and how the course follows it"],
  ["docs/security-and-privacy-checks.md", "Security and privacy checks", "what the site does with data, and how to verify it yourself"]
];

const sourceItem = (s, ctx = "") =>
  `<li><p>${apaHtml(s.apa)}${s.url ? ` <a href="${esc(s.url)}">${esc(s.url)}${ctx ? `<span class="sr"> (${ctx})</span>` : ""}</a>` : ""}</p>${ctx ? "" : `<p class="ref-tags">${lessonList([...s.lessons].sort((a, b) => a - b))}</p>`}</li>`;

export function renderSources(doc) {
  doc.querySelector("#top").innerHTML = `
    <h1>Sources</h1>
    <p class="sub">Every source this course cites, in APA style (7th edition), with the lessons that use it.</p>`;
  const list = sortedSources();
  const byLesson = ledgerOrder()
    .filter((l) => l.ready)
    .map((l) => {
      const mine = list.filter((x) => x.lessons.includes(l.n));
      const body = mine.length
        ? `<ol class="refs">${mine.map((x) => sourceItem(x, lessonLabel(l))).join("")}</ol>`
        : `<p>No outside sources. This lesson rests on its own exercises and the claims in the <a href="index.html#claims">claims ledger<span class="sr"> (${esc(lessonLabel(l))})</span></a>.</p>`;
      return `<details class="claim-group" data-lesson="${l.n}" id="sources-lesson-${l.n}">
        <summary><span class="lesson-no">${esc(lessonLabel(l))}</span> <span class="cg-text"><span class="cg-title">${esc(l.title)}</span> <span class="cg-count">${mine.length} source${mine.length === 1 ? "" : "s"}</span></span></summary>
        ${body}
      </details>`;
    })
    .join("");
  doc.querySelector("#content").innerHTML = `
    ${pageNav([["help", "Help check this course"], ["by-lesson", "Main sources by lesson"], ["all", "All sources"]])}
    <section id="help" aria-labelledby="help-h"><h2 id="help-h">Help check this course</h2>
      <p class="lede">This course teaches people to check their sources, so its own sources are open to checking. If you find a claim the evidence doesn't support, or a citation that's wrong, please say so. Every claim's status is in the <a href="index.html#claims">claims ledger</a>; a claim counts as attested only when a named person signs it.</p>
      <ul class="review-docs">${REVIEW_DOCS.map(([path, name, what]) => `<li><a href="${REPO}/blob/main/${path}">${esc(name)}</a>: ${esc(what)}.</li>`).join("")}</ul>
      <p class="lede">Specialists in psychology, criminology, education, human–computer interaction and law are especially welcome, but the evidence decides, not the title. To confirm or challenge a claim or source, <a href="${REPO}/issues/new?template=source-review.yml">fill in a review on GitHub</a>. It asks which claim or source, what you found, and the evidence. Reviews are evidence for the author; a claim is attested only when the author signs it. GitHub is for ages 13 and up; if you're under 18, ask a teacher to report it for you.</p>
    </section>
    <section id="by-lesson" aria-labelledby="by-lesson-h"><h2 id="by-lesson-h">Main sources by lesson</h2>
      <div class="claim-groups">${byLesson}</div>
    </section>
    <section id="all" aria-labelledby="all-h"><h2 id="all-h">All sources</h2>
      <p class="lede">${list.length} sources, in alphabetical order. Made-up sources planted in exercises aren't listed, because they don't exist.</p>
      <ol class="refs">${list.map((x) => sourceItem(x)).join("")}</ol>
    </section>`;
}

/* ---------- lesson ---------- */

export function renderLesson(doc, lesson, { track = TRACK_IDS[0], now: clock = new Date() } = {}) {
  const now = calendarDay(clock);
  const top = doc.querySelector("#top");
  const content = doc.querySelector("#content");
  const side = doc.querySelector("#side");
  const header = top.closest(".top");

  if (!lesson || !lesson.ready) {
    delete header.dataset.lesson;
    doc.title = `Lesson not available — ${COURSE.title}`;
    top.innerHTML = `${BRAND_MARK}<h1>Lesson not available</h1>`;
    content.innerHTML = `<p>${lesson ? `${esc(lessonLabel(lesson))} is still in design.` : "There is no lesson with that number."} <a href="index.html">Back to the course overview</a>.</p>`;
    side.innerHTML = "";
    return;
  }

  const [concrete, pictorial, abstract] = lesson.stages;
  const art = concrete.tracks[track];
  const exercise = concrete.exercise ?? "passage";
  const isPair = exercise === "prompt-pair";
  const isSignoff = exercise === "sign-offs";
  const isClassify = exercise === "classify";
  const isScreen = exercise === "screen";
  const isAudit = exercise === "audit";
  const isJudge = exercise === "judge";
  const isThread = exercise === "thread";
  const isChat = exercise === "chat";
  const isRespond = exercise === "respond";
  const isInbox = exercise === "inbox";
  const isRequests = exercise === "requests";
  const isCalls = exercise === "pause-call";
  const isClock = exercise === "crisis-clock";
  const artefact = { passage: art.passage, "prompt-pair": art.pair, "sign-offs": art.signoffs, classify: art.classify, screen: art.screen, audit: art.screen, judge: art.screen, thread: art.thread, chat: art.chat, respond: art.respond, inbox: art.inbox, requests: art.requests, "pause-call": art.calls, "crisis-clock": art.clock }[exercise];

  header.dataset.lesson = lesson.n;
  // Each lesson's tab says which lesson it is (WCAG 2.4.2, Page Titled).
  doc.title = `${lessonLabel(lesson)}: ${lesson.title} — ${COURSE.title}`;
  doc.querySelector("#back")?.setAttribute("href", `index.html?track=${track}`);
  top.innerHTML = `
    ${BRAND_MARK}
    <p class="eyebrow"><span class="lesson-no">${esc(lessonLabel(lesson))}</span> ${esc(TRACKS[track].label)}</p>
    <h1>${esc(lesson.title)}</h1>
    <p class="sub">${esc(lesson.framing)}</p>
    <div class="facts">
      <span><b>${COURSE.minutes}</b> minutes</span>
      <span><b>${lesson.objectives.length}</b> objectives</span>
      <span>Warm-up <b>${lesson.warmup.minutes}</b> · Concrete <b>${concrete.minutes}</b> · Pictorial <b>${pictorial.minutes}</b> · Abstract <b>${abstract.minutes}</b> · Check <b>${lesson.check.minutes}</b></span>
      <span>Designed by <b>${esc(COURSE.author)}</b></span>
    </div>
    ${trackPicker(track)}`;

  const provenanceNote =
    artefact.provenance === "planted"
      ? isRespond
        ? `Written by ${esc(modelName(artefact.model))}, an AI model, for this lesson. The situations and the people in them are made up.`
        : isInbox
        ? `Written by ${esc(modelName(artefact.model))}, an AI model, for this lesson. The messages, names and addresses are made up.`
        : isRequests
        ? `Written by ${esc(modelName(artefact.model))}, an AI model, for this lesson. The requests, apps and companies are made up.`
        : isCalls
        ? `Written by ${esc(modelName(artefact.model))}, an AI model, for this lesson. The calls, callers and companies are made up.`
        : isClock
        ? `Written by ${esc(modelName(artefact.model))}, an AI model, for this lesson. The city, the events, the people and the organisations are made up.`
        : isChat
        ? `Written by ${esc(modelName(artefact.model))}, an AI model, for this lesson, as if an AI tool had replied. The tool and the chat are made up.`
        : isThread
        ? `Written by ${esc(modelName(artefact.model))}, an AI model, for this lesson. The people and what happens are made up.`
        : isJudge
        ? `Written by ${esc(modelName(artefact.model))}, an AI model, for this lesson. The product, its features and its company are made up.`
        : isScreen || isAudit
        ? `Written by ${esc(modelName(artefact.model))}, an AI model, for this lesson, as if an AI had built it. The screen is made up, with problems planted on purpose.`
        : isClassify
        ? `Written by ${esc(modelName(artefact.model))}, an AI model, for this lesson. The request and the answer are made up, with mistakes planted on purpose.`
        : isSignoff
        ? `Written by ${esc(modelName(artefact.model))}, an AI model, for this lesson. The document, the people and their sign-offs are made up, with problems planted on purpose.`
        : `Written by ${esc(modelName(artefact.model))}, an AI model, for this lesson, with ${isPair ? "gaps and guesses" : "errors"} planted on purpose.`
      : `Captured from ${esc(modelName(artefact.model))}, an AI model, on ${esc(artefact.captured)}.`;
  // The question learners answer, before the items they answer it about (UX audit 2026-10, findings 4 and 7).
  // A screen or a prompt pair shows its artefact first, then the question, then the parts.
  const ask = concrete.ask ? `<h3 class="subhead">${esc(concrete.ask)}</h3>${concrete.hint ? `<p class="sense">${esc(concrete.hint)}</p>` : ""}` : "";
  const askInside = isPair || isScreen || isAudit || isJudge;
  const concreteBody = isPair
    ? pairExercise(artefact, provenanceNote, ask)
    : isSignoff
      ? signoffExercise(artefact, provenanceNote, now)
      : isScreen
        ? screenExercise(artefact, provenanceNote, principleReveal, ask)
        : isAudit
        ? screenExercise(artefact, provenanceNote, auditReveal, ask)
        : isRespond
        ? respondExercise(artefact, provenanceNote)
        : isInbox
        ? inboxExercise(artefact, provenanceNote)
        : isRequests
        ? requestsExercise(artefact, provenanceNote)
        : isCalls
        ? callsExercise(artefact, provenanceNote)
        : isClock
        ? clockExercise(artefact, provenanceNote)
        : isChat
        ? chatExercise(artefact, provenanceNote)
        : isThread
        ? threadExercise(artefact, provenanceNote)
        : isJudge
        ? screenExercise(artefact, provenanceNote, judgeReveal, ask)
        : isClassify
        ? classifyExercise(artefact, null, provenanceNote)
        : passageExercise(artefact, provenanceNote);
  const scale = pictorial.figure === "check-scale";
  const overlap = pictorial.figure === "overlap";
  // The sorter follows its figure, not the exercise: Essentials 1 and 3 both use it.
  const share = pictorial.figure === "share";
  // Essentials 4's board draws the learner's own Crisis Clock choices, so it follows the exercise's artefact.
  const board = pictorial.figure === "board";
  const pictorialBody = isPair
    ? `<div class="figure" id="compare">${promptCompare(artefact)}</div>`
    : isSignoff
      ? signoffBuilder(artefact.items, now)
      : isAudit
        ? contrastChecker(artefact.contrast)
        : isRespond
        ? planBuilder(pictorial, artefact.situations)
        : share
        ? shareSorter(pictorial)
        : board
        ? boardBuilder(artefact)
        : isRequests
        ? recoverBuilder(pictorial)
        : isChat
        ? `<div class="figure" id="grid">${gainsView(artefact)}</div>
      ${revealButton("picture")}`
        : isThread
        ? `<div class="figure" id="grid">${patternView(artefact.moments)}</div>
      ${revealButton("timeline")}`
        : isJudge
        ? `<div class="figure" id="grid">${controlView(artefact.parts)}</div>
      ${revealButton("grid")}`
        : isScreen
        ? `<div class="figure" id="grid">${fixFirstView(artefact.parts)}</div>
      ${revealButton("grid")}`
        : isClassify
        ? checklistBuilder(pictorial, artefact.items)
    : overlap
      ? overlapFigure(pictorial.overlap)
    : scale
      ? scaleFigure(artefact.uses)
      : `<div class="figure" id="grid">${confidenceView(artefact.sentences)}</div>
      ${revealButton("grid")}`;

  content.innerHTML = `
    ${lesson.support ? `<aside class="support" aria-label="Before you start"><p><b>Before you start.</b> ${esc(lesson.support)}</p></aside>` : ""}
    ${pageNav([
      ["stage-warmup", "Warm-up"],
      ["stage-concrete", "Concrete"],
      ["stage-pictorial", "Pictorial"],
      ["stage-abstract", "Abstract"],
      ["stage-check", "Check"],
      ["use-it", "Use it this week"]
    ])}
    <div class="obj" id="objectives"><p><b>By the end, learners can:</b></p><ul>${lesson.objectives
      .map((o) => `<li><span class="oid">${esc(o.id)}</span> ${esc(o.text)} <span class="bloom">${esc(o.bloom)}</span></li>`)
      .join("")}</ul><p class="legend">Boxes marked <b>Facilitator</b> are for whoever leads the session. Everything else is for learners.</p></div>

    <section class="block why"><h2>Why this matters</h2>
      <p class="relevance">${esc(lesson.arcs.relevance[track])}</p>
      <div class="facil"><h3 class="subhead">Facilitator notes</h3>
        <p><b>Open with:</b> ${esc(lesson.arcs.attention)}</p>
        <p><b>Confidence:</b> ${esc(lesson.arcs.confidence)}</p></div>
    </section>

    <section class="block w" data-stage="warmup" id="stage-warmup"><h2>Warm-up · Pre-check <span class="mins">${lesson.warmup.minutes} min</span></h2>
      <p class="sense">Record answers — they are the "before" for the post-check.</p>
      <ol class="probs">${lesson.warmup.items
        .map((i) => `<li>${esc(i.prompt)} ${targets(i.targets)}<div class="expect"><b>Facilitator · Expect</b>${esc(i.expected)}</div></li>`)
        .join("")}</ol>
    </section>

    <section class="block c" data-stage="concrete" id="stage-concrete"><h2>Concrete · ${esc(concrete.title)} <span class="mins">${concrete.minutes} min</span></h2>
      <p class="stage-meta">${targets(concrete.targets)}</p>
      <p class="context">${esc(art.context)}</p>
      ${concrete.lead ? `<p class="sense">${esc(concrete.lead)}</p>` : ""}
      ${askInside ? "" : ask}
      ${concreteBody}
      ${concrete.next ? `<p class="sense">${esc(concrete.next)}</p>` : ""}
      ${facil(concrete.moves, concrete.say, concrete.watch)}
      <div class="keyclaim"><h3 class="subhead">Is this answer key right?</h3>${claimCard(artefact.claim, now)}</div>
    </section>

    <section class="block p" data-stage="pictorial" id="stage-pictorial"><h2>Pictorial · ${esc(pictorial.title)} <span class="mins">${pictorial.minutes} min</span></h2>
      <p class="stage-meta">${targets(pictorial.targets)}</p>
      ${(pictorial.intro ?? []).map((t) => `<p class="sense">${esc(t)}</p>`).join("")}
      ${pictorialBody}
      ${facil(pictorial.moves, pictorial.say, pictorial.watch)}
      ${pictorial.claim ? `<div class="keyclaim"><h3 class="subhead">Is this answer key right?</h3>${claimCard(pictorial.claim, now)}</div>` : ""}
    </section>

    <section class="block a" data-stage="abstract" id="stage-abstract"><h2>Abstract · ${esc(abstract.title)} <span class="mins">${abstract.minutes} min</span></h2>
      <p class="stage-meta">${targets(abstract.targets)}</p>
      ${refTables(abstract.tables)}
      <div class="claims">${abstract.principles.map((id) => claimCard(id, now)).join("")}</div>
      ${facil(abstract.moves, abstract.say, abstract.watch)}
    </section>

    <section class="block w" data-stage="check" id="stage-check"><h2>Check · Post-check <span class="mins">${lesson.check.minutes} min</span></h2>
      <p class="sense">Compare with the warm-up answers, objective by objective.</p>
      <ol class="probs">${lesson.check.items
        .map((i) => `<li>${esc(i.prompt)} ${targets(i.targets)}<div class="crit"><b>Facilitator · Reteach if</b>${esc(i.crit)}</div></li>`)
        .join("")}</ol>
      <div class="exit"><b>Exit ticket</b><p>${esc(lesson.check.exit.rating)}</p><p>${esc(lesson.check.exit.open)}</p></div>
    </section>

    <section class="block transfer" id="use-it"><h2>Use it this week</h2>
      <p>${esc(lesson.transfer[track])}</p>
      <p class="sense">${esc(lesson.followUp ?? "Follow up in two weeks: bring one AI output you used and show what you checked.")}</p>
    </section>
    ${lessonNav(lesson, track)}`;

  side.innerHTML = `
    <div class="sidebox"><h2>Alignment</h2>${alignmentTable(lesson)}</div>
    <div class="sidebox"><h2>Access notes</h2>${lesson.access
      .map((a) => `<p><b>${esc(a.channel)}</b> ${esc(a.note)}</p>`)
      .join("")}</div>
    <div class="sidebox"><h2>What learners leave with</h2><p>${esc(lesson.arcs.satisfaction)}</p></div>`;

  if (isPair) wireCompare(doc, artefact);
  else if (isSignoff) wireSignoff(doc, now);
  else if (isClassify) wireChecklist(doc, pictorial, artefact.items);
  else if (isScreen) wireGrid(doc, (revealed) => fixFirstView(artefact.parts, { revealed }));
  else if (isAudit) wireContrast(doc, artefact.contrast);
  else if (isJudge) wireGrid(doc, (revealed) => controlView(artefact.parts, { revealed }));
  else if (isThread) wireGrid(doc, (revealed) => patternView(artefact.moments, { revealed }), "timeline");
  else if (isChat) wireGrid(doc, (revealed) => gainsView(artefact, { revealed }), "picture");
  else if (isRespond) wirePlan(doc, pictorial, artefact.situations);
  else if (share) wireShare(doc, pictorial);
  else if (isRequests) wireRecover(doc, pictorial);
  else if (board) wireClock(doc, artefact);
  else if (overlap) wireOverlap(doc, pictorial.overlap);
  else if (scale) wireGrid(doc, (revealed) => checkScaleView(artefact.uses, { revealed }), "scale");
  else wireGrid(doc, (revealed) => confidenceView(artefact.sentences, { revealed }));
  if (isCalls) wireCalls(doc, artefact);
}

/** Previous and next ready lessons, keeping the reader's track. The last lesson leads back to the course overview. */
export function lessonNav(lesson, track) {
  // Previous and next stay within the lesson's own category: the numbered course, or the essentials.
  const ready = COURSE.lessons.filter((l) => l.ready && (l.category ?? "") === (lesson.category ?? "")).sort((a, b) => a.n - b.n);
  const prev = [...ready].reverse().find((l) => l.n < lesson.n);
  const next = ready.find((l) => l.n > lesson.n);
  const href = (l) => `lesson.html?n=${l.n}&amp;track=${esc(track)}`;
  const back = prev ? `<a class="prev" href="${href(prev)}"><span aria-hidden="true">← </span>Previous: ${esc(lessonLabel(prev))}, ${esc(prev.title)}</a>` : "";
  const fwd = next
    ? `<a class="btn next" href="${href(next)}">Next: ${esc(lessonLabel(next))}, ${esc(next.title)}<span aria-hidden="true"> →</span></a>`
    : `<a class="btn next" href="index.html?track=${esc(track)}">Back to all lessons<span aria-hidden="true"> →</span></a>`;
  return `<nav class="lesson-nav" aria-label="Lessons">${back}${fwd}</nav>`;
}

function passageExercise(passage, provenanceNote) {
  return `<figure class="passage">
        <ol>${passage.sentences
          .map(
            (s, i) => `<li><p>${esc(s.text)}</p><details class="key"><summary>Reveal<span class="sr"> the answer for sentence ${i + 1}</span></summary><p><b class="k k-${s.key}">${KEY_LABEL[s.key]}</b> ${esc(s.note)}</p>${
              s.source ? `<p class="src">Source card: ${esc(s.source)}</p>` : ""
            }</details></li>`
          )
          .join("")}</ol>
        <figcaption>${provenanceNote}</figcaption>
      </figure>`;
}

function pairExercise(pair, provenanceNote, ask = "") {
  return `<figure class="passage pair">
        <p class="cmp-label">The request</p>
        <p class="req">“${esc(pair.vague.prompt)}”</p>
        <p class="cmp-label">What came back</p>
        <ol>${pair.vague.output.map((l) => `<li><p>${esc(l.text)}</p></li>`).join("")}</ol>
        <figcaption>${provenanceNote}</figcaption>
      </figure>
      ${ask}
      <ol class="gaps">${PARTS.map((p) => {
        const g = pair.vague.gaps[p.id];
        return `<li><p><b>${p.label}.</b> ${p.ask}</p><details class="key"><summary>Reveal<span class="sr"> the answer for ${p.label}</span></summary><p><b class="k k-${g.key}">${GAP_LABEL[g.key]}</b> ${esc(g.note)}</p></details></li>`;
      }).join("")}</ol>`;
}

// Show and hide, so a facilitator can run the activity again without reloading (user control).
// The button names what it shows: a grid, a scale, a timeline or a picture (the user's words).
export const revealLabel = (noun, shown = false) => `${shown ? "Hide" : "Show"} the finished ${noun}`;
const revealButton = (noun) => `<button type="button" class="btn" id="reveal-grid">${revealLabel(noun)}</button>`;
function wireGrid(doc, draw, noun = "grid") {
  const btn = doc.querySelector("#reveal-grid");
  let shown = false;
  btn.addEventListener("click", () => {
    const grid = doc.querySelector("#grid");
    shown = !shown;
    grid.innerHTML = draw(shown);
    btn.textContent = revealLabel(noun, shown);
    // On show, hand focus to the grid so its new description is read; on hide, stay on the button.
    if (shown) {
      grid.tabIndex = -1;
      grid.focus();
    }
  });
}

// One part at a time: pressing a part marks the lines it caused; pressing it again clears.
function wireCompare(doc, pair) {
  const buttons = [...doc.querySelectorAll(".cmp-btn")];
  for (const b of buttons) {
    b.addEventListener("click", () => {
      const active = b.getAttribute("aria-pressed") === "true" ? null : b.dataset.part;
      for (const o of buttons) o.setAttribute("aria-pressed", String(o.dataset.part === active));
      doc.querySelector("#cmp-structured").outerHTML = structuredOutput(pair, active);
      doc.querySelector("#cmp-status").textContent = compareStatus(pair, active);
    });
  }
}

function alignmentTable(lesson) {
  const rows = [
    ["Warm-up (pre)", lesson.warmup.items.flatMap((i) => i.targets)],
    ...lesson.stages.map((s) => [s.kind[0].toUpperCase() + s.kind.slice(1), s.targets]),
    ["Check (post)", lesson.check.items.flatMap((i) => i.targets)]
  ];
  return `<table class="align"><thead><tr><th scope="col">Stage</th>${lesson.objectives
    .map((o) => `<th scope="col"><span class="sr">Objective </span>${esc(o.id)}</th>`)
    .join("")}</tr></thead><tbody>${rows
    .map(
      ([name, t]) =>
        `<tr><th scope="row">${name}</th>${lesson.objectives
          .map((o) => (t.includes(o.id) ? `<td>✓<span class="sr"> taught or checked</span></td>` : `<td><span class="sr">not here</span></td>`))
          .join("")}</tr>`
    )
    .join("")}</tbody></table>`;
}

/* ---------- boot ---------- */

function readTrack(win) {
  const fromUrl = new URLSearchParams(win.location.search).get("track");
  if (TRACK_IDS.includes(fromUrl)) return fromUrl;
  try {
    const saved = win.localStorage.getItem("ai-literacy-track");
    if (TRACK_IDS.includes(saved)) return saved;
  } catch {}
  return TRACK_IDS[0];
}

// Run a page change as a View Transition (a short cross-fade) when the browser has them; otherwise the
// change is instant. The cross-fade stays with reduce motion on, because a fade doesn't travel
// (David, 2026-10-20, after Apple's guidelines); the CSS keeps it a plain fade.
export function withTransition(doc, update) {
  if (typeof doc.startViewTransition !== "function") return update();
  doc.documentElement?.classList.remove("vt-theme"); // never play the theme's circle on a track change
  doc.startViewTransition(update);
}

export function boot(doc) {
  const win = doc.defaultView;
  const page = doc.body.dataset.page;
  let track = readTrack(win);

  // The hub re-renders on a track change; keep what the learner typed in the search box (user control).
  let query = "";
  const draw = () => {
    if (page === "sources") return renderSources(doc);
    if (page === "hub") renderHub(doc, { track, query, onQuery: (q) => (query = q) });
    else renderLesson(doc, getLesson(new URLSearchParams(win.location.search).get("n")), { track });
  };

  doc.addEventListener("change", (e) => {
    if (e.target.name !== "track") return;
    track = e.target.value;
    try { win.localStorage.setItem("ai-literacy-track", track); } catch {}
    const url = new URL(win.location.href);
    url.searchParams.set("track", track);
    win.history.replaceState(null, "", url);
    withTransition(doc, () => {
      draw();
      doc.querySelector(`input[name="track"][value="${track}"]`)?.focus();
      // The whole page re-rendered around the radio. Say so, for anyone who can't see it (context; WCAG 4.1.3).
      const announce = doc.querySelector("#announce");
      if (announce) announce.textContent = `Now showing it for ${TRACKS[track].label}.`;
    });
  });

  win.addEventListener("hashchange", () => openClaimGroup(doc, win.location.hash));

  // "Back to top" shows once the header has scrolled away. It moves focus to the top too, so a keyboard
  // user carries on from there. With reduce motion on, the page jumps instead of gliding.
  const toTop = doc.querySelector(".to-top");
  const header = doc.querySelector("#page-top");
  if (toTop && header) {
    if (win.IntersectionObserver) new win.IntersectionObserver(([e]) => (toTop.hidden = e.isIntersecting)).observe(header);
    else toTop.hidden = false;
    toTop.addEventListener("click", (e) => {
      e.preventDefault();
      const still = win.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      win.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
      header.focus({ preventScroll: true });
    });
  }
  draw();
  if (page === "hub" && win.location.hash) doc.getElementById(win.location.hash.slice(1))?.scrollIntoView();
  doc.body.dataset.ready = "true";
}
