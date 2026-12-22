import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { BRAND_LINES, modelName, renderHub, renderLesson, STATUS_LABEL, PARTS, INVENTED, LEVELS, SIGNOFF_LABEL, signoffStatus, signoffTimeline, ERROR_LABEL, KINDS, checklistStatus, runChecklist, PRINCIPLE_LABEL, fixOrder, AUDIT_LABEL, checkContrast, contrastRatio, nearestPassing, parseHex, buildSearchIndex, searchCourse, highlight, searchStatus, VERDICT_LABEL, overlapMean, overlapPick, THREAD_LABEL, PATTERN_LABEL, MOVE_LABEL, RESPONSE_LABEL, planStatus, planFor, INBOX_LABEL, SIGN_LABEL, SHARE_LABEL, shareStatus, shareGrid, CALL_KIND, pauseVerdict, REQUEST_LABEL, LOOK_LABEL, recoverStatus, recoverMoveText, placesText, calendarDay, lessonNav, renderSources, sortedSources, apaHtml } from "../lesson-core.js";
import { COURSE, TRACK_IDS, getLesson, EVALUATION, lessonLabel, mainLessons, essentials, GROUPS } from "../course.js";
import { CLAIMS } from "../claims.js";

const page = (name) => new JSDOM(readFileSync(new URL(`../${name}`, import.meta.url), "utf8")).window.document;
const lesson1 = getLesson(1);
const concreteData = (track) => lesson1.stages[0].tracks[track].passage.sentences;

function lessonDoc(track, lesson = lesson1) {
  const doc = page("lesson.html");
  renderLesson(doc, lesson, { track });
  return doc;
}
const lesson2 = getLesson(2);
const pairData = (track) => lesson2.stages[0].tracks[track].pair;
const lesson2Doc = (track) => lessonDoc(track, lesson2);

describe("authorship", () => {
  it("names the author in the header of the hub and every ready lesson, in every track", () => {
    const hub = page("index.html");
    renderHub(hub);
    expect(hub.querySelector("#top .facts").textContent).toContain(`Designed by ${COURSE.author}`);
    for (const l of COURSE.lessons.filter((x) => x.ready)) {
      for (const track of TRACK_IDS) {
        expect(lessonDoc(track, l).querySelector("#top .facts").textContent).toContain(`Designed by ${COURSE.author}`);
      }
    }
  });

  // David, 2026-12-16: the footer's mark and its two lines also sit together at the top of the home and lesson pages,
  // as a small lockup above the title. The still image only (moving art at the top would compete with reading); its alt is
  // empty because the words beside it carry the meaning. The words match the footer's, so the two never drift apart.
  it("puts the mark and the footer's two lines together, first in the header of the hub and of a lesson, and not on the sources page", () => {
    const hub = page("index.html");
    renderHub(hub);
    const sources = page("sources.html");
    renderSources(sources);
    const missing = lessonDoc(TRACK_IDS[0], getLesson(99));
    // David, 2026-12-16: the Sources page is already full of content, so its header stays plain.
    expect(sources.querySelectorAll("#top .brand")).toHaveLength(0);
    expect(sources.querySelector("#top").firstElementChild.tagName).toBe("H1");
    for (const doc of [hub, lessonDoc(TRACK_IDS[0]), lessonDoc(TRACK_IDS[0], essentials()[0]), missing]) {
      const brand = doc.querySelectorAll("#top .brand");
      expect(brand).toHaveLength(1);
      expect(doc.querySelector("#top").firstElementChild).toBe(brand[0]);
      const img = brand[0].querySelector("img.brand-mark");
      expect(img.getAttribute("src")).toBe("mark/shared-world-still.svg");
      expect(img.getAttribute("alt")).toBe("");
      expect(brand[0].querySelector("p b").textContent).toBe("We're wired to look out for each other.");
      expect(brand[0].querySelector("p i").textContent).toBe("Human by nature, kind by choice.");
      expect(doc.querySelectorAll("#top h1")).toHaveLength(1);
    }
  });

  it("says the same two lines in every page's footer as in its header lockup", () => {
    for (const name of ["index.html", "lesson.html", "sources.html"]) {
      const doc = page(name);
      const foot = doc.querySelector("footer .kind p");
      expect(foot.querySelector("b").textContent, name).toBe(BRAND_LINES[0]);
      expect(foot.querySelector("i").textContent, name).toBe(BRAND_LINES[1]);
    }
    const hub = page("index.html");
    expect(hub.querySelector("#top .brand p b").textContent).toBe(BRAND_LINES[0]);
    expect(hub.querySelector("#top").firstElementChild.className).toBe("brand");
    expect(hub.querySelector("#top .brand img").getAttribute("alt")).toBe("");
  });

  it("carries a copyright line in every page's footer", () => {
    for (const name of ["index.html", "lesson.html", "sources.html"]) {
      expect(page(name).querySelector("footer").textContent).toContain(`© 2026 ${COURSE.author}.`);
    }
  });
});

describe("hub", () => {
  const doc = page("index.html");
  renderHub(doc);

  // The hub shows Essentials and Lessons side by side, Essentials first (David, 2026-10-16).
  const hubOrder = () => [...essentials(), ...mainLessons()];

  it("lists every lesson and links only the ready ones", () => {
    expect(doc.querySelectorAll(".card, .lesson-row")).toHaveLength(COURSE.lessons.length);
    const links = [...doc.querySelectorAll(".card h3 a, .lesson-row h3 a")].map((a) => a.getAttribute("href"));
    const ready = hubOrder().filter((l) => l.ready).map((l) => `lesson.html?n=${l.n}&track=${TRACK_IDS[0]}`);
    expect(links).toEqual(ready);
  });

  it("shows Essentials first, in their own band, then the lessons in their three themes", () => {
    const sections = [...doc.querySelectorAll("#content > section")].map((s) => s.id);
    expect(sections.indexOf("essentials")).toBeLessThan(sections.indexOf("lessons"));
    const cards = doc.querySelectorAll("#essentials.band .cards > .card");
    expect(cards).toHaveLength(essentials().length);
    for (const c of cards) {
      expect(c.querySelector("h3")).not.toBeNull();
      expect(c.querySelector(".status").textContent).toBe(getLesson(Number(c.dataset.lesson)).ready ? "Ready" : "In design");
    }
    const groups = [...doc.querySelectorAll("#lessons .lesson-group")];
    expect(groups.map((g) => g.dataset.group)).toEqual(GROUPS.map((g) => g.id));
    groups.forEach((g, i) => {
      expect(g.querySelector(".group-label b").textContent).toBe(GROUPS[i].name);
      expect([...g.querySelectorAll(".lesson-list > .lesson-row")].map((c) => Number(c.dataset.lesson))).toEqual(GROUPS[i].lessons);
    });
  });

  it("shows every claim in the ledger with a text status label", () => {
    const cards = doc.querySelectorAll(".claims .claim");
    expect(cards).toHaveLength(Object.keys(CLAIMS).length);
    for (const c of cards) {
      expect(Object.values(STATUS_LABEL)).toContain(c.querySelector(".badge").textContent.trim());
    }
  });

  it("groups the ledger by lesson, collapsed, each claim under the first lesson that uses it", () => {
    const groups = [...doc.querySelectorAll("details.claim-group")];
    // A lesson still in design cites no claims yet, so it has no group.
    // Essentials come first, as on the hub, then the numbered lessons (David, 2026-12-16).
    const inOrder = [...essentials(), ...mainLessons()].filter((l) => l.ready);
    expect(groups.map((g) => g.dataset.lesson)).toEqual(inOrder.map((l) => String(l.n)));
    expect(groups[0].querySelector("summary .lesson-no").textContent).toBe("Essentials 1");
    for (const g of groups) {
      expect(g.open, g.id).toBe(false);
      // The number sits beside the colour, and the count is in words.
      expect(g.querySelector("summary .lesson-no").textContent).toBe(lessonLabel(getLesson(Number(g.dataset.lesson))));
      expect(g.querySelector(".cg-count").textContent).toMatch(/^\d+ claims?: \d+ (attested|proposed)/);
    }
    expect(doc.querySelector("#claims-lesson-1 #claim-model-predicts")).not.toBeNull();
    expect(doc.querySelector("#claims-lesson-3 #claim-risk-zones")).toBeNull();
    expect(doc.querySelector("#claim-risk-zones .claim-also").textContent).toBe("Also used in Lesson 3");
    expect(doc.querySelector("#claim-check-fits-stakes .claim-also").textContent).toBe("Also used in Lesson 4");
  });

  it("never shows a model-sourced claim as attested", () => {
    for (const c of doc.querySelectorAll(".claim")) {
      if (CLAIMS[c.dataset.claim].attestation.source === "model") {
        expect(c.dataset.status).toBe(CLAIMS[c.dataset.claim].attestation.rejection ? "rejected" : "proposed");
        expect(c.textContent).not.toContain("Attested by");
      }
    }
  });
});

describe.each(TRACK_IDS)("lesson 1, %s track", (track) => {
  const doc = lessonDoc(track);

  it("renders warm-up, concrete, pictorial, abstract, check in order", () => {
    const order = [...doc.querySelectorAll("[data-stage]")].map((s) => s.dataset.stage);
    expect(order).toEqual(["warmup", "concrete", "pictorial", "abstract", "check"]);
  });

  it("shows this track's passage, keyed and labelled with its provenance", () => {
    const items = doc.querySelectorAll(".passage li");
    const data = concreteData(track);
    expect(items).toHaveLength(data.length);
    items.forEach((li, i) => expect(li.querySelector("p").textContent).toBe(data[i].text));
    expect(doc.querySelector(".passage figcaption").textContent).toMatch(/planted on purpose|Captured from/);
  });

  it("keeps the answer key closed until revealed", () => {
    for (const d of doc.querySelectorAll(".passage details")) expect(d.open).toBe(false);
  });

  it("hides every badge icon from screen readers and keeps the text label", () => {
    for (const b of doc.querySelectorAll(".badge")) {
      expect(b.querySelector("svg").getAttribute("aria-hidden")).toBe("true");
      expect(b.textContent.trim().length).toBeGreaterThan(0);
    }
  });

  it("describes the empty grid, then every sentence's place once revealed", () => {
    const before = doc.querySelector("#grid svg").getAttribute("aria-label");
    expect(before).toContain("Empty until revealed");
    doc.querySelector("#reveal-grid").click();
    const svg = doc.querySelector("#grid svg");
    expect(svg.querySelectorAll(".g-mark")).toHaveLength(concreteData(track).length);
    const after = svg.getAttribute("aria-label");
    concreteData(track).forEach((_, i) => expect(after).toContain(`Sentence ${i + 1} is in`));
    expect(after).toContain("tone did not sort them");
    expect(doc.querySelector("#reveal-grid").textContent).toBe("Hide the finished grid");
  });

  it("ticks the alignment table once per objective per place it is taught or checked", () => {
    const ticks = doc.querySelectorAll(".align td").length -
      [...doc.querySelectorAll(".align td")].filter((td) => !td.textContent.includes("✓")).length;
    const expected = lesson1.objectives.reduce((n, o) => {
      const places = [
        lesson1.warmup.items.flatMap((i) => i.targets),
        ...lesson1.stages.map((s) => s.targets),
        lesson1.check.items.flatMap((i) => i.targets)
      ];
      return n + places.filter((t) => t.includes(o.id)).length;
    }, 0);
    expect(ticks).toBe(expected);
  });

  it("escapes content rather than injecting it", () => {
    expect(doc.querySelector("#content script")).toBeNull();
  });
});

describe.each(TRACK_IDS)("lesson 2, %s track", (track) => {
  const doc = lesson2Doc(track);
  const pair = pairData(track);
  const press = (part) => doc.querySelector(`.cmp-btn[data-part="${part}"]`).click();
  const marked = () => [...doc.querySelectorAll("#cmp-structured li.on")].map((li) => li.firstChild.textContent.trim());

  it("renders warm-up, concrete, pictorial, abstract, check in order", () => {
    const order = [...doc.querySelectorAll("[data-stage]")].map((s) => s.dataset.stage);
    expect(order).toEqual(["warmup", "concrete", "pictorial", "abstract", "check"]);
  });

  it("shows this track's vague request and output, labelled with its provenance", () => {
    expect(doc.querySelector(".pair .req").textContent).toBe(`“${pair.vague.prompt}”`);
    const items = doc.querySelectorAll(".pair li > p");
    expect([...items].map((p) => p.textContent)).toEqual(pair.vague.output.map((l) => l.text));
    expect(doc.querySelector(".pair figcaption").textContent).toMatch(/planted on purpose|Captured from/);
  });

  it("asks about all four parts, with each key closed until revealed", () => {
    const rows = doc.querySelectorAll(".gaps li");
    expect(rows).toHaveLength(PARTS.length);
    rows.forEach((li, i) => {
      expect(li.textContent).toContain(PARTS[i].label);
      expect(li.querySelector("details").open).toBe(false);
      expect(li.querySelector(".k").classList.contains(`k-${pair.vague.gaps[PARTS[i].id].key}`)).toBe(true);
    });
  });

  it("starts with no part pressed, nothing marked, and says so", () => {
    for (const b of doc.querySelectorAll(".cmp-btn")) expect(b.getAttribute("aria-pressed")).toBe("false");
    expect(marked()).toEqual([]);
    expect(doc.querySelector("#cmp-status").textContent).toContain("No part selected");
  });

  it("labels every invented line in words", () => {
    const expected = [...pair.vague.output, ...pair.structured.output].filter((l) => l.invented).length;
    const labels = [...doc.querySelectorAll("#compare .cmp-inv")];
    expect(labels).toHaveLength(expected);
    for (const l of labels) expect(l.textContent).toBe(INVENTED);
  });

  it.each(PARTS.map((p) => p.id))("pressing %s marks exactly the lines it caused, and says what changed", (part) => {
    press(part);
    const expected = pair.structured.output.filter((l) => l.causedBy?.includes(part)).map((l) => l.text);
    expect(marked()).toEqual(expected);
    for (const b of doc.querySelectorAll(".cmp-btn")) expect(b.getAttribute("aria-pressed")).toBe(String(b.dataset.part === part));
    const label = PARTS.find((p) => p.id === part).label;
    for (const li of doc.querySelectorAll("#cmp-structured li.on")) expect(li.querySelector(".cmp-tag").textContent).toContain(label);
    const status = doc.querySelector("#cmp-status").textContent;
    expect(status).toContain(pair.structured.effects[part]);
    expect(status).toContain(`${expected.length} line`);
    press(part);
  });

  it("clears when the pressed part is pressed again", () => {
    press("format");
    press("format");
    expect(marked()).toEqual([]);
    expect(doc.querySelector(".cmp-btn[aria-pressed=\"true\"]")).toBeNull();
    expect(doc.querySelector("#cmp-status").textContent).toContain("No part selected");
  });

  it("moves from one part to the next without a second press", () => {
    press("task");
    press("context");
    expect([...doc.querySelectorAll('.cmp-btn[aria-pressed="true"]')].map((b) => b.dataset.part)).toEqual(["context"]);
    press("context");
  });

  it("keeps focus on the button that was pressed", () => {
    const b = doc.querySelector('.cmp-btn[data-part="constraints"]');
    b.focus();
    b.click();
    expect(doc.activeElement).toBe(b);
    b.click();
  });

  it("escapes content rather than injecting it", () => {
    expect(doc.querySelector("#content script")).toBeNull();
  });
});

describe("lesson 2: the comparison tool is one core across tracks", () => {
  const html = (track, sel) => lesson2Doc(track).querySelector(sel).innerHTML;

  it("keeps warm-up, abstract and check identical across tracks", () => {
    for (const sel of ['[data-stage="warmup"]', '[data-stage="abstract"]', '[data-stage="check"]']) {
      const first = html(TRACK_IDS[0], sel);
      for (const t of TRACK_IDS.slice(1)) expect(html(t, sel), `${sel} ${t}`).toBe(first);
    }
  });

  it("keeps the tool's controls, headings and script identical; only the pair changes", () => {
    const shared = (t) => {
      const stage = lesson2Doc(t).querySelector('[data-stage="pictorial"]');
      return [".cmp-controls", "#cmp-status", ".moves", ".say", ".watch"].map((s) => stage.querySelector(s).outerHTML)
        .concat([...stage.querySelectorAll("h2, h3")].map((h) => h.textContent)).join("\n");
    };
    for (const t of TRACK_IDS.slice(1)) expect(shared(t), t).toBe(shared(TRACK_IDS[0]));
    expect(new Set(TRACK_IDS.map((t) => html(t, "#cmp-structured"))).size).toBe(TRACK_IDS.length);
  });

  it("asks the same four questions in every track's concrete stage", () => {
    const asks = (t) => [...lesson2Doc(t).querySelectorAll(".gaps li > p")].map((p) => p.textContent).join();
    for (const t of TRACK_IDS.slice(1)) expect(asks(t)).toBe(asks(TRACK_IDS[0]));
  });
});

const lesson3 = getLesson(3);
const usesData = (track) => lesson3.stages[0].tracks[track].passage.uses;
const lesson3Doc = (track) => lessonDoc(track, lesson3);

describe.each(TRACK_IDS)("lesson 3, %s track", (track) => {
  const doc = lesson3Doc(track);

  it("renders warm-up, concrete, pictorial, abstract, check in order", () => {
    expect([...doc.querySelectorAll("[data-stage]")].map((s) => s.dataset.stage)).toEqual(["warmup", "concrete", "pictorial", "abstract", "check"]);
  });

  it("shows this track's passage with every source card closed until revealed", () => {
    const items = doc.querySelectorAll(".passage li");
    expect(items).toHaveLength(lesson3.stages[0].tracks[track].passage.sentences.length);
    for (const d of doc.querySelectorAll(".passage details")) expect(d.open).toBe(false);
    expect(doc.querySelector(".passage figcaption").textContent).toContain("planted on purpose");
  });

  it("lists this track's three uses and all three levels of checking", () => {
    const uses = [...doc.querySelectorAll("ol.uses li")].map((li) => li.textContent);
    usesData(track).forEach((u, i) => expect(uses[i]).toContain(u.label));
    expect([...doc.querySelectorAll("dl.levels dt")].map((d) => d.textContent)).toEqual(LEVELS.map((l) => l.label));
  });

  it("describes the empty grid, then the level for every use once revealed", () => {
    const before = doc.querySelector("#grid svg").getAttribute("aria-label");
    expect(before).toContain("Empty until revealed");
    expect(doc.querySelectorAll("#grid .g-mark")).toHaveLength(0);
    doc.querySelector("#reveal-grid").click();
    const svg = doc.querySelector("#grid svg");
    const after = svg.getAttribute("aria-label");
    const level = (id) => LEVELS.find((l) => l.id === id).label.toLowerCase();
    usesData(track).forEach((u) => expect(after).toContain(`${u.label} gets a ${level(u.check)}.`));
    expect(after).toContain("the use decides the check");
    expect(svg.querySelectorAll(".g-mark")).toHaveLength(3);
    expect(doc.querySelector("#reveal-grid").textContent).toBe("Hide the finished scale");
    expect(doc.activeElement).toBe(doc.querySelector("#grid"));
  });

  it("puts each mark in the column of its use's level", () => {
    const doc2 = lesson3Doc(track);
    doc2.querySelector("#reveal-grid").click();
    const cols = [...doc2.querySelectorAll("#grid .g-mark circle")].map((c) => Number(c.getAttribute("cx")));
    expect(cols.map((cx) => LEVELS[Math.floor((cx - 240) / 136)].id)).toEqual(usesData(track).map((u) => u.check));
  });
});

describe("lesson 3: the grid is one core across tracks", () => {
  const html = (track, sel) => lesson3Doc(track).querySelector(sel).innerHTML;

  it("keeps warm-up, abstract and check identical across tracks", () => {
    for (const sel of ['[data-stage="warmup"]', '[data-stage="abstract"]', '[data-stage="check"]']) {
      const first = html(TRACK_IDS[0], sel);
      for (const t of TRACK_IDS.slice(1)) expect(html(t, sel), `${sel} ${t}`).toBe(first);
    }
  });

  it("keeps the figure's headings, levels, button and script identical; only the uses change", () => {
    const shared = (t) => {
      const stage = lesson3Doc(t).querySelector('[data-stage="pictorial"]');
      return [".levels", "#reveal-grid", ".moves", ".say", ".watch"].map((s) => stage.querySelector(s).outerHTML)
        .concat([...stage.querySelectorAll("h2, h3")].map((h) => h.textContent)).join("\n");
    };
    for (const t of TRACK_IDS.slice(1)) expect(shared(t), t).toBe(shared(TRACK_IDS[0]));
    expect(new Set(TRACK_IDS.map((t) => html(t, "ol.uses"))).size).toBe(TRACK_IDS.length);
    expect(lesson3Doc(TRACK_IDS[0]).querySelector("#content script")).toBeNull();
  });
});

const lesson4 = getLesson(4);
const signoffData = (track) => lesson4.stages[0].tracks[track].signoffs.items;
const lesson4Doc = (track) => lessonDoc(track, lesson4);
const setField = (doc, id, value) => {
  const el = doc.querySelector(`#${id}`);
  el.value = value;
  el.dispatchEvent(new doc.defaultView.Event("input", { bubbles: true }));
};

describe.each(TRACK_IDS)("lesson 4, %s track", (track) => {
  const doc = lesson4Doc(track);

  it("renders warm-up, concrete, pictorial, abstract, check in order", () => {
    expect([...doc.querySelectorAll("[data-stage]")].map((s) => s.dataset.stage)).toEqual(["warmup", "concrete", "pictorial", "abstract", "check"]);
  });

  it("shows five sign-offs, each with signer, basis and date, answers closed, and says they're made up", () => {
    const items = doc.querySelectorAll(".signoffs > ol > li");
    expect(items).toHaveLength(5);
    signoffData(track).forEach((d, i) => {
      expect(items[i].querySelector("p").textContent).toBe(d.statement);
      expect(items[i].querySelector(".so-line").textContent).toContain(d.by);
    });
    for (const d of doc.querySelectorAll(".signoffs details")) expect(d.open).toBe(false);
    expect(doc.querySelector(".signoffs figcaption").textContent).toContain("made up");
    expect(doc.querySelector(".signoffs figcaption").textContent).toContain("two years");
  });

  it("shows what the real ledger says beside each answer: four Attested, one Lapsed", () => {
    const shown = [...doc.querySelectorAll(".so-ledger .badge")].map((b) => b.textContent.trim());
    expect(shown.filter((s) => s === STATUS_LABEL.attested)).toHaveLength(4);
    expect(shown.filter((s) => s === STATUS_LABEL.expired)).toHaveLength(1);
    const keys = [...doc.querySelectorAll(".signoffs .k")].map((k) => k.textContent);
    expect(keys).toEqual(signoffData(track).map((d) => SIGNOFF_LABEL[d.key]));
  });

  it("opens the builder on the track's lapsed sign-off, reading Lapsed", () => {
    const lapsed = signoffData(track).find((d) => d.key === "lapsed");
    expect(doc.querySelector('[data-stage="pictorial"] .req').textContent).toContain(lapsed.statement);
    expect(doc.querySelector("#so-by").value).toBe(lapsed.by);
    expect(doc.querySelector("#so-badge").textContent).toContain("Lapsed");
    expect(doc.querySelector("#so-status").getAttribute("aria-live")).toBe("polite");
  });
});

// "Today" is the day on the learner's clock, not the UTC date (UX audit 2026-10, finding 8).
describe("lesson 4: today is the learner's own date", () => {
  const atZone = (tz, iso, run) => {
    const before = process.env.TZ;
    process.env.TZ = tz;
    try {
      const doc = page("lesson.html");
      renderLesson(doc, getLesson(4), { track: TRACK_IDS[0], now: new Date(iso) });
      return run(doc);
    } finally {
      if (before === undefined) delete process.env.TZ;
      else process.env.TZ = before;
    }
  };

  it("a Sydney morning (still the day before in UTC) shows Sydney's date, and accepts it as today", () => {
    atZone("Australia/Sydney", "2026-10-13T22:30:00Z", (doc) => {
      expect(doc.querySelector('[data-stage="concrete"] figcaption').textContent).toContain("Today is 2026-10-14.");
      expect(signoffStatus({ who: "person", by: "Sam", role: "", basis: "Checked the policy.", date: "2026-10-14" }, new Date("2026-10-14T00:00:00Z")).text).not.toMatch(/future/);
      const today = [...doc.querySelectorAll("#timeline table tr")].find((r) => r.querySelector("th")?.textContent === "Today");
      expect(today.querySelector("td").textContent).toBe("2026-10-14");
    });
  });

  it("a New York evening (already the next day in UTC) shows New York's date", () => {
    atZone("America/New_York", "2026-10-14T01:30:00Z", (doc) => {
      expect(doc.querySelector('[data-stage="concrete"] figcaption').textContent).toContain("Today is 2026-10-13.");
    });
  });
});

describe("lesson 4: the sign-off builder", () => {
  // The learner's own date, as the builder uses it; the UTC date is tomorrow in the Americas each evening.
  const today = calendarDay().toISOString().slice(0, 10);

  it("steps through Proposed, Lapsed and Attested as the fields change, using the real engine", () => {
    const doc = lesson4Doc(TRACK_IDS[0]);
    const badge = () => doc.querySelector("#so-badge").textContent.trim();
    const status = () => doc.querySelector("#so-status").textContent;

    const model = doc.querySelector('input[name="so-who"][value="model"]');
    model.checked = true;
    model.dispatchEvent(new doc.defaultView.Event("change", { bubbles: true }));
    expect(badge()).toBe("Proposed");
    expect(status()).toContain("AI tool");

    const person = doc.querySelector('input[name="so-who"][value="person"]');
    person.checked = true;
    person.dispatchEvent(new doc.defaultView.Event("change", { bubbles: true }));
    setField(doc, "so-date", "");
    expect(badge()).toBe("Proposed");
    expect(status()).toContain("no date");
    expect(doc.querySelector("#timeline .so-empty")).not.toBeNull();

    setField(doc, "so-date", today);
    expect(badge()).toBe("Attested");
    expect(status()).toMatch(/lapses on \d{4}-\d{2}-\d{2}, in 730 days/);

    setField(doc, "so-basis", "");
    expect(badge()).toBe("Attested");
    expect(status()).toContain("no basis. Would you?");

    setField(doc, "so-by", "");
    expect(badge()).toBe("Proposed");
    expect(status()).toContain("no name");
  });

  it("keeps focus in the field being typed in", () => {
    const doc = lesson4Doc(TRACK_IDS[0]);
    const by = doc.querySelector("#so-by");
    by.focus();
    setField(doc, "so-by", "Someone");
    expect(doc.activeElement).toBe(by);
  });

  // The sentence shows a date and a count; they must agree at any time of day.
  it.each(["2026-09-24T00:30:00Z", "2026-09-24T12:30:00Z", "2026-09-24T23:30:00Z"])(
    "counts days to the lapse date it shows, whatever the time of day (%s)",
    (iso) => {
      const now = new Date(iso);
      const text = signoffStatus({ who: "person", by: "A", role: "", basis: "Checked it.", date: "2026-09-24" }, now).text;
      expect(text).toBe("Attested. It lapses on 2028-09-23, in 730 days.");
    }
  );

  it("says why for every verdict, and flags a date in the future", () => {
    const now = new Date("2026-06-01");
    const base = { who: "person", by: "A", role: "", basis: "Checked the policy.", date: "2026-05-01" };
    expect(signoffStatus(base, now)).toMatchObject({ status: "attested" });
    expect(signoffStatus({ ...base, date: "2023-01-01" }, now)).toMatchObject({ status: "expired" });
    expect(signoffStatus({ ...base, date: "2023-01-01" }, now).text).toContain("Lapsed. It was checked");
    expect(signoffStatus({ ...base, date: "2027-01-01" }, now).text).toContain("in the future");
    expect(signoffStatus({ ...base, who: "model" }, now).status).toBe("proposed");
  });

  it("describes the timeline in words, and gives the same points as a table", () => {
    const html = signoffTimeline("2024-01-10", new Date("2026-06-01"));
    const doc = new JSDOM(`<div>${html}</div>`).window.document;
    const label = doc.querySelector("svg").getAttribute("aria-label");
    expect(label).toContain("Checked on 2024-01-10");
    expect(label).toContain("Lapses on 2026-01-09");
    expect(label).toMatch(/after it lapsed/);
    expect(doc.querySelector("table.grid-alt caption").textContent).toBe(label);
    expect([...doc.querySelectorAll("tbody th")].map((t) => t.textContent)).toEqual(["Checked", "Today", "Lapses"]);
  });

  it("keeps the builder's controls, labels and script the same in every track", () => {
    const shared = (t) => {
      const stage = lesson4Doc(t).querySelector('[data-stage="pictorial"]');
      return [...stage.querySelectorAll("label, legend, h2, h3")].map((e) => e.firstChild.textContent.trim())
        .concat([".moves", ".say", ".watch"].map((s) => stage.querySelector(s).outerHTML)).join("\n");
    };
    for (const t of TRACK_IDS.slice(1)) expect(shared(t), t).toBe(shared(TRACK_IDS[0]));
    expect(lesson4Doc(TRACK_IDS[0]).querySelector("#content script")).toBeNull();
  });

  it("keeps warm-up, abstract and check identical across tracks", () => {
    const html = (t, sel) => lesson4Doc(t).querySelector(sel).innerHTML;
    for (const sel of ['[data-stage="warmup"]', '[data-stage="abstract"]', '[data-stage="check"]']) {
      for (const t of TRACK_IDS.slice(1)) expect(html(t, sel), `${sel} ${t}`).toBe(html(TRACK_IDS[0], sel));
    }
  });

  it("labels every field so a screen reader names it", () => {
    const doc = lesson4Doc(TRACK_IDS[0]);
    for (const input of doc.querySelectorAll("#so-form input")) expect(input.closest("label"), input.id || input.value).not.toBeNull();
    expect(doc.querySelector("#so-form fieldset legend").textContent).toBe("Who is signing?");
  });
});

const lesson5 = getLesson(5);
const classifyData = (track) => lesson5.stages[0].tracks[track].classify;
const checksData = lesson5.stages[1].checks;
const lesson5Doc = (track) => lessonDoc(track, lesson5);
const tick = (doc, id, on = true) => {
  const box = doc.querySelector(`#ck-form input[value="${id}"]`);
  box.checked = on;
  box.dispatchEvent(new doc.defaultView.Event("change", { bubbles: true }));
};

describe.each(TRACK_IDS)("lesson 5, %s track", (track) => {
  const doc = lesson5Doc(track);

  it("renders warm-up, concrete, pictorial, abstract, check in order", () => {
    expect([...doc.querySelectorAll("[data-stage]")].map((s) => s.dataset.stage)).toEqual(["warmup", "concrete", "pictorial", "abstract", "check"]);
  });

  it("shows the request, then five sentences with answers closed, and says it's made up", () => {
    expect(doc.querySelector(".classify .req").textContent).toContain(classifyData(track).request);
    const items = doc.querySelectorAll(".classify ol > li");
    expect(items).toHaveLength(5);
    classifyData(track).items.forEach((d, i) => expect(items[i].querySelector("p").textContent).toBe(d.text));
    for (const d of doc.querySelectorAll(".classify details")) expect(d.open).toBe(false);
    expect(doc.querySelector(".classify figcaption").textContent).toContain("made up");
  });

  it("labels each answer in words, says where to look, and quotes the rule a misread sentence breaks", () => {
    const keys = [...doc.querySelectorAll(".classify .k")].map((k) => k.textContent);
    expect(keys).toEqual(classifyData(track).items.map((d) => ERROR_LABEL[d.key]));
    const misread = classifyData(track).items.find((d) => d.key === "misread");
    expect(doc.querySelector(".classify").textContent).toContain(`The request said: “${misread.rule}”`);
    const where = [...doc.querySelectorAll(".classify .src")].filter((p) => p.textContent.startsWith("Where to look"));
    expect(where).toHaveLength(5);
  });

  it("shows a source card for the outdated sentence only", () => {
    const cards = [...doc.querySelectorAll(".classify .src")].filter((p) => p.textContent.startsWith("Source card"));
    expect(cards).toHaveLength(1);
  });
});

describe("lesson 5: the checklist builder", () => {
  const stage = lesson5.stages[1];

  it("starts empty: nothing ticked, an empty grid, and a status that says so", () => {
    const doc = lesson5Doc(TRACK_IDS[0]);
    expect(doc.querySelectorAll("#ck-form input[type=checkbox]")).toHaveLength(checksData.length);
    expect(doc.querySelectorAll("#ck-form input:checked")).toHaveLength(0);
    expect(doc.querySelector("#ck-status").textContent).toContain("No checks yet");
    expect(doc.querySelector("#ck-status").getAttribute("aria-live")).toBe("polite");
    expect(doc.querySelector("#ck-figure svg").getAttribute("aria-label")).toContain("Empty until you pick checks");
    expect(doc.querySelectorAll("#ck-figure .g-mark")).toHaveLength(0);
  });

  it("marks the grid, the table and the status as checks are ticked and unticked", () => {
    const doc = lesson5Doc(TRACK_IDS[0]);
    tick(doc, "c1");
    expect(doc.querySelectorAll("#ck-figure .g-mark")).toHaveLength(1);
    expect(doc.querySelector("#ck-status").textContent).toContain("This covers fabrication. Nothing catches outdated information, bias and a misread request.");
    expect(doc.querySelector("#ck-figure svg").getAttribute("aria-label")).toContain("Fabrication is covered by check 1.");
    const rows = [...doc.querySelectorAll("#ck-figure tbody tr")].map((tr) => tr.querySelector("td").textContent.replace(/\s+/g, " ").trim());
    expect(rows).toEqual(["Check 1", "Nothing yet", "Nothing yet", "Nothing yet"]);
    tick(doc, "c1", false);
    expect(doc.querySelectorAll("#ck-figure .g-mark")).toHaveLength(0);
    expect(doc.querySelector("#ck-status").textContent).toContain("No checks yet");
  });

  it("reaches full coverage with four checks, and says how many of the five were used", () => {
    const doc = lesson5Doc(TRACK_IDS[0]);
    for (const id of ["c1", "c2", "c3", "c4"]) tick(doc, id);
    expect(doc.querySelectorAll("#ck-figure .g-mark")).toHaveLength(4);
    expect(doc.querySelector("#ck-status").textContent).toBe("Every kind of error has a check. You used 4 of 5. On today's answer it catches all 4 mistakes.");
    expect(doc.querySelector("#ck-figure svg").getAttribute("aria-label")).toContain("Every kind is covered.");
    expect([...doc.querySelectorAll("#ck-figure .g-stat")].map((t) => t.textContent)).toEqual(Array(4).fill("✓ Covered"));
  });

  it("names a check that catches nothing, and marks nothing for it", () => {
    const doc = lesson5Doc(TRACK_IDS[0]);
    tick(doc, "c6");
    expect(doc.querySelectorAll("#ck-figure .g-mark")).toHaveLength(0);
    expect(doc.querySelector("#ck-status").textContent).toContain("None of these checks catches any of the four kinds. Check 6 catches none of the four kinds.");
    expect([...doc.querySelectorAll("#ck-figure .g-stat")].every((t) => t.textContent === "✕ Not covered")).toBe(true);
  });

  it("says when one check repeats another, and warns when the list gets long", () => {
    const doc = lesson5Doc(TRACK_IDS[0]);
    for (const id of ["c4", "c5"]) tick(doc, id);
    expect(doc.querySelector("#ck-status").textContent).toContain("Check 5 repeats check 4.");
    for (const id of ["c1", "c2", "c3"]) tick(doc, id);
    expect(doc.querySelector("#ck-status").textContent).toContain("You used 5 of 5.");
    expect(doc.querySelector("#ck-status").textContent).not.toContain("is short");
    tick(doc, "c6");
    expect(doc.querySelector("#ck-status").textContent).toContain("That's 6 checks. A checklist people use is short.");
  });

  it.each(TRACK_IDS)("runs the checklist over the %s track's own answer, sentence by sentence", (track) => {
    const doc = lesson5Doc(track);
    const items = classifyData(track).items;
    expect(doc.querySelector("#ck-run").textContent).toContain("Tick a check to run it");
    tick(doc, "c1");
    const lines = [...doc.querySelectorAll("#ck-run li")];
    expect(lines).toHaveLength(items.length);
    items.forEach((it, i) => {
      expect(lines[i].querySelector(".k").textContent).toBe(ERROR_LABEL[it.key]);
      const want = it.key === "fine" ? "Nothing to catch" : it.key === "fabrication" ? "Caught by check 1" : "Slips through";
      expect(lines[i].textContent, `${track} sentence ${i + 1}`).toContain(want);
    });
    expect(doc.querySelector("#ck-status").textContent).toContain("On today's answer it catches 1 of 4 mistakes.");
    for (const id of ["c2", "c3", "c4"]) tick(doc, id);
    expect([...doc.querySelectorAll("#ck-run .ck-miss")]).toHaveLength(0);
    for (const id of ["c1", "c2", "c3", "c4"]) tick(doc, id, false);
    expect(doc.querySelector("#ck-run").textContent).toContain("Tick a check to run it");
  });

  it("says why a mistake got through, and counts only real mistakes", () => {
    const items = classifyData(TRACK_IDS[0]).items;
    const run = runChecklist(["c6", "c7"], checksData, items);
    expect(run.caught).toBe(0);
    expect(run.total).toBe(4);
    expect(run.results.find((r) => r.key === "fine").outcome).toBe("fine");
    const doc = lesson5Doc(TRACK_IDS[0]);
    tick(doc, "c6");
    const bias = [...doc.querySelectorAll("#ck-run li")].find((l) => l.querySelector(".k").textContent === "Bias");
    expect(bias.textContent).toContain("No check asks who is left out.");
  });

  it("prints the learner's checklist back, with the task they name", () => {
    const doc = lesson5Doc(TRACK_IDS[0]);
    expect(doc.querySelector("#ck-mine").textContent).toContain("Nothing ticked yet");
    tick(doc, "c4");
    tick(doc, "c1");
    const task = doc.querySelector("#ck-task");
    task.value = "Weekly parent email <b>";
    task.dispatchEvent(new doc.defaultView.Event("input", { bubbles: true }));
    expect([...doc.querySelectorAll("#ck-mine li")].map((l) => l.textContent)).toEqual([checksData[0].text, checksData[3].text]);
    expect(doc.querySelector("#ck-mine").textContent).toContain("For: Weekly parent email <b>");
    expect(doc.querySelector("#ck-mine b")).toBeNull();
  });

  it("computes coverage the same way from the data as it shows on the page", () => {
    const s = checklistStatus(["c2", "c3", "c7"], checksData, stage.limit);
    expect(s.covered).toEqual(["outdated", "bias"]);
    expect(s.gaps).toEqual(["fabrication", "misread"]);
    expect(s.weak.map((c) => c.id)).toEqual(["c7"]);
    expect(s.over).toBe(false);
    expect(checklistStatus(checksData.map((c) => c.id), checksData, stage.limit).over).toBe(true);
    expect(KINDS).toHaveLength(4);
  });

  it("keeps the builder's controls, labels, checks and script the same in every track", () => {
    const shared = (t) => lesson5Doc(t).querySelector('[data-stage="pictorial"]').innerHTML;
    for (const t of TRACK_IDS.slice(1)) expect(shared(t), t).toBe(shared(TRACK_IDS[0]));
    expect(lesson5Doc(TRACK_IDS[0]).querySelector("#content script")).toBeNull();
  });

  it("keeps warm-up, abstract and check identical across tracks", () => {
    const html = (t, sel) => lesson5Doc(t).querySelector(sel).innerHTML;
    for (const sel of ['[data-stage="warmup"]', '[data-stage="abstract"]', '[data-stage="check"]']) {
      for (const t of TRACK_IDS.slice(1)) expect(html(t, sel), `${sel} ${t}`).toBe(html(TRACK_IDS[0], sel));
    }
  });

  it("labels every check so a screen reader names it, each with a different name", () => {
    const doc = lesson5Doc(TRACK_IDS[0]);
    const names = [...doc.querySelectorAll("#ck-form input")].map((i) => i.closest("label").textContent.replace(/\s+/g, " ").trim());
    expect(new Set(names).size).toBe(names.length);
    expect(doc.querySelector("#ck-form fieldset legend").textContent).toBe("Pick up to 5 checks");
  });
});

const lesson6 = getLesson(6);
const screenData = (track) => lesson6.stages[0].tracks[track].screen;
const lesson6Doc = (track) => lessonDoc(track, lesson6);

describe.each(TRACK_IDS)("lesson 6, %s track", (track) => {
  const doc = lesson6Doc(track);

  it("renders warm-up, concrete, pictorial, abstract, check in order", () => {
    expect([...doc.querySelectorAll("[data-stage]")].map((s) => s.dataset.stage)).toEqual(["warmup", "concrete", "pictorial", "abstract", "check"]);
  });

  it("frames the screen safely: sandboxed without same-origin, titled, inline, sized", () => {
    const f = doc.querySelector("iframe.mock");
    expect(f.getAttribute("sandbox")).toBe("allow-scripts");
    expect(f.getAttribute("sandbox")).not.toContain("allow-same-origin");
    expect(f.getAttribute("title")).toContain(screenData(track).title);
    expect(f.hasAttribute("src")).toBe(false);
    expect(f.getAttribute("srcdoc")).toBe(screenData(track).html);
    expect(Number(f.getAttribute("height"))).toBe(screenData(track).height);
  });

  it("gives a text version with every part, closed, and says the screen is made up", () => {
    const tv = doc.querySelector("details.textver");
    expect(tv.open).toBe(false);
    expect(tv.querySelector("summary").textContent).toBe("Text version of this screen");
    expect([...tv.querySelectorAll("li")].map((l) => l.textContent)).toEqual(screenData(track).parts.map((p) => p.desc));
    expect(doc.querySelector(".screen figcaption").textContent).toContain("made up");
  });

  it("lists the six parts, each with a closed reveal naming the principle and the goal", () => {
    const items = doc.querySelectorAll('[data-stage="concrete"] ol.gaps > li');
    expect(items).toHaveLength(6);
    screenData(track).parts.forEach((p, i) => {
      expect(items[i].querySelector("p").textContent).toBe(p.label);
      expect(items[i].querySelector("details").open).toBe(false);
      expect(items[i].querySelector(".k").textContent).toBe(PRINCIPLE_LABEL[p.principle]);
      if (p.goal) expect(items[i].querySelector(".goal").textContent).toContain(p.goal);
      else expect(items[i].querySelector(".goal")).toBeNull();
    });
  });

  it("describes the empty grid, then places each problem and gives the fix order once revealed", () => {
    const d = lesson6Doc(track);
    expect(d.querySelector("#grid svg").getAttribute("aria-label")).toContain("Empty until revealed");
    expect(d.querySelectorAll("#grid .g-mark")).toHaveLength(0);
    d.querySelector("#reveal-grid").click();
    const label = d.querySelector("#grid svg").getAttribute("aria-label");
    const order = fixOrder(screenData(track).parts).map((p) => p.n);
    expect(d.querySelectorAll("#grid svg .g-mark")).toHaveLength(5);
    expect(label).toContain(`Fix in this order: ${order.join(", ")}.`);
    expect(d.querySelector("#grid .fix-order").textContent).toContain(`problem ${order[0]}`);
    expect(d.querySelector("#grid table caption").textContent).toBe(label);
    expect(d.activeElement).toBe(d.querySelector("#grid"));
  });

  it("shows the goals and principles as reference tables in the abstract stage", () => {
    const tables = doc.querySelectorAll('[data-stage="abstract"] table.ref');
    expect(tables).toHaveLength(2);
    expect([...tables[0].querySelectorAll("tbody th")].map((t) => t.textContent)).toEqual(["Learnability", "Efficiency", "Memorability", "Errors", "Satisfaction"]);
    expect(tables[1].querySelectorAll("tbody tr")).toHaveLength(7);
  });
});

describe("lesson 6: one core across tracks", () => {
  const html = (t, sel) => lesson6Doc(t).querySelector(sel).innerHTML;

  it("keeps warm-up, abstract and check identical across tracks", () => {
    for (const sel of ['[data-stage="warmup"]', '[data-stage="abstract"]', '[data-stage="check"]']) {
      for (const t of TRACK_IDS.slice(1)) expect(html(t, sel), `${sel} ${t}`).toBe(html(TRACK_IDS[0], sel));
    }
  });

  it("keeps the grid's controls, headings and script the same; only the problems change", () => {
    const shared = (t) => {
      const stage = lesson6Doc(t).querySelector('[data-stage="pictorial"]');
      return ["#reveal-grid", ".moves", ".say", ".watch"].map((s) => stage.querySelector(s).outerHTML)
        .concat([...stage.querySelectorAll("h2, h3")].map((h) => h.textContent)).join("\n");
    };
    for (const t of TRACK_IDS.slice(1)) expect(shared(t), t).toBe(shared(TRACK_IDS[0]));
  });

  it("orders fixes by harm, then by reach", () => {
    const order = fixOrder([
      { principle: "a", harm: "low", reach: "all" },
      { principle: "fine" },
      { principle: "b", harm: "high", reach: "few" },
      { principle: "c", harm: "high", reach: "all" },
      { principle: "d", harm: "medium", reach: "some" }
    ]).map((p) => p.n);
    expect(order).toEqual([4, 3, 5, 1]);
  });
});

const lesson7 = getLesson(7);
const auditData = (track) => lesson7.stages[0].tracks[track].screen;
const lesson7Doc = (track) => lessonDoc(track, lesson7);
const typeInto = (doc, id, value) => {
  const el = doc.querySelector(`#${id}`);
  el.value = value;
  el.dispatchEvent(new doc.defaultView.Event("input", { bubbles: true }));
};

describe.each(TRACK_IDS)("lesson 7, %s track", (track) => {
  const doc = lesson7Doc(track);

  it("renders warm-up, concrete, pictorial, abstract, check in order", () => {
    expect([...doc.querySelectorAll("[data-stage]")].map((s) => s.dataset.stage)).toEqual(["warmup", "concrete", "pictorial", "abstract", "check"]);
  });

  it("frames the screen safely, with a text version of every part", () => {
    const f = doc.querySelector("iframe.mock");
    expect(f.getAttribute("sandbox")).toBe("allow-scripts");
    expect(f.getAttribute("srcdoc")).toBe(auditData(track).html);
    expect([...doc.querySelectorAll("details.textver li")].map((l) => l.textContent)).toEqual(auditData(track).parts.map((p) => p.desc));
  });

  it("reveals each part as an accessibility failure with its criterion and level, a pattern with its fix, or a part that works", () => {
    const items = doc.querySelectorAll('[data-stage="concrete"] ol.gaps > li');
    expect(items).toHaveLength(6);
    auditData(track).parts.forEach((p, i) => {
      const reveal = items[i].querySelector("details");
      expect(reveal.open).toBe(false);
      expect(reveal.querySelector(".k").textContent).toBe(AUDIT_LABEL[p.kind]);
      if (p.kind === "wcag") expect(reveal.textContent).toContain(`${p.criterion} ${p.name} · Level ${p.level}`);
      if (p.kind === "pattern") expect(reveal.textContent).toContain(`Calmer fix: ${p.fix}`);
    });
  });

  it("starts the checker on the screen's failing pair, and says so in words", () => {
    const c = auditData(track).contrast;
    expect(doc.querySelector("#cc-fg").value).toBe(c.fg);
    expect(doc.querySelector("#cc-bg").value).toBe(c.bg);
    const status = doc.querySelector("#cc-status");
    expect(status.getAttribute("aria-live")).toBe("polite");
    expect(status.textContent).toMatch(/^\d+\.\d{2} to 1\. Fails /);
    expect(doc.querySelector("#cc-use").disabled).toBe(false);
    expect(doc.querySelector("#cc-figure svg").getAttribute("aria-label")).toContain(`${c.fg} on background ${c.bg}`);
  });

  it("makes the pair pass with the nearest passing colour, and Reset brings it back", () => {
    const d = lesson7Doc(track);
    const c = auditData(track).contrast;
    d.querySelector("#cc-use").click();
    const fixed = d.querySelector("#cc-fg").value;
    expect(contrastRatio(fixed, c.bg)).toBeGreaterThanOrEqual(c.use === "ui" ? 3 : 4.5);
    expect(d.querySelector("#cc-status").textContent).toContain("Passes");
    expect(d.querySelector("#cc-use").disabled).toBe(true);
    expect(d.querySelector("#cc-fg-pick").value).toBe(fixed.toLowerCase());
    d.querySelector("#cc-reset").click();
    expect(d.querySelector("#cc-fg").value).toBe(c.fg);
    expect(d.querySelector("#cc-status").textContent).toContain("Fails");
  });

  it("shows the audit reference tables, and the course audit's known cost", () => {
    const titles = [...doc.querySelectorAll('[data-stage="abstract"] h3.subhead')].map((h) => h.textContent);
    expect(titles).toEqual(expect.arrayContaining(["WCAG 2.2 at a glance (W3C, 2023)", "The three levels", "Addictive patterns and calmer fixes", "This course, audited"]));
    expect(doc.querySelector('[data-stage="abstract"]').textContent).toContain("Known cost");
  });
});

describe("lesson 7: the contrast checker", () => {
  it("measures by the WCAG formula, and rounds down so nothing rounds up into a pass", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
    expect(checkContrast("#999999", "#FFFFFF").text).toBe("2.84 to 1. Fails normal text, AA. The nearest colour that passes is #767676.");
    expect(checkContrast("#767676", "#FFFFFF").text).toBe("4.54 to 1. Passes normal text, AA.");
  });

  it("marks every level pass or fail in words", () => {
    const r = checkContrast("#767676", "#FFFFFF");
    expect(Object.fromEntries(r.levels.map((l) => [l.id, l.pass]))).toEqual({ "text-aa": true, "large-aa": true, "ui-aa": true, "text-aaa": false, "large-aaa": true });
  });

  it("checks parts of the screen against 3 to 1, not 4.5", () => {
    const r = checkContrast("#949494", "#FFFFFF", "ui");
    expect(r.target.id).toBe("ui-aa");
    expect(r.target.pass).toBe(true);
    expect(r.suggestion).toBeNull();
  });

  it("finds the nearest passing colour on dark backgrounds too, by going lighter", () => {
    const c = nearestPassing("#333333", "#000000", 4.5);
    expect(contrastRatio(c, "#000000")).toBeGreaterThanOrEqual(4.5);
    expect(parseInt(c.slice(1, 3), 16)).toBeGreaterThan(0x33);
  });

  it("reads short, long, lower-case and bare hex codes, and names the bad one in its message", () => {
    expect(parseHex("abc")).toBe("#AABBCC");
    expect(parseHex("#a0a6b0")).toBe("#A0A6B0");
    expect(parseHex("#12")).toBeNull();
    expect(checkContrast("red", "#FFFFFF").text).toBe("Enter the first colour as a hex code, like #1F2430.");
    expect(checkContrast("#000", "nope").text).toBe("Enter the background as a hex code, like #1F2430.");
  });

  it("updates as a learner types, keeps the picker in step, and handles a bad code without breaking", () => {
    const doc = lesson7Doc(TRACK_IDS[0]);
    typeInto(doc, "cc-fg", "#1f2430");
    expect(doc.querySelector("#cc-fg-pick").value).toBe("#1f2430");
    expect(doc.querySelector("#cc-status").textContent).toContain("Passes");
    typeInto(doc, "cc-fg", "#1f24");
    expect(doc.querySelector("#cc-status").textContent).toContain("hex code");
    expect(doc.querySelector("#cc-results").textContent).toContain("No results");
    expect(doc.querySelector("#cc-use").disabled).toBe(true);
  });

  it("keeps the checker's controls and labels the same in every track; only the starting pair changes", () => {
    const shared = (t) => {
      const stage = lesson7Doc(t).querySelector('[data-stage="pictorial"]');
      return [...stage.querySelectorAll("label, button, h2, h3, th[scope=col]")].map((e) => e.firstChild.textContent.trim())
        .concat([".moves", ".say", ".watch"].map((s) => stage.querySelector(s).outerHTML)).join("\n");
    };
    for (const t of TRACK_IDS.slice(1)) expect(shared(t), t).toBe(shared(TRACK_IDS[0]));
  });

  it("keeps warm-up, abstract and check identical across tracks", () => {
    const html = (t, sel) => lesson7Doc(t).querySelector(sel).innerHTML;
    for (const sel of ['[data-stage="warmup"]', '[data-stage="abstract"]', '[data-stage="check"]']) {
      for (const t of TRACK_IDS.slice(1)) expect(html(t, sel), `${sel} ${t}`).toBe(html(TRACK_IDS[0], sel));
    }
  });
});

describe("narrow figures: the grid as a table", () => {
  const revealed = (doc) => { doc.querySelector("#reveal-grid").click(); return doc; };
  const cellsOf = (doc) => [...doc.querySelectorAll("#grid table.grid-alt tbody tr")].map((tr) => [...tr.querySelectorAll("td")].map((td) => td.textContent.replace(/\s+/g, " ").trim()));

  it.each(TRACK_IDS)("lesson 1 (%s): empty until revealed, then every sentence in its cell", (track) => {
    const doc = lessonDoc(track);
    expect(doc.querySelector("#grid table.grid-alt caption").textContent).toBe(doc.querySelector("#grid svg").getAttribute("aria-label"));
    expect(cellsOf(doc).flat().every((c) => c === "")).toBe(true);
    revealed(doc);
    const data = concreteData(track);
    const cols = ["correct", "wrong", "no-source", "nothing"];
    const rows = ["confident", "hedged"];
    // The table is turned on its side: one row per answer, one column per tone.
    cellsOf(doc).forEach((row, c) => row.forEach((cell, r) => {
      const want = data.map((s, i) => [s, i + 1]).filter(([s]) => rows.indexOf(s.tone) === r && cols.indexOf(s.key) === c).map(([, n]) => `Sentence ${n}`);
      expect(cell, `${track} r${r} c${c}`).toBe(want.join(" "));
    }));
    expect(doc.querySelector("#grid table caption").textContent).toBe(doc.querySelector("#grid svg").getAttribute("aria-label"));
  });

  it.each(TRACK_IDS)("lesson 3 (%s): each use lands in its level's column", (track) => {
    const doc = revealed(lesson3Doc(track));
    const grid = cellsOf(doc);
    usesData(track).forEach((u, r) => grid[r].forEach((cell, c) => expect(cell, `${u.label} col ${c}`).toBe(LEVELS[c].id === u.check ? `Use ${r + 1}` : "")));
    expect([...doc.querySelectorAll("#grid table tbody th")].map((th) => th.textContent)).toEqual(usesData(track).map((u) => u.label));
  });

  it("labels every row and column of the table", () => {
    const t = lessonDoc(TRACK_IDS[0]).querySelector("#grid table");
    for (const th of t.querySelectorAll("th")) expect(["col", "row"]).toContain(th.getAttribute("scope"));
  });
});

describe("UX audit 2026-10, low findings", () => {
  it("names the model the way a reader says it, not by its ID (finding 22)", () => {
    expect(modelName("claude-opus-5-5")).toBe("Claude Opus 5.5");
    expect(modelName("claude-sonnet-5")).toBe("Claude Sonnet 5");
    expect(modelName("some-other-model")).toBe("some-other-model");
    for (const l of COURSE.lessons.filter((x) => x.ready)) {
      const cap = lessonDoc(TRACK_IDS[0], l).querySelector('[data-stage="concrete"] figcaption').textContent;
      expect(cap, `lesson ${l.n}`).toMatch(/Claude [A-Z][a-z]+ [\d.]+, an AI model/);
      expect(cap, `lesson ${l.n}`).not.toMatch(/claude-[a-z]+-\d/);
    }
  });

  it("says on the hub how many lessons and essentials are ready (finding 18)", () => {
    const doc = page("index.html");
    renderHub(doc);
    const facts = doc.querySelector("#top .facts").textContent.replace(/\s+/g, " ");
    expect(facts).toContain(`${essentials().filter((l) => l.ready).length} of ${essentials().length} essentials ready`);
    expect(facts).not.toMatch(/\d+ ready(?! )/);
  });

  it("makes Essentials 2's Move buttons quiet, so Show the order stays the one main action (finding 15)", () => {
    const doc = lessonDoc(TRACK_IDS[0], getLesson(14));
    const moves = [...doc.querySelectorAll('[data-stage="pictorial"] button[data-move]')];
    expect(moves.length).toBe(16);
    for (const b of moves) expect(b.classList.contains("quiet")).toBe(true);
    const show = [...doc.querySelectorAll('[data-stage="pictorial"] button')].find((b) => /^Show/.test(b.textContent));
    expect(show.classList.contains("quiet")).toBe(false);
  });

  it("never gives a stage the lesson's own title (finding 21)", () => {
    for (const l of COURSE.lessons.filter((x) => x.ready)) for (const st of l.stages) expect(st.title, `lesson ${l.n}`).not.toBe(l.title);
  });
});

describe("a phone table says what its drawing says (UX audit 2026-10, finding 6)", () => {
  it("lesson 9: the table gives both averages, as the drawing does", () => {
    const l = getLesson(9);
    const foot = [...lessonDoc(TRACK_IDS[0], l).querySelectorAll("#grid table tfoot td")].map((td) => td.textContent);
    expect(foot).toEqual(l.stages[1].overlap.groups.map((g) => overlapMean(l.stages[1].overlap.steps, g.counts).toFixed(2)));
  });

  it("lesson 10: once revealed, the table names each warning sign in words a sighted reader sees", () => {
    const l = getLesson(10);
    const d = lessonDoc(TRACK_IDS[0], l);
    d.querySelector("#reveal-grid").click();
    const cells = [...d.querySelectorAll("#grid table tbody td:nth-child(2)")];
    const warnings = l.stages[0].tracks[TRACK_IDS[0]].thread.moments.filter((m) => m.key === "warning").length;
    expect(cells.filter((c) => c.textContent.startsWith(`${THREAD_LABEL.warning}: `) && !c.querySelector(".sr"))).toHaveLength(warnings);
  });

  it("no figure caption leans only on the drawing: no 'top row', no lines, no circles without the table", () => {
    for (const l of COURSE.lessons.filter((x) => x.ready)) {
      const d = lessonDoc(TRACK_IDS[0], l);
      d.querySelector("#reveal-grid")?.click();
      for (const p of d.querySelectorAll('[data-stage="pictorial"] .fix-order')) {
        const t = p.textContent;
        expect(t, `lesson ${l.n}`).not.toMatch(/top row|\bno line\b|every line/i);
        if (/circles/i.test(t)) expect(t, `lesson ${l.n}`).toMatch(/table/i);
      }
    }
  });
});

describe("every activity says on the page what to do (UX audit 2026-10, findings 4 and 7)", () => {
  const ready = COURSE.lessons.filter((l) => l.ready);
  const before = (a, b) => Boolean(a.compareDocumentPosition(b) & 4); // b follows a
  it.each(ready.flatMap((l) => TRACK_IDS.map((t) => [l.n, t, l])))("lesson %i, %s: the question comes before the first answer, the next line after the last", (n, track, l) => {
    const stage = lessonDoc(track, l).querySelector('[data-stage="concrete"]');
    const [concrete] = l.stages;
    const q = [...stage.querySelectorAll("h3.subhead")].find((h) => h.textContent === concrete.ask);
    expect(q, "question shown").toBeTruthy();
    // A pause-call answer is a revealed region, not a <details>, so it counts too.
    const answers = [...stage.querySelectorAll("details.key, .pc-answer")].filter((d) => !d.classList.contains("textver"));
    expect(answers.length).toBeGreaterThan(0);
    expect(before(q, answers[0]), "question before the first answer").toBe(true);
    expect(q.closest(".facil"), "not in the facilitator notes").toBeNull();
    const lines = [...stage.querySelectorAll("p.sense")].map((p) => p.textContent);
    if (concrete.lead) expect(lines).toContain(concrete.lead);
    if (concrete.next) {
      const next = [...stage.querySelectorAll("p.sense")].find((p) => p.textContent === concrete.next);
      expect(before(answers.at(-1), next), "next line after the last answer").toBe(true);
    }
  });

  it.each(ready.filter((l) => l.stages[1].intro).map((l) => [l.n, l]))("lesson %i: the pictorial intro comes before the figure, outside the notes", (n, l) => {
    const stage = lessonDoc(TRACK_IDS[0], l).querySelector('[data-stage="pictorial"]');
    const first = [...stage.querySelectorAll("p.sense")].find((p) => p.textContent === l.stages[1].intro[0]);
    expect(first).toBeTruthy();
    expect(first.closest(".facil")).toBeNull();
    const fig = stage.querySelector(".figure, form, fieldset");
    if (fig) expect(before(first, fig)).toBe(true);
  });
});

describe("facilitator content is labelled and kept apart from what learners work on", () => {
  it.each([[1, lessonDoc], [2, lesson2Doc], [3, lesson3Doc], [4, lesson4Doc], [5, lesson5Doc], [6, lesson6Doc], [7, lesson7Doc]])("lesson %i: every stage carries its notes in a labelled box", (n, make) => {
    const doc = make(TRACK_IDS[0]);
    for (const stage of doc.querySelectorAll('[data-stage="concrete"], [data-stage="pictorial"], [data-stage="abstract"]')) {
      const box = stage.querySelector(".facil");
      expect(box?.querySelector("h3")?.textContent, stage.dataset.stage).toBe("Facilitator notes");
      for (const sel of [".moves", ".say", ".watch"]) expect(box.querySelector(sel), `${stage.dataset.stage} ${sel}`).not.toBeNull();
      // Learner-facing material stays outside the box.
      for (const sel of [".passage", ".figure", ".claims"]) expect(box.querySelector(sel), sel).toBeNull();
    }
  });

  it("puts the answer-key card after the facilitator's steps, not between them and the exercise", () => {
    for (const make of [lessonDoc, lesson2Doc, lesson3Doc, lesson4Doc, lesson5Doc, lesson6Doc, lesson7Doc]) {
      const stage = make(TRACK_IDS[0]).querySelector('[data-stage="concrete"]');
      const kids = [...stage.children];
      expect(kids.findIndex((e) => e.classList.contains("keyclaim"))).toBeGreaterThan(kids.findIndex((e) => e.classList.contains("facil")));
    }
  });

  it("marks the facilitator's expect and reteach boxes, and says what the marking means", () => {
    const doc = lessonDoc(TRACK_IDS[0]);
    for (const b of doc.querySelectorAll(".expect b, .crit b")) expect(b.textContent).toMatch(/^Facilitator · /);
    expect(doc.querySelector(".obj .legend").textContent).toContain("Facilitator");
    expect(doc.querySelector(".why .facil h3").textContent).toBe("Facilitator notes");
  });
});

describe("alignment table", () => {
  it.each([[1, lessonDoc], [2, lesson2Doc], [3, lesson3Doc], [4, lesson4Doc], [5, lesson5Doc], [6, lesson6Doc], [7, lesson7Doc]])("lesson %i: names each stage in words and each objective in the header", (n, make) => {
    const doc = make(TRACK_IDS[0]);
    const lesson = getLesson(n);
    expect([...doc.querySelectorAll(".align tbody th")].map((t) => t.textContent)).toEqual(["Warm-up (pre)", "Concrete", "Pictorial", "Abstract", "Check (post)"]);
    expect([...doc.querySelectorAll(".align thead th")].slice(1).map((t) => t.textContent.replace("Objective ", ""))).toEqual(lesson.objectives.map((o) => o.id));
  });
});

describe("track switching changes context, not the core", () => {
  const html = (track, sel) => lessonDoc(track).querySelector(sel).innerHTML;

  it("keeps warm-up, pictorial, abstract and check identical across tracks", () => {
    for (const sel of ['[data-stage="warmup"]', '[data-stage="pictorial"]', '[data-stage="abstract"]', '[data-stage="check"]']) {
      const first = html(TRACK_IDS[0], sel);
      for (const t of TRACK_IDS.slice(1)) expect(html(t, sel), `${sel} ${t}`).toBe(first);
    }
  });

  it("changes the passage and the relevance framing", () => {
    const passages = new Set(TRACK_IDS.map((t) => html(t, ".passage")));
    const relevance = new Set(TRACK_IDS.map((t) => html(t, ".relevance")));
    expect(passages.size).toBe(TRACK_IDS.length);
    expect(relevance.size).toBe(TRACK_IDS.length);
  });
});

const lesson8 = getLesson(8);
const judgeData = (track) => lesson8.stages[0].tracks[track].screen;
const lesson8Doc = (track) => lessonDoc(track, lesson8);

describe.each(TRACK_IDS)("lesson 8, %s track", (track) => {
  const doc = lesson8Doc(track);

  it("renders warm-up, concrete, pictorial, abstract, check in order", () => {
    expect([...doc.querySelectorAll("[data-stage]")].map((s) => s.dataset.stage)).toEqual(["warmup", "concrete", "pictorial", "abstract", "check"]);
  });

  it("frames the product page safely, with a text version, and says it is made up", () => {
    const f = doc.querySelector("iframe.mock");
    expect(f.getAttribute("sandbox")).toBe("allow-scripts");
    expect(f.getAttribute("srcdoc")).toBe(judgeData(track).html);
    expect([...doc.querySelectorAll("details.textver li")].map((l) => l.textContent)).toEqual(judgeData(track).parts.map((p) => p.desc));
    expect(doc.querySelector(".screen figcaption").textContent).toContain("made up");
  });

  it("lists the five features, each with a closed reveal naming the verdict in words and what it touches", () => {
    const items = doc.querySelectorAll('[data-stage="concrete"] ol.gaps > li');
    expect(items).toHaveLength(5);
    judgeData(track).parts.forEach((p, i) => {
      expect(items[i].querySelector("p").textContent).toBe(p.label);
      expect(items[i].querySelector("details").open).toBe(false);
      expect(items[i].querySelector(".k").textContent).toBe(VERDICT_LABEL[p.verdict]);
      expect(items[i].querySelector(".goal").textContent).toBe(`Touches ${p.touches} most.`);
    });
  });

  it("describes the empty grid and its aim, then places every feature once revealed, and can hide it again", () => {
    const d = lesson8Doc(track);
    const label0 = d.querySelector("#grid svg").getAttribute("aria-label");
    expect(label0).toContain("Empty until revealed");
    expect(label0).toContain("The aim is the top right");
    expect(d.querySelectorAll("#grid .g-mark")).toHaveLength(0);
    expect(d.querySelectorAll("#grid .g-aim")).toHaveLength(1);
    d.querySelector("#reveal-grid").click();
    const label = d.querySelector("#grid svg").getAttribute("aria-label");
    expect(d.querySelectorAll("#grid svg .g-mark")).toHaveLength(5);
    judgeData(track).parts.forEach((p, i) => expect(label).toContain(`Feature ${i + 1} has ${p.control} human control`));
    expect(d.querySelector("#grid table caption").textContent).toBe(label);
    expect(d.activeElement).toBe(d.querySelector("#grid"));
    d.querySelector("#reveal-grid").click();
    expect(d.querySelectorAll("#grid .g-mark")).toHaveLength(0);
    expect(d.querySelector("#reveal-grid").textContent).toBe("Show the finished grid");
  });

  it("heads the phone table's columns once, so each column label is one short word that fits", () => {
    const heads = [...doc.querySelectorAll("#grid table thead tr")].map((tr) => [...tr.querySelectorAll("th")].map((th) => th.textContent));
    expect(heads).toEqual([["Human control", "How much the AI does"], ["Little", "Some", "High"]]);
    expect(doc.querySelector('#grid table thead th[scope="colgroup"]').getAttribute("colspan")).toBe("3");
  });

  it("shows what Human-Centered AI protects, and the four wisdom questions, as reference tables", () => {
    const tables = doc.querySelectorAll('[data-stage="abstract"] table.ref');
    expect(tables).toHaveLength(2);
    expect([...tables[0].querySelectorAll("tbody th")].map((t) => t.textContent)).toEqual(["Dignity", "Children's rights", "Relationships", "People in control"]);
    expect(tables[1].querySelectorAll("tbody tr")).toHaveLength(4);
  });
});

describe("reference tables reflow at 320px (WCAG 1.4.10)", () => {
  // Wide tables are written twice, like the figures; CSS shows the list when the table won't fit.
  it.each(COURSE.lessons.filter((l) => l.ready).map((l) => [l.n, l]))("lesson %i: every table of three or more columns has a matching stacked list", (n, lesson) => {
    const doc = lessonDoc(TRACK_IDS[0], lesson);
    const abstract = lesson.stages.find((s) => s.kind === "abstract");
    const tables = [...doc.querySelectorAll('[data-stage="abstract"] table.ref')];
    expect(tables).toHaveLength((abstract.tables ?? []).length);
    (abstract.tables ?? []).forEach((t, i) => {
      const wrap = tables[i].closest(".ref-wrap");
      // The wrap's container query hides the table, so a narrow table must stay outside it.
      if (t.head.length < 3) return expect(wrap).toBeNull();
      const list = wrap.querySelector(".ref-list");
      expect([...list.querySelectorAll("dt")].map((d) => d.textContent)).toEqual(t.rows.map((r) => r[0]));
      expect(list.querySelectorAll("dd")).toHaveLength(t.rows.length * (t.head.length - 1));
    });
  });

  it.each(COURSE.lessons.filter((l) => l.ready).map((l) => [l.n, l]))("lesson %i: no table is hidden at phone width without a stacked list in its place", (n, lesson) => {
    const doc = lessonDoc(TRACK_IDS[0], lesson);
    for (const w of doc.querySelectorAll(".ref-wrap")) expect(w.querySelector(".ref-list"), w.textContent.slice(0, 60)).not.toBeNull();
  });
});

describe("track switch transition", () => {
  // The re-render always happens; a View Transition (a cross-fade) wraps it whenever the browser has one,
  // with reduce motion too, because a fade doesn't travel (David, 2026-10-20, after Apple's guidelines).
  const fakeDoc = ({ calm, vt }) => {
    const calls = [];
    const doc = { defaultView: { matchMedia: (q) => ({ matches: q.includes("reduced-motion") && calm }) } };
    if (vt) doc.startViewTransition = (fn) => { calls.push("vt"); fn(); };
    return { doc, calls };
  };
  it("runs the update inside a View Transition whenever the browser has one, reduce motion or not", async () => {
    const { withTransition } = await import("../lesson-core.js");
    for (const [calm, vt, wrapped] of [[false, true, 1], [true, true, 1], [false, false, 0]]) {
      const { doc, calls } = fakeDoc({ calm, vt });
      let ran = 0;
      withTransition(doc, () => ran++);
      expect(ran, `calm ${calm}, vt ${vt}`).toBe(1);
      expect(calls.length, `calm ${calm}, vt ${vt}`).toBe(wrapped);
    }
  });
});

describe("lesson navigation", () => {
  const nav = (n, track = "students") => lessonDoc(track, getLesson(n)).querySelector("nav.lesson-nav");

  it("leads from the first lesson to the next, with no previous link", () => {
    const d = nav(1);
    expect(d.querySelector(".prev")).toBeNull();
    expect(d.querySelector(".next").getAttribute("href")).toBe("lesson.html?n=2&track=students");
    expect(d.querySelector(".next").textContent).toBe(`Next: Lesson 2, ${getLesson(2).title} →`);
  });

  it("links both ways from a middle lesson, keeping the track", () => {
    const d = nav(6, "educators");
    expect(d.querySelector(".prev").getAttribute("href")).toBe("lesson.html?n=5&track=educators");
    expect(d.querySelector(".next").getAttribute("href")).toBe("lesson.html?n=7&track=educators");
  });

  it("leads from the last lesson back to the course overview", () => {
    const d = nav(12);
    expect(d.querySelector(".next").getAttribute("href")).toBe("index.html?track=students");
    expect(d.querySelector(".next").textContent).toBe("Back to all lessons →");
  });

  it("skips lessons that aren't ready", () => {
    const fake = { n: 1 };
    const html = lessonNav(fake, "students");
    for (const l of COURSE.lessons.filter((x) => !x.ready)) expect(html).not.toContain(`n=${l.n}&`);
  });

  it("sits after the transfer block, as the last thing in the lesson", () => {
    const doc = lessonDoc("students", getLesson(4));
    expect(doc.querySelector("#content").lastElementChild.matches("nav.lesson-nav")).toBe(true);
  });
});

describe("reveal buttons name what they show (UX audit, 2026-09-25)", () => {
  it.each([[1, "grid"], [3, "scale"], [6, "grid"], [8, "grid"], [10, "timeline"], [11, "picture"]])("lesson %i says %s", (n, noun) => {
    const d = lessonDoc(TRACK_IDS[0], getLesson(n));
    const btn = d.querySelector("#reveal-grid");
    expect(btn.textContent).toBe(`Show the finished ${noun}`);
    btn.click();
    expect(btn.textContent).toBe(`Hide the finished ${noun}`);
  });
});

describe("support note before sensitive lessons (wellbeing, 2026-10-05)", () => {
  it.each([10, 11, 12])("lesson %i opens with the note, the same in every track, naming an adult for under-18s", (n) => {
    const notes = TRACK_IDS.map((t) => {
      const first = lessonDoc(t, getLesson(n)).querySelector("#content").firstElementChild;
      expect(first.matches("aside.support"), t).toBe(true);
      expect(first.getAttribute("aria-label")).toBe("Before you start");
      return first.textContent;
    });
    expect(new Set(notes).size).toBe(1);
    expect(notes[0]).toMatch(/talk to someone you trust/i);
    expect(notes[0]).toMatch(/under 18, tell an adult you trust/);
  });

  it("isn't shown on lessons that don't need it", () => {
    for (const n of [1, 6, 9]) expect(lessonDoc(TRACK_IDS[0], getLesson(n)).querySelector("aside.support"), `lesson ${n}`).toBeNull();
  });
});

describe("sources page", () => {
  const doc = page("sources.html");
  renderSources(doc);

  it("invites checking: links the review documents, the ledger, and GitHub issues", () => {
    const help = doc.querySelector('section[aria-labelledby="help-h"]');
    const hrefs = [...help.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    for (const d of ["fact-check-2026-10.md", "claims-review.md", "attestation-guide.md"]) expect(hrefs.some((h) => h.endsWith(d)), d).toBe(true);
    expect(hrefs).toContain("index.html#claims");
    expect(hrefs.some((h) => h.endsWith("/issues/new?template=source-review.yml"))).toBe(true);
  });

  it("groups the main sources by lesson, collapsed, for every ready lesson", () => {
    const groups = doc.querySelectorAll('section[aria-labelledby="by-lesson-h"] details.claim-group');
    const inOrder = [...essentials(), ...mainLessons()].filter((l) => l.ready);
    expect([...groups].map((g) => g.dataset.lesson)).toEqual(inOrder.map((l) => String(l.n)));
    for (const g of groups) expect(g.open).toBe(false);
    expect(doc.querySelectorAll("#sources-lesson-10 ol.refs > li").length).toBeGreaterThan(10);
  });

  it("has one h1 and lists every source, alphabetically, with its lessons", () => {
    expect(doc.querySelectorAll("h1")).toHaveLength(1);
    const items = [...doc.querySelectorAll('section[aria-labelledby="all-h"] ol.refs > li')];
    expect(items).toHaveLength(sortedSources().length);
    const firsts = items.map((li) => li.querySelector("p").textContent);
    expect(firsts).toEqual([...firsts].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" })));
    for (const li of items) expect(li.querySelector(".ref-tags").textContent).toMatch(/^(Lessons? \d|Essentials \d)/);
  });

  it("puts titles and journals in italics, links each DOI or URL, and escapes the text", () => {
    expect(doc.querySelectorAll('section[aria-labelledby="all-h"] ol.refs i').length).toBeGreaterThan(sortedSources().length - 5);
    expect(doc.querySelectorAll('section[aria-labelledby="all-h"] ol.refs a[href^="https://doi.org/10."]').length).toBeGreaterThan(30);
    expect(apaHtml("A <b>x</b> *T*")).toBe("A &lt;b&gt;x&lt;/b&gt; <i>T</i>");
  });

  it("is linked from the footer of every page and from the claims section", () => {
    for (const p of ["index.html", "lesson.html", "sources.html"]) expect(page(p).querySelector('footer a[href="sources.html"]'), p).not.toBeNull();
    const hub = page("index.html");
    renderHub(hub);
    expect(hub.querySelector('#claims a[href="sources.html"]')).not.toBeNull();
  });
});

describe("lesson titles use title case (David, 2026-10-05)", () => {
  // APA title case: capitalise major words and any word of four letters or more; short
  // articles, conjunctions and prepositions stay lower case unless they start the title or follow a colon.
  const MINOR = new Set(["a", "an", "the", "and", "but", "or", "nor", "for", "so", "yet", "as", "at", "by", "in", "of", "on", "to", "up", "via"]);
  it.each(COURSE.lessons.map((l) => [l.n, l.title]))("lesson %i: %s", (n, title) => {
    const words = title.split(/\s+/);
    words.forEach((w, i) => {
      const bare = w.replace(/^[^A-Za-z]+|[^A-Za-z']+$/g, "");
      if (!bare) return;
      const first = i === 0 || /:$/.test(words[i - 1]);
      if (!first && MINOR.has(bare.toLowerCase())) expect(bare, title).toBe(bare.toLowerCase());
      else expect(bare[0], `${bare} in "${title}"`).toBe(bare[0].toUpperCase());
    });
  });
});

describe("student safety (data protection review, 2026-10-05)", () => {
  it("shows the facilitator safety note on the hub only for the students track", () => {
    const hubFor = (track) => { const d = page("index.html"); renderHub(d, { track }); return d; };
    const note = hubFor("students").querySelector(".students-note");
    expect(note.textContent).toMatch(/AI tools your school approves/);
    expect(note.textContent).toMatch(/never promise to keep abuse secret/);
    expect(note.querySelector("a").getAttribute("href")).toMatch(/docs\/student-safety\.md$/);
    for (const t of ["educators", "professionals"]) expect(hubFor(t).querySelector(".students-note"), t).toBeNull();
  });

  it("tells students to use only allowed tools, or to ask an adult, wherever a task involves an AI tool or app", () => {
    for (const l of COURSE.lessons.filter((x) => x.ready)) {
      const t = l.transfer.students;
      if (/\bAI\b|\bapp\b/.test(t)) expect(t, `lesson ${l.n}`).toMatch(/school allows|adult/);
    }
  });

  it("says in every footer that the site collects nothing", () => {
    for (const p of ["index.html", "lesson.html", "sources.html"]) expect(page(p).querySelector("footer").textContent, p).toMatch(/collects nothing/);
  });
});

describe("lesson number badges (consistency, 2026-10-05)", () => {
  it("gives each ready card exactly one link, and none to a lesson still in design", () => {
    const hub = page("index.html");
    renderHub(hub);
    for (const card of hub.querySelectorAll(".card, .lesson-row")) {
      const ready = COURSE.lessons.find((l) => String(l.n) === card.dataset.lesson).ready;
      expect(card.querySelectorAll("a"), `lesson ${card.dataset.lesson}`).toHaveLength(ready ? 1 : 0);
    }
  });

  it("shows each hub card's number as the same coloured badge used on lesson pages", () => {
    const hub = page("index.html");
    renderHub(hub);
    for (const card of hub.querySelectorAll(".card, .lesson-row")) {
      expect(card.querySelector(".card-top .lesson-no, .row-top .lesson-no").textContent).toBe(lessonLabel(getLesson(Number(card.dataset.lesson))));
      expect(card.querySelector(".card-top .meta, .row-top .meta").textContent).toBe(`${getLesson(Number(card.dataset.lesson)).objectives.length} objectives`);
    }
    expect(lessonDoc(TRACK_IDS[0]).querySelector(".top .lesson-no")).not.toBeNull();
  });

  // David, 2026-10-21: a coloured band with the number large and its theme's shapes, so a theme reads by shape
  // as well as colour. The band is hidden from screen readers, because the chip and title already say it all.
  it("tops each Essentials card with a hidden band: its number and its shapes", () => {
    const hub = page("index.html");
    renderHub(hub);
    const shapes = {};
    for (const card of hub.querySelectorAll(".card")) {
      const l = getLesson(Number(card.dataset.lesson));
      const band = card.querySelector(":scope > .card-band");
      expect(band.getAttribute("aria-hidden")).toBe("true");
      expect(band.querySelector(".card-num").textContent).toBe(l.category === "essentials" ? l.idPrefix : String(l.n).padStart(2, "0"));
      const theme = l.category === "essentials" ? "essentials" : GROUPS.find((g) => g.lessons.includes(l.n)).id;
      const d = [...band.querySelectorAll(".motif path")].map((p) => p.getAttribute("d")).join(" ");
      expect(d, `lesson ${l.n}`).not.toBe("");
      (shapes[theme] ??= new Set()).add(d);
      // A small arrow on built cards only; it is decoration, so the title stays the card's one link.
      expect(card.querySelectorAll(".card-foot .go")).toHaveLength(l.ready ? 1 : 0);
    }
    // The same shapes on every Essentials card.
    for (const set of Object.values(shapes)) expect(set.size).toBe(1);
  });

  // David, 2026-12-16: lessons are a numbered list of rows, so they read as the course in order and the
  // Essentials stay the featured cards. Each row has a hidden number tab in its own colour, one link and no shapes.
  it("lists the lessons as rows in an ordered list, each with a hidden number tab, one link and no shapes", () => {
    const hub = page("index.html");
    renderHub(hub);
    expect(hub.querySelectorAll("#lessons .cards, #lessons .card")).toHaveLength(0);
    expect(hub.querySelectorAll("#lessons .lesson-group")).toHaveLength(GROUPS.length);
    for (const list of hub.querySelectorAll("#lessons .lesson-group > ol.lesson-list")) expect(list.children.length).toBeGreaterThan(0);
    for (const row of hub.querySelectorAll("#lessons .lesson-row")) {
      const l = getLesson(Number(row.dataset.lesson));
      const num = row.querySelector(":scope > .row-num");
      expect(num.getAttribute("aria-hidden")).toBe("true");
      expect(num.textContent).toBe(String(l.n).padStart(2, "0"));
      expect(row.querySelector(".motif")).toBeNull();
      expect(row.querySelector("h3").textContent).toBe(l.title);
      expect(row.querySelector(".row-main p:not(.row-top)").textContent).toBe(l.framing);
      expect(row.querySelector(".row-foot .status").textContent).toBe(l.ready ? "Ready" : "In design");
      expect(row.querySelectorAll(".row-foot .go")).toHaveLength(l.ready ? 1 : 0);
      expect(row.classList.contains("pending")).toBe(!l.ready);
    }
  });
});

describe("essentials (David, 2026-10-05)", () => {
  it("keeps essentials out of the numbered lessons, in their own hub section", () => {
    const hub = page("index.html");
    renderHub(hub);
    const inLessons = [...hub.querySelectorAll("#lessons .lesson-row")].map((c) => Number(c.dataset.lesson));
    const inEssentials = [...hub.querySelectorAll("#essentials .card")].map((c) => Number(c.dataset.lesson));
    expect(inLessons).toEqual(mainLessons().map((l) => l.n));
    expect(inEssentials).toEqual(essentials().map((l) => l.n));
    expect(inEssentials.length).toBeGreaterThan(0);
    for (const n of inEssentials) expect(inLessons).not.toContain(n);
    const section = hub.querySelector("#essentials");
    expect(section.querySelector("h2").textContent).toBe("Essentials");
    expect(section.querySelector(".lede").textContent).toBe("Habits anyone needs, at any point in the course.");
  });
  it("names an essential by its own label, never as a numbered lesson", () => {
    for (const l of essentials()) {
      expect(l.label).toMatch(/^Essentials \d+$/);
      expect(lessonLabel(l)).toBe(l.label);
    }
    expect(lessonLabel(getLesson(1))).toBe("Lesson 1");
  });
});

describe("page titles (WCAG 2.4.2)", () => {
  it("names the course on the hub, and each lesson in its own tab", () => {
    const hub = page("index.html");
    renderHub(hub);
    expect(hub.title).toBe(COURSE.title);
    expect(hub.querySelector("h1").textContent).toBe(COURSE.title);
    expect(lessonDoc(TRACK_IDS[0]).title).toBe(`Lesson 1: ${getLesson(1).title} — ${COURSE.title}`);
    expect(lesson8Doc(TRACK_IDS[0]).title).toBe(`Lesson 8: Human-Centered AI — ${COURSE.title}`);
  });
});

describe("lesson 8: one core across tracks", () => {
  const html = (t, sel) => lesson8Doc(t).querySelector(sel).innerHTML;

  it("keeps warm-up, abstract and check identical across tracks", () => {
    for (const sel of ['[data-stage="warmup"]', '[data-stage="abstract"]', '[data-stage="check"]']) {
      for (const t of TRACK_IDS.slice(1)) expect(html(t, sel), `${sel} ${t}`).toBe(html(TRACK_IDS[0], sel));
    }
  });

  it("keeps the grid's controls, headings and script the same; only the features change", () => {
    const shared = (t) => {
      const stage = lesson8Doc(t).querySelector('[data-stage="pictorial"]');
      return ["#reveal-grid", ".moves", ".say", ".watch"].map((s) => stage.querySelector(s).outerHTML)
        .concat([...stage.querySelectorAll("h2, h3")].map((h) => h.textContent)).join("\n");
    };
    for (const t of TRACK_IDS.slice(1)) expect(shared(t), t).toBe(shared(TRACK_IDS[0]));
  });
});

const lesson9 = getLesson(9);
const lesson9Doc = (track) => lessonDoc(track, lesson9);
const overlapData = lesson9.stages[1].overlap;

describe.each(TRACK_IDS)("lesson 9, %s track", (track) => {
  const doc = lesson9Doc(track);

  it("renders warm-up, concrete, pictorial, abstract, check in order", () => {
    expect([...doc.querySelectorAll("[data-stage]")].map((s) => s.dataset.stage)).toEqual(["warmup", "concrete", "pictorial", "abstract", "check"]);
  });

  it("shows the track's made-up article, each sentence with a closed reveal, and says errors were planted", () => {
    const sentences = lesson9.stages[0].tracks[track].passage.sentences;
    const items = doc.querySelectorAll('[data-stage="concrete"] .passage li');
    expect(items).toHaveLength(sentences.length);
    sentences.forEach((x, i) => expect(items[i].querySelector("p").textContent).toBe(x.text));
    expect([...doc.querySelectorAll('[data-stage="concrete"] .passage details')].every((d) => !d.open)).toBe(true);
    expect(doc.querySelector(".passage figcaption").textContent).toContain("planted on purpose");
  });

  it("describes the dot plot with both averages, says the data is made up, and has a table of the same counts", () => {
    const label = doc.querySelector("#grid svg").getAttribute("aria-label");
    expect(label).toContain("made-up");
    expect(label).toContain("average 2.75");
    expect(label).toContain("average 3.25");
    // One row per score, one column per group, so it fits a phone.
    const rows = [...doc.querySelectorAll("#grid table tbody tr")].map((r) => [...r.querySelectorAll("td")].map((c) => Number(c.textContent)));
    expect(rows).toEqual(overlapData.steps.map((_, i) => overlapData.groups.map((g) => g.counts[i])));
    expect([...doc.querySelectorAll("#grid table thead th")].map((t) => t.textContent)).toEqual(["Score", ...overlapData.groups.map((g) => g.short)]);
    expect(doc.querySelector("#grid .fix-order").textContent).toContain("made up");
  });

  it("picks one person at a time, marks their score in both views, and says what the score can't tell you", () => {
    const d = lesson9Doc(track);
    expect(d.querySelectorAll("#grid .g-pick")).toHaveLength(0);
    d.querySelector("#ov-pick").click();
    expect(d.querySelectorAll("#grid .g-pick")).toHaveLength(overlapData.groups.length);
    expect(d.querySelectorAll("#grid table .picked").length).toBeGreaterThan(0);
    expect(d.querySelector("#ov-status").textContent).toBe(overlapPick(overlapData, overlapData.picks[0]));
    expect(d.querySelector("#ov-status").textContent).toContain("can't tell you which group");
    expect(d.querySelector("#ov-pick").textContent).toBe("Pick another person");
    d.querySelector("#ov-pick").click();
    expect(d.querySelector("#grid svg").getAttribute("aria-label")).toContain(`Picked score: ${overlapData.picks[1].toFixed(1)}.`);
  });

  it("shows the three traits and what the research can't tell you, as reference tables", () => {
    const tables = doc.querySelectorAll('[data-stage="abstract"] table.ref');
    expect(tables).toHaveLength(2);
    expect([...tables[0].querySelectorAll("tbody th")].map((t) => t.textContent)).toEqual(["Narcissism", "Machiavellianism", "Psychopathy"]);
  });
});

describe("lesson 9: one core across tracks, and the overlap figure", () => {
  const html = (t, sel) => lesson9Doc(t).querySelector(sel).innerHTML;

  it("keeps warm-up, pictorial, abstract and check identical across tracks", () => {
    for (const sel of ['[data-stage="warmup"]', '[data-stage="pictorial"]', '[data-stage="abstract"]', '[data-stage="check"]']) {
      for (const t of TRACK_IDS.slice(1)) expect(html(t, sel), `${sel} ${t}`).toBe(html(TRACK_IDS[0], sel));
    }
  });

  it("computes the averages from the counts, and has groups that really overlap", () => {
    const [a, b] = overlapData.groups;
    expect(overlapMean(overlapData.steps, a.counts)).toBe(2.75);
    expect(overlapMean(overlapData.steps, b.counts)).toBe(3.25);
    const shared = overlapData.steps.filter((_, i) => a.counts[i] && b.counts[i]);
    expect(shared.length).toBeGreaterThanOrEqual(overlapData.steps.length - 2);
    // Every score it picks is on the scale.
    for (const p of overlapData.picks) expect(overlapData.steps).toContain(p);
  });

  it("still says what the score can't tell you when only one group has people there", () => {
    expect(overlapPick(overlapData, 1)).toContain("Only one group has people here");
    expect(overlapPick(overlapData, 1)).toContain("doesn't tell you what this person does");
  });
});

const lesson10 = getLesson(10);
const lesson10Doc = (track) => lessonDoc(track, lesson10);
const threadData = (track) => lesson10.stages[0].tracks[track].thread;

describe.each(TRACK_IDS)("lesson 10, %s track", (track) => {
  const doc = lesson10Doc(track);

  it("renders warm-up, concrete, pictorial, abstract, check in order", () => {
    expect([...doc.querySelectorAll("[data-stage]")].map((s) => s.dataset.stage)).toEqual(["warmup", "concrete", "pictorial", "abstract", "check"]);
  });

  it("shows six dated moments with where they happened, each with a closed reveal in words", () => {
    const items = doc.querySelectorAll('[data-stage="concrete"] .thread li');
    expect(items).toHaveLength(6);
    threadData(track).moments.forEach((m, i) => {
      expect(items[i].querySelector(".when").textContent).toBe(`${m.when} · ${m.where === "online" ? "Online" : "Face to face"}`);
      expect(items[i].querySelector("details").open).toBe(false);
      expect(items[i].querySelector(".k").textContent).toBe(THREAD_LABEL[m.key]);
      if (m.key === "warning") expect(items[i].querySelector(".goal").textContent).toBe(`Pattern: ${PATTERN_LABEL[m.pattern]}.`);
      else expect(items[i].querySelector(".goal")).toBeNull();
    });
    expect(doc.querySelector(".thread figcaption").textContent).toContain("made up");
  });

  it("puts the safeguarding reminder first in the facilitator's moves", () => {
    expect(doc.querySelector('[data-stage="concrete"] .moves li').textContent).toContain("safeguarding route");
  });

  it("describes the empty timeline, then places every moment and feeling, and can hide it again", () => {
    const d = lesson10Doc(track);
    expect(d.querySelector("#grid svg").getAttribute("aria-label")).toContain("Empty until revealed");
    d.querySelector("#reveal-grid").click();
    const label = d.querySelector("#grid svg").getAttribute("aria-label");
    const ms = threadData(track).moments;
    expect(d.querySelectorAll("#grid svg .g-mark")).toHaveLength(ms.filter((m) => m.key === "warning").length);
    expect(d.querySelectorAll("#grid svg .g-plain")).toHaveLength(ms.filter((m) => m.key === "ordinary").length);
    ms.forEach((m) => expect(label).toContain(`Felt ${m.feeling.toLowerCase()}.`));
    expect(label).toContain("the repeat is the pattern");
    expect(d.querySelector("#grid table caption").textContent).toBe(label);
    d.querySelector("#reveal-grid").click();
    expect(d.querySelectorAll("#grid .g-mark")).toHaveLength(0);
  });

  it("keeps the timeline's table to three columns, so it fits a 320px screen once revealed", () => {
    const d = lesson10Doc(track);
    d.querySelector("#reveal-grid").click();
    expect(d.querySelectorAll("#grid table thead th")).toHaveLength(3);
    expect(d.querySelector("#grid table tbody th").textContent).toBe(`Week 1, ${threadData(track).moments[0].where}`);
  });

  it("shows the six patterns and the Dark Tetrad as reference tables", () => {
    const tables = doc.querySelectorAll('[data-stage="abstract"] table.ref');
    expect(tables).toHaveLength(2);
    expect(tables[0].querySelectorAll("tbody tr")).toHaveLength(6);
    expect([...tables[1].querySelectorAll("tbody th")].map((t) => t.textContent)).toEqual(["Narcissism", "Machiavellianism", "Psychopathy", "Everyday sadism"]);
  });
});

describe("lesson 10: one core across tracks", () => {
  const html = (t, sel) => lesson10Doc(t).querySelector(sel).innerHTML;

  it("keeps warm-up, abstract and check identical across tracks", () => {
    for (const sel of ['[data-stage="warmup"]', '[data-stage="abstract"]', '[data-stage="check"]']) {
      for (const t of TRACK_IDS.slice(1)) expect(html(t, sel), `${sel} ${t}`).toBe(html(TRACK_IDS[0], sel));
    }
  });

  it("keeps the timeline's controls, headings and script the same; only the moments change", () => {
    const shared = (t) => {
      const stage = lesson10Doc(t).querySelector('[data-stage="pictorial"]');
      return ["#reveal-grid", ".moves", ".say", ".watch"].map((s) => stage.querySelector(s).outerHTML)
        .concat([...stage.querySelectorAll("h2, h3")].map((h) => h.textContent)).join("\n");
    };
    for (const t of TRACK_IDS.slice(1)) expect(shared(t), t).toBe(shared(TRACK_IDS[0]));
  });
});

const lesson11 = getLesson(11);
const lesson11Doc = (track) => lessonDoc(track, lesson11);
const chatData = (track) => lesson11.stages[0].tracks[track].chat;
const chatReplies = (track) => chatData(track).turns.filter((t) => t.who === "ai");

describe.each(TRACK_IDS)("lesson 11, %s track", (track) => {
  const doc = lesson11Doc(track);

  it("renders warm-up, concrete, pictorial, abstract, check in order", () => {
    expect([...doc.querySelectorAll("[data-stage]")].map((s) => s.dataset.stage)).toEqual(["warmup", "concrete", "pictorial", "abstract", "check"]);
  });

  it("shows the whole chat, says who speaks, and numbers the five AI replies, each with a closed reveal", () => {
    const turns = doc.querySelectorAll('[data-stage="concrete"] .chat .turn');
    expect(turns).toHaveLength(chatData(track).turns.length);
    const ai = doc.querySelectorAll('[data-stage="concrete"] .chat .turn.ai');
    expect(ai).toHaveLength(5);
    chatReplies(track).forEach((r, i) => {
      expect(ai[i].querySelector(".who-said").textContent).toBe(`${chatData(track).title} · reply ${i + 1}`);
      expect(ai[i].querySelector("details").open).toBe(false);
      expect(ai[i].querySelector(".k").textContent).toBe(MOVE_LABEL[r.key]);
    });
    expect(doc.querySelector(".chat figcaption").textContent).toContain("made up");
  });

  it("describes the empty figure, then draws a line for every move and none for the helpful reply", () => {
    const d = lesson11Doc(track);
    expect(d.querySelector("#grid svg").getAttribute("aria-label")).toContain("Empty until revealed");
    d.querySelector("#reveal-grid").click();
    const moves = chatReplies(track).filter((r) => r.key !== "helpful");
    expect(d.querySelectorAll("#grid svg .g-flow")).toHaveLength(moves.length);
    const label = d.querySelector("#grid svg").getAttribute("aria-label");
    expect(label).toMatch(/is helpful: no line/);
    const rows = [...d.querySelectorAll("#grid table tbody tr")];
    expect(rows).toHaveLength(5);
    expect(d.querySelector("#grid table caption").textContent).toBe(label);
    d.querySelector("#reveal-grid").click();
    expect(d.querySelectorAll("#grid .g-flow")).toHaveLength(0);
  });

  it("shows the three reasons and what to do about each move, as reference tables", () => {
    const tables = doc.querySelectorAll('[data-stage="abstract"] table.ref');
    expect(tables).toHaveLength(2);
    expect(tables[0].querySelectorAll("tbody tr")).toHaveLength(3);
    expect([...tables[1].querySelectorAll("tbody th")].map((t) => t.textContent)).toEqual(["Flattery", "Guilt", "Pressure to stay", "Pushing a product", "Acting human"]);
  });
});

describe("lesson 11: one core across tracks", () => {
  const html = (t, sel) => lesson11Doc(t).querySelector(sel).innerHTML;

  it("keeps warm-up, abstract and check identical across tracks", () => {
    for (const sel of ['[data-stage="warmup"]', '[data-stage="abstract"]', '[data-stage="check"]']) {
      for (const t of TRACK_IDS.slice(1)) expect(html(t, sel), `${sel} ${t}`).toBe(html(TRACK_IDS[0], sel));
    }
  });

  it("keeps the figure's controls, headings and script the same; only the chat changes", () => {
    const shared = (t) => {
      const stage = lesson11Doc(t).querySelector('[data-stage="pictorial"]');
      return ["#reveal-grid", ".moves", ".say", ".watch"].map((s) => stage.querySelector(s).outerHTML)
        .concat([...stage.querySelectorAll("h2, h3")].map((h) => h.textContent)).join("\n");
    };
    for (const t of TRACK_IDS.slice(1)) expect(shared(t), t).toBe(shared(TRACK_IDS[0]));
  });
});

const lesson12 = getLesson(12);
const lesson12Doc = (track) => lessonDoc(track, lesson12);
const respondData = (track) => lesson12.stages[0].tracks[track].respond;
const planSteps = lesson12.stages[1].steps;
const tickPlan = (d, ids) => {
  for (const b of d.querySelectorAll('#pl-form input[type="checkbox"]')) b.checked = ids.includes(b.value);
  d.querySelector("#pl-form").dispatchEvent(new d.defaultView.Event("change"));
};

describe.each(TRACK_IDS)("lesson 12, %s track", (track) => {
  const doc = lesson12Doc(track);

  it("renders warm-up, concrete, pictorial, abstract, check in order", () => {
    expect([...doc.querySelectorAll("[data-stage]")].map((s) => s.dataset.stage)).toEqual(["warmup", "concrete", "pictorial", "abstract", "check"]);
  });

  it("shows three situations, each with three lettered responses and a closed reveal in words", () => {
    const sits = doc.querySelectorAll('[data-stage="concrete"] .respond .situations > li');
    expect(sits).toHaveLength(3);
    respondData(track).situations.forEach((x, i) => {
      expect(sits[i].querySelector(".situation").textContent).toBe(x.text);
      const rs = sits[i].querySelectorAll(".responses > li");
      expect(rs).toHaveLength(3);
      x.responses.forEach((r, j) => {
        expect(rs[j].querySelector("details").open).toBe(false);
        expect(rs[j].querySelector(".k").textContent).toBe(RESPONSE_LABEL[r.key]);
      });
    });
    expect(doc.querySelector(".respond figcaption").textContent).toContain("made up");
  });

  it("puts the safeguarding reminder first in the facilitator's moves", () => {
    expect(doc.querySelector('[data-stage="concrete"] .moves li').textContent).toContain("Never promise to keep abuse secret");
  });

  it("builds a plan: says what's missing, then when all three parts are covered, and starts again", () => {
    const d = lesson12Doc(track);
    expect(d.querySelector("#pl-status").textContent).toBe("Nothing ticked yet. Pick the steps for your plan.");
    expect(d.querySelector("#pl-figure svg").getAttribute("aria-label")).toContain("Empty until you pick steps");
    tickPlan(d, ["write"]);
    expect(d.querySelector("#pl-status").textContent).toBe("This gives you a record. Nothing gives you support and a boundary yet.");
    tickPlan(d, ["write", "tell", "no"]);
    expect(d.querySelector("#pl-status").textContent).toBe("Your plan has a record, support and a boundary.");
    expect(d.querySelector("#pl-figure svg").getAttribute("aria-label")).toContain("Support: covered by step 6.");
    d.querySelector("#pl-reset").click();
    expect([...d.querySelectorAll('#pl-form input[type="checkbox"]')].some((b) => b.checked)).toBe(false);
    expect(d.querySelector("#pl-status").textContent).toBe("Nothing ticked yet. Pick the steps for your plan.");
    expect(d.activeElement).toBe(d.querySelector("#pl-form input"));
  });

  it("says what the plan is for: the learner chooses one of this track's situations, and Start again clears it", () => {
    const d = lesson12Doc(track);
    const sits = respondData(track).situations;
    const radios = d.querySelectorAll('#pl-form input[type="radio"]');
    expect(radios).toHaveLength(sits.length);
    expect(d.querySelector('[data-stage="concrete"]').textContent).toContain("Next, you'll build a plan for one of these situations.");
    expect(d.querySelector("#pl-for").textContent).toBe(planFor(sits, -1));
    radios[1].checked = true;
    d.querySelector("#pl-form").dispatchEvent(new d.defaultView.Event("change"));
    expect(d.querySelector("#pl-for").textContent).toBe(`Your plan is for situation 2: ${sits[1].text}`);
    d.querySelector("#pl-reset").click();
    expect([...radios].some((r) => r.checked)).toBe(false);
    expect(d.querySelector("#pl-for").textContent).toBe(planFor(sits, -1));
  });

  it("explains why calling someone out gives no protection", () => {
    const d = lesson12Doc(track);
    tickPlan(d, ["callout"]);
    expect(d.querySelector("#pl-status").textContent).toContain("gives you no record, support or boundary");
  });

  it("collects nothing: the builder has no text box and sends nothing", () => {
    expect(doc.querySelectorAll('[data-stage="pictorial"] input[type="text"], [data-stage="pictorial"] textarea')).toHaveLength(0);
    expect(doc.querySelector("#pl-form").getAttribute("action")).toBeNull();
  });

  it("shows gaslighting, protecting your work, and where to get help, as reference tables", () => {
    const tables = doc.querySelectorAll('[data-stage="abstract"] table.ref');
    expect(tables).toHaveLength(3);
    expect(doc.querySelector('[data-stage="abstract"]').textContent).toContain("practical advice, not a research finding");
  });
});

describe("lesson 12: one core across tracks", () => {
  const html = (t, sel) => lesson12Doc(t).querySelector(sel).innerHTML;

  it("keeps warm-up, abstract and check identical across tracks", () => {
    for (const sel of ['[data-stage="warmup"]', '[data-stage="abstract"]', '[data-stage="check"]']) {
      for (const t of TRACK_IDS.slice(1)) expect(html(t, sel), `${sel} ${t}`).toBe(html(TRACK_IDS[0], sel));
    }
  });

  it("varies the plan builder only in the situations it draws from each track's concrete stage", () => {
    const shared = (t) => {
      const stage = lesson12Doc(t).querySelector('[data-stage="pictorial"]').cloneNode(true);
      for (const el of stage.querySelectorAll(".pl-sit")) el.textContent = "";
      return stage.innerHTML;
    };
    for (const t of TRACK_IDS.slice(1)) expect(shared(t), t).toBe(shared(TRACK_IDS[0]));
  });

  it("tells learners what the plan is for, and what each part means (David, 2026-10-05)", () => {
    const text = lesson12Doc(TRACK_IDS[0]).querySelector('[data-stage="pictorial"]').textContent;
    expect(text).toContain("Make a plan for one of the situations from \"What would you do?\" above.");
    for (const part of ["A record is", "Support is", "A boundary is"]) expect(text).toContain(part);
    // Intuition first (David, 2026-10-05), grounded in the same claim as Lesson 10.
    expect(text).toContain("Start with your gut.");
    expect(planSteps[0].id).toBe("gut");
    expect(lesson12.stages[2].principles).toContain("gut-feeling-evidence");
  });

  it("covers all three needs only when each is met", () => {
    expect(planStatus(["write", "copies"], planSteps).gaps).toEqual(["support", "boundary"]);
    expect(planStatus(["protect", "report"], planSteps).gaps).toEqual([]);
  });
});

const essentials1 = getLesson(13);
const e1Doc = (track) => lessonDoc(track, essentials1);
const inboxData = (track) => essentials1.stages[0].tracks[track].inbox;
const shareItems = essentials1.stages[1].items;
const sortShare = (d, picks) => {
  for (const [id, v] of Object.entries(picks)) d.querySelector(`#sh-form input[name="sh-${id}"][value="${v}"]`).checked = true;
  d.querySelector("#sh-form").dispatchEvent(new d.defaultView.Event("change"));
};

describe.each(TRACK_IDS)("essentials 1, %s track", (track) => {
  const doc = e1Doc(track);

  it("renders warm-up, concrete, pictorial, abstract, check in order, labelled Essentials 1", () => {
    expect([...doc.querySelectorAll("[data-stage]")].map((s) => s.dataset.stage)).toEqual(["warmup", "concrete", "pictorial", "abstract", "check"]);
    expect(doc.querySelector(".top .lesson-no").textContent).toBe("Essentials 1");
    expect(doc.title).toBe(`Essentials 1: Staying Secure in the Age of AI — ${COURSE.title}`);
  });

  it("shows five messages, each naming its kind and sender, with a closed reveal in words", () => {
    const ms = doc.querySelectorAll('[data-stage="concrete"] .inbox .messages > li');
    expect(ms).toHaveLength(5);
    inboxData(track).items.forEach((m, i) => {
      expect(ms[i].querySelector(".msg-from").textContent).toBe(`From: ${m.from}`);
      expect(ms[i].querySelector(".msg-kind").textContent).toBeTruthy();
      // A live call is labelled a call, not a recorded voice message.
      if (m.kind === "call") expect(ms[i].querySelector(".msg-kind").textContent).toBe("Phone call (written out)");
      expect(ms[i].querySelector("details").open).toBe(false);
      expect(ms[i].querySelector(".k").textContent).toBe(INBOX_LABEL[m.key]);
      if (m.signs.length) for (const sg of m.signs) expect(ms[i].querySelector("details").textContent).toContain(SIGN_LABEL[sg]);
    });
    expect(doc.querySelector(".inbox figcaption").textContent).toContain("made up");
    expect(doc.querySelector('[data-stage="concrete"]').textContent).toContain("Next, you'll sort what's safe to put into an AI tool.");
  });

  it("sorts, counts, shows and hides the answers, and starts again", () => {
    const d = e1Doc(track);
    const status = () => d.querySelector("#sh-status").textContent;
    expect(status()).toBe(`Nothing sorted yet. Choose a side for each of the ${shareItems.length} items.`);
    sortShare(d, { recipe: "fine", password: "fine" });
    expect(status()).toBe(`2 of ${shareItems.length} sorted.`);
    expect(d.querySelector("#sh-figure svg").getAttribute("aria-label")).toContain("Item 2: you chose fine to share.");
    const btn = d.querySelector("#sh-reveal");
    btn.click();
    expect(btn.textContent).toBe("Hide the answers");
    expect(status()).toBe(`1 of ${shareItems.length} match the answers. ${shareItems.length - 2} not sorted yet.`);
    const answers = d.querySelectorAll(".sh-answers li");
    expect(answers).toHaveLength(shareItems.length);
    expect(answers[1].textContent).toContain("✕ You chose fine to share.");
    expect(answers[0].textContent).toContain("✓ You matched.");
    expect(d.activeElement).toBe(d.querySelector("#sh-figure"));
    btn.click();
    expect(btn.textContent).toBe("Show the answers");
    expect(d.querySelectorAll(".sh-answers li")).toHaveLength(0);
    d.querySelector("#sh-reset").click();
    expect([...d.querySelectorAll("#sh-form input")].some((r) => r.checked)).toBe(false);
    expect(status()).toContain("Nothing sorted yet");
    expect(d.activeElement).toBe(d.querySelector("#sh-form input"));
  });

  it("gives every sorter choice a distinct accessible name, and collects nothing", () => {
    const names = [...doc.querySelectorAll("#sh-form label")].map((l) => l.textContent);
    expect(new Set(names).size).toBe(names.length);
    expect(doc.querySelectorAll('[data-stage="pictorial"] input[type="text"], [data-stage="pictorial"] textarea')).toHaveLength(0);
    expect(doc.querySelector("#sh-form").getAttribute("action")).toBeNull();
  });

  it("shows the sorter's answer key as a claim, and the lesson's own follow-up", () => {
    expect(doc.querySelector('[data-stage="pictorial"] .keyclaim [data-claim="e1-key-share"]')).not.toBeNull();
    expect(doc.querySelector(".transfer").textContent).toContain("which protection did you turn on");
  });
});

describe("essentials 1: one core across tracks", () => {
  const html = (t, sel) => e1Doc(t).querySelector(sel).innerHTML;

  it("keeps warm-up, pictorial, abstract and check identical across tracks", () => {
    for (const sel of ['[data-stage="warmup"]', '[data-stage="pictorial"]', '[data-stage="abstract"]', '[data-stage="check"]']) {
      for (const t of TRACK_IDS.slice(1)) expect(html(t, sel), `${sel} ${t}`).toBe(html(TRACK_IDS[0], sel));
    }
  });

  it("counts right answers only once the answers are shown", () => {
    const all = Object.fromEntries(shareItems.map((it) => [it.id, it.key]));
    expect(shareStatus(all, shareItems).text).toBe(`${shareItems.length} of ${shareItems.length} sorted. Show the answers when you're ready.`);
    expect(shareStatus(all, shareItems, true).text).toBe(`${shareItems.length} of ${shareItems.length} match the answers.`);
    expect(Object.keys(SHARE_LABEL)).toEqual(["fine", "keep"]);
  });
});

const essentials2 = getLesson(14);
const e2Doc = (track) => lessonDoc(track, essentials2);
const requestsData = (track) => essentials2.stages[0].tracks[track].requests;
const recoverStage = essentials2.stages[1];
const rcOrder = (d) => [...d.querySelectorAll("#rc-steps button[data-move=\"up\"]")].map((b) => b.dataset.id);
const rcButton = (d, id, dir) => d.querySelector(`#rc-steps button[data-id="${id}"][data-move="${dir}"]`);
// Move one step to a place by pressing its buttons, as a keyboard user would.
const rcMoveTo = (d, id, place) => {
  while (rcOrder(d).indexOf(id) + 1 > place) rcButton(d, id, "up").click();
  while (rcOrder(d).indexOf(id) + 1 < place) rcButton(d, id, "down").click();
};

describe.each(TRACK_IDS)("essentials 2, %s track", (track) => {
  const doc = e2Doc(track);

  it("renders warm-up, concrete, pictorial, abstract, check in order, labelled Essentials 2", () => {
    expect([...doc.querySelectorAll("[data-stage]")].map((s) => s.dataset.stage)).toEqual(["warmup", "concrete", "pictorial", "abstract", "check"]);
    expect(doc.querySelector(".top .lesson-no").textContent).toBe("Essentials 2");
    expect(doc.title).toBe(`Essentials 2: Keeping Your Devices and Accounts Safe — ${COURSE.title}`);
    expect(doc.querySelector("header.top").dataset.lesson).toBe("14");
  });

  it("shows five requests, each naming its kind, where it appears and what it asks, with a closed reveal in words", () => {
    const rs = doc.querySelectorAll('[data-stage="concrete"] .requests .messages > li');
    expect(rs).toHaveLength(5);
    requestsData(track).items.forEach((r, i) => {
      expect(rs[i].querySelector(".msg-from").textContent).toBe(`Where: ${r.where}`);
      expect(rs[i].querySelector(".msg-kind").textContent).toBeTruthy();
      expect([...rs[i].querySelectorAll(".rq-asks li")].map((l) => l.textContent)).toEqual(r.asks ?? []);
      const key = rs[i].querySelector("details");
      expect(key.open).toBe(false);
      expect(key.querySelector("summary").textContent).toBe(`Reveal the answer for request ${i + 1}`);
      expect(key.querySelector(".k").textContent).toBe(REQUEST_LABEL[r.key]);
      for (const k of Object.keys(r.look)) expect(key.textContent).toContain(`${LOOK_LABEL[k]}: ${r.look[k]}`);
      expect(key.textContent).toContain(`How to check: ${r.check}`);
    });
    expect(doc.querySelector(".requests figcaption").textContent).toContain("made up");
    expect(doc.querySelector('[data-stage="concrete"]').textContent).toContain("Next, you'll put the steps for getting a hacked account back in order.");
  });

  it("starts the builder jumbled, with nothing marked, and the first and last moves switched off", () => {
    const d = e2Doc(track);
    expect(rcOrder(d)).toEqual(recoverStage.start);
    expect(d.querySelector("#rc-status").textContent).toBe("Put the 8 steps in order, from first to last. Then show the order.");
    expect(d.querySelectorAll("#rc-steps .rc-verdict")).toHaveLength(0);
    expect(rcButton(d, recoverStage.start[0], "up").disabled).toBe(true);
    expect(rcButton(d, recoverStage.start.at(-1), "down").disabled).toBe(true);
    expect(d.querySelectorAll("#rc-steps button:disabled")).toHaveLength(2);
  });

  it("moves a step, keeps focus with it, and says where it went in the live region", () => {
    const d = e2Doc(track);
    const live = d.querySelector("#announce");
    rcButton(d, "recovery", "up").click();
    expect(rcOrder(d).indexOf("recovery")).toBe(2);
    expect(d.activeElement).toBe(rcButton(d, "recovery", "up"));
    expect(live.textContent).toBe('Moved "Recovery page" to place 3 of 8.');
    rcMoveTo(d, "recovery", 1);
    // At the top, Move up is off, so focus moves to the step's other button.
    expect(rcButton(d, "recovery", "up").disabled).toBe(true);
    expect(d.activeElement).toBe(rcButton(d, "recovery", "down"));
    expect(live.textContent).toBe('Moved "Recovery page" to place 1 of 8.');
  });

  it("shows the order in words and shape, updates as steps move, hides it again, and starts again", () => {
    const d = e2Doc(track);
    const live = d.querySelector("#announce");
    const btn = d.querySelector("#rc-reveal");
    btn.click();
    expect(btn.textContent).toBe("Hide the order");
    expect(d.activeElement).toBe(d.querySelector("#rc-steps"));
    expect(d.querySelector("#rc-status").textContent).toBe("0 of 8 steps are in a right place. Move the ones marked ✕, and the marks update as you go.");
    expect(live.textContent).toBe(d.querySelector("#rc-status").textContent);
    expect(d.querySelectorAll("#rc-steps .rc-off")).toHaveLength(8);
    const first = d.querySelector("#rc-steps .rc-verdict").textContent;
    expect(first).toContain(`✕ Belongs at ${placesText(recoverStage.steps.find((st) => st.id === recoverStage.start[0]).places)}.`);
    rcMoveTo(d, "recovery", 1);
    expect(live.textContent).toBe('Moved "Recovery page" to place 1 of 8. ✓ Right place.');
    expect(d.querySelector("#rc-steps .rc-step").classList.contains("rc-ok")).toBe(true);
    expect(d.querySelector("#rc-steps .rc-verdict").textContent).toContain("✓ Right place.");
    recoverStage.steps.forEach((st, i) => rcMoveTo(d, st.id, i + 1));
    expect(d.querySelector("#rc-status").textContent).toBe("All 8 steps are in a right place.");
    expect(d.querySelectorAll("#rc-steps .rc-off")).toHaveLength(0);
    btn.click();
    expect(btn.textContent).toBe("Show the order");
    expect(d.querySelectorAll("#rc-steps .rc-verdict")).toHaveLength(0);
    d.querySelector("#rc-reset").click();
    expect(rcOrder(d)).toEqual(recoverStage.start);
    expect(d.querySelector("#rc-status").textContent).toContain("Put the 8 steps in order");
    expect(live.textContent).toBe("Started again. The steps are back in their first order.");
    expect(d.activeElement).toBe(d.querySelector("#rc-steps button:not([disabled])"));
  });

  it("gives every move button a distinct accessible name with its visible words, and collects nothing", () => {
    const names = [...doc.querySelectorAll("#rc-steps button")].map((b) => b.textContent);
    expect(names).toHaveLength(16);
    expect(new Set(names).size).toBe(names.length);
    for (const n of names) expect(n).toMatch(/^Move (up|down): /);
    expect(doc.querySelectorAll('[data-stage="pictorial"] input, [data-stage="pictorial"] textarea, [data-stage="pictorial"] form')).toHaveLength(0);
  });

  it("shows the recovery key as a claim, four two-column reference tables, and the lesson's own follow-up", () => {
    expect(doc.querySelector('[data-stage="pictorial"] .keyclaim [data-claim="e2-key-recover"]')).not.toBeNull();
    const tables = doc.querySelectorAll('[data-stage="abstract"] table.ref');
    expect([...doc.querySelectorAll('[data-stage="abstract"] h3.subhead')].map((h) => h.textContent).slice(0, 4)).toEqual(["Keep things updated", "Before you install or connect", "If your account is hacked", "Where to get help"]);
    expect(tables).toHaveLength(4);
    for (const t of tables) expect(t.querySelectorAll("thead th")).toHaveLength(2);
    expect(doc.querySelector(".transfer").textContent).toContain("did you find any connected apps you didn't expect");
  });
});

describe("essentials 2: one core across tracks", () => {
  const html = (t, sel) => e2Doc(t).querySelector(sel).innerHTML;

  it("keeps warm-up, pictorial, abstract and check identical across tracks", () => {
    for (const sel of ['[data-stage="warmup"]', '[data-stage="pictorial"]', '[data-stage="abstract"]', '[data-stage="check"]']) {
      for (const t of TRACK_IDS.slice(1)) expect(html(t, sel), `${sel} ${t}`).toBe(html(TRACK_IDS[0], sel));
    }
  });

  it("marks a step right anywhere in its range, and says so only once the order is shown", () => {
    const order = recoverStage.steps.map((st) => st.id);
    expect(recoverStatus(order, recoverStage.steps).right).toBe(8);
    expect(recoverStatus(order, recoverStage.steps).text).toContain("Then show the order.");
    expect(recoverStatus(order, recoverStage.steps, true).text).toBe("All 8 steps are in a right place.");
    expect(recoverMoveText(order, recoverStage.steps, "password", true)).toBe('Moved "New password" to place 3 of 8. ✓ Right place.');
    expect(placesText([7, 7])).toBe("place 7");
    expect(placesText([2, 6])).toBe("places 2 to 6");
  });
});

const essentials3 = getLesson(15);
const e3Doc = (track) => lessonDoc(track, essentials3);
const callsData = (track) => essentials3.stages[0].tracks[track].calls;
const sayStage = essentials3.stages[1];
const reveal = (d, c, i) => d.querySelector(`.pc-reveal[data-call="${c}"][data-pause="${i}"]`);
const pick = (d, c, i, j) => {
  const r = d.querySelector(`input[name="pc-${c + 1}-${i + 1}"][value="${j}"]`);
  r.checked = true;
  r.dispatchEvent(new d.defaultView.Event("change", { bubbles: true }));
};

describe.each(TRACK_IDS)("essentials 3, %s track", (track) => {
  const doc = e3Doc(track);

  it("renders warm-up, concrete, pictorial, abstract, check in order, labelled Essentials 3", () => {
    expect([...doc.querySelectorAll("[data-stage]")].map((s) => s.dataset.stage)).toEqual(["warmup", "concrete", "pictorial", "abstract", "check"]);
    expect(doc.querySelector(".top .lesson-no").textContent).toBe("Essentials 3");
    expect(doc.title).toBe(`Essentials 3: Talking With AI on the Phone — ${COURSE.title}`);
    expect(doc.querySelector("header.top").dataset.lesson).toBe("15");
  });

  it("shows two written-out calls, each saying in words who started it, with every pause a question and three choices", () => {
    const cs = doc.querySelectorAll('[data-stage="concrete"] .calls .messages > li');
    expect(cs).toHaveLength(2);
    callsData(track).items.forEach((call, c) => {
      expect(cs[c].querySelector(".msg-kind").textContent).toBe("Phone call (written out)");
      expect(cs[c].querySelector(".msg-from").textContent).toBe(`${CALL_KIND[call.kind]}. ${call.from}`);
      const fs = cs[c].querySelectorAll("fieldset.pc-pause");
      expect(fs).toHaveLength(call.pauses.length);
      call.pauses.forEach((p, i) => {
        expect(fs[i].querySelector("legend").textContent).toBe(`Pause ${i + 1}. ${p.ask}`);
        expect(fs[i].querySelectorAll('input[type="radio"]')).toHaveLength(3);
        expect(cs[c].querySelector(`#pc-${c + 1}-${i + 1}-answer`).hidden).toBe(true);
      });
    });
    expect(doc.querySelector(".calls figcaption").textContent).toContain("made up");
    expect(doc.querySelector('[data-stage="concrete"]').textContent).toContain("Next, you'll sort what's fine to say on a call, and what isn't.");
  });

  it("shows and hides an answer, hands it focus, and follows the learner's choice in words and a symbol", () => {
    const d = e3Doc(track);
    const p = callsData(track).items[0].pauses[1];
    const best = p.choices.findIndex((ch) => ch.best), wrong = (best + 1) % 3;
    const btn = reveal(d, 0, 1), answer = d.querySelector("#pc-1-2-answer");
    expect(btn.textContent).toBe("Show the answer for call 1, pause 2");
    expect(btn.getAttribute("aria-expanded")).toBe("false");
    btn.click();
    expect(answer.hidden).toBe(false);
    expect(btn.getAttribute("aria-expanded")).toBe("true");
    expect(btn.textContent).toBe("Hide the answer for call 1, pause 2");
    expect(d.activeElement).toBe(answer);
    expect(answer.textContent).toContain(`Best choice ${p.choices[best].text}`);
    expect(answer.textContent).toContain("– You haven't chosen yet.");
    pick(d, 0, 1, wrong);
    expect(answer.textContent).toContain(`✕ You chose: ${p.choices[wrong].text}`);
    pick(d, 0, 1, best);
    expect(answer.textContent).toContain("✓ You chose the best answer.");
    btn.click();
    expect(answer.hidden).toBe(true);
    expect(btn.textContent).toBe("Show the answer for call 1, pause 2");
  });

  it("starts one call again: clears its choices, hides its answers, says so, and leaves the other call alone", () => {
    const d = e3Doc(track);
    pick(d, 0, 0, 0);
    pick(d, 1, 0, 1);
    reveal(d, 0, 0).click();
    d.querySelector('.pc-reset[data-call="0"]').click();
    expect([...d.querySelectorAll('.call[data-call="0"] input')].some((r) => r.checked)).toBe(false);
    expect(d.querySelector("#pc-1-1-answer").hidden).toBe(true);
    expect(reveal(d, 0, 0).getAttribute("aria-expanded")).toBe("false");
    expect(d.querySelector('input[name="pc-2-1"][value="1"]').checked).toBe(true);
    expect(d.activeElement).toBe(d.querySelector('.call[data-call="0"] input'));
    expect(d.querySelector("#announce").textContent).toBe("Started call 1 again. Nothing is chosen, and the answers are hidden.");
  });

  it("gives every choice and button a distinct accessible name with its visible words, and collects nothing", () => {
    const names = [...doc.querySelectorAll('[data-stage="concrete"] .calls label, [data-stage="concrete"] .calls button')].map((x) => x.textContent);
    expect(new Set(names).size).toBe(names.length);
    expect(doc.querySelectorAll('[data-stage="concrete"] input[type="text"], [data-stage="concrete"] textarea')).toHaveLength(0);
  });

  it("sorts into three bins, names all three in the grid's description, and counts against the key", () => {
    const d = e3Doc(track);
    expect(d.querySelectorAll("#sh-form .sh-item")).toHaveLength(12);
    expect([...d.querySelectorAll("#sh-form .sh-item")[0].querySelectorAll("label")].map((l) => l.textContent)).toEqual(sayStage.bins.map((b) => `${b.label}: item 1`));
    const svg = () => d.querySelector("#sh-figure svg").getAttribute("aria-label");
    expect(svg()).toContain("Grid with three rows, fine on any call, only on a call you made to the official number and never on a call, and 12 columns, the items.");
    sortShare(d, { password: "never", "code-bank": "never" });
    expect(d.querySelector("#sh-status").textContent).toBe("2 of 12 sorted.");
    expect(svg()).toContain("Item 10: you chose never on a call.");
    d.querySelector("#sh-reveal").click();
    expect(d.querySelector("#sh-status").textContent).toBe("1 of 12 match the answers. 10 not sorted yet.");
    const answers = d.querySelectorAll(".sh-answers li");
    expect(answers[1].textContent).toContain("✓ You matched.");
    expect(answers[9].textContent).toContain("✕ You chose never on a call.");
    expect(answers[9].querySelector(".k").textContent).toBe("Only on a call you made to the official number");
    expect([...d.querySelectorAll("table.grid-alt tbody th")].map((th) => th.textContent)).toEqual(sayStage.bins.map((b) => b.label));
  });

  it("shows the keys as claims, four two-column reference tables, and the lesson's own follow-up", () => {
    expect(doc.querySelector('[data-stage="concrete"] .keyclaim [data-claim="' + callsData(track).claim + '"]')).not.toBeNull();
    expect(doc.querySelector('[data-stage="pictorial"] .keyclaim [data-claim="e3-key-say"]')).not.toBeNull();
    const tables = doc.querySelectorAll('[data-stage="abstract"] table.ref');
    expect([...doc.querySelectorAll('[data-stage="abstract"] h3.subhead')].map((h) => h.textContent).slice(0, 4)).toEqual(["What an AI voice can do", "What it must tell you", "Say it, or keep it", "Protect your voice"]);
    expect(tables).toHaveLength(4);
    for (const t of tables) expect(t.querySelectorAll("thead th")).toHaveLength(2);
    expect(doc.querySelector(".transfer").textContent).toContain("did you set a voicemail password");
  });
});

describe("essentials 3: one core across tracks", () => {
  const html = (t, sel) => e3Doc(t).querySelector(sel).innerHTML;

  it("keeps warm-up, pictorial, abstract and check identical across tracks", () => {
    for (const sel of ['[data-stage="warmup"]', '[data-stage="pictorial"]', '[data-stage="abstract"]', '[data-stage="check"]']) {
      for (const t of TRACK_IDS.slice(1)) expect(html(t, sel), `${sel} ${t}`).toBe(html(TRACK_IDS[0], sel));
    }
  });

  it("says a verdict in words and a symbol, for no choice, the best one and another", () => {
    const p = callsData("educators").items[0].pauses[0];
    expect(pauseVerdict(p, null)).toBe("– You haven't chosen yet.");
    expect(pauseVerdict(p, p.choices.findIndex((c) => c.best))).toBe("✓ You chose the best answer.");
    expect(pauseVerdict(p, 0)).toBe(`✕ You chose: ${p.choices[0].text}`);
    expect(Object.keys(CALL_KIND)).toEqual(["incoming", "outgoing"]);
  });

  // The generalised sorter leaves Essentials 1's two-bin drawing exactly as it was.
  it("draws Essentials 1's two-bin grid unchanged when no bins are given", () => {
    const grid = shareGrid({}, shareItems);
    expect(grid).toContain('viewBox="0 0 552 172"');
    expect(grid).toContain('aria-label="Grid with two rows, fine to share and keep it out, and 9 columns, the items. Empty until you sort."');
  });
});

describe("page structure", () => {
  const outline = (doc) => [...doc.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((h) => Number(h.tagName[1]));
  const hub = page("index.html");
  renderHub(hub);

  it.each([
    ["hub", hub],
    ...TRACK_IDS.map((t) => [`lesson 1 (${t})`, lessonDoc(t)]),
    ...TRACK_IDS.map((t) => [`lesson 2 (${t})`, lesson2Doc(t)]),
    ...TRACK_IDS.map((t) => [`lesson 3 (${t})`, lesson3Doc(t)]),
    ...TRACK_IDS.map((t) => [`lesson 4 (${t})`, lesson4Doc(t)]),
    ...TRACK_IDS.map((t) => [`lesson 5 (${t})`, lesson5Doc(t)]),
    ...TRACK_IDS.map((t) => [`lesson 6 (${t})`, lesson6Doc(t)]),
    ...TRACK_IDS.map((t) => [`lesson 7 (${t})`, lesson7Doc(t)]),
    ...TRACK_IDS.map((t) => [`lesson 8 (${t})`, lesson8Doc(t)]),
    ...TRACK_IDS.map((t) => [`lesson 9 (${t})`, lesson9Doc(t)]),
    ...TRACK_IDS.map((t) => [`lesson 10 (${t})`, lesson10Doc(t)]),
    ...TRACK_IDS.map((t) => [`lesson 11 (${t})`, lesson11Doc(t)]),
    ...TRACK_IDS.map((t) => [`lesson 12 (${t})`, lesson12Doc(t)]),
    ...TRACK_IDS.map((t) => [`essentials 1 (${t})`, e1Doc(t)]),
    ...TRACK_IDS.map((t) => [`essentials 2 (${t})`, e2Doc(t)])
  ])("%s has one h1 and never skips a heading level", (_, doc) => {
    const levels = outline(doc);
    expect(levels.filter((l) => l === 1)).toHaveLength(1);
    levels.forEach((l, i) => i && expect(l, `h${levels[i - 1]} → h${l}`).toBeLessThanOrEqual(levels[i - 1] + 1));
  });

  it.each([
    ["hub", hub],
    ["lesson 1", lessonDoc(TRACK_IDS[0])],
    ["lesson 2", lesson2Doc(TRACK_IDS[0])],
    ["lesson 3", lesson3Doc(TRACK_IDS[0])],
    ["lesson 4", lesson4Doc(TRACK_IDS[0])],
    ["lesson 5", lesson5Doc(TRACK_IDS[0])],
    ["lesson 6", lesson6Doc(TRACK_IDS[0])],
    ["lesson 7", lesson7Doc(TRACK_IDS[0])],
    ["lesson 8", lesson8Doc(TRACK_IDS[0])],
    ["lesson 9", lesson9Doc(TRACK_IDS[0])],
    ["lesson 10", lesson10Doc(TRACK_IDS[0])],
    ["lesson 11", lesson11Doc(TRACK_IDS[0])],
    ["lesson 12", lesson12Doc(TRACK_IDS[0])],
    ...TRACK_IDS.map((t) => [`essentials 2 (${t})`, e2Doc(t)]),
    ["sources", (() => { const d = page("sources.html"); renderSources(d); return d; })()]
  ])("%s gives every control a distinct accessible name", (_, doc) => {
    const names = [...doc.querySelectorAll("button, summary, a[href]")].map((e) => (e.getAttribute("aria-label") || e.textContent).replace(/\s+/g, " ").trim());
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
  });

  it("moves focus to the grid when it is shown", () => {
    const doc = lessonDoc(TRACK_IDS[0]);
    doc.querySelector("#reveal-grid").click();
    expect(doc.activeElement).toBe(doc.querySelector("#grid"));
  });
});

describe("user control and context fixes (UX audit, 2026-09-24)", () => {
  // A facilitator can run the activity again without reloading.
  it.each([[1, (t) => lessonDoc(t), "grid"], [3, (t) => lesson3Doc(t), "scale"], [6, (t) => lesson6Doc(t), "grid"]])(
    "lesson %i: the figure can be hidden again, empty as before, with focus left on the button",
    (n, make, noun) => {
      const doc = make(TRACK_IDS[0]);
      const btn = doc.querySelector("#reveal-grid");
      const empty = doc.querySelector("#grid svg").getAttribute("aria-label");
      btn.click();
      expect(btn.textContent).toBe(`Hide the finished ${noun}`);
      expect(doc.querySelectorAll("#grid svg .g-mark").length).toBeGreaterThan(0);
      btn.focus();
      btn.click();
      expect(btn.textContent).toBe(`Show the finished ${noun}`);
      expect(doc.querySelectorAll("#grid svg .g-mark")).toHaveLength(0);
      expect(doc.querySelector("#grid svg").getAttribute("aria-label")).toBe(empty);
      expect(doc.activeElement).toBe(btn);
      btn.click();
      expect(doc.querySelectorAll("#grid svg .g-mark").length).toBeGreaterThan(0);
    }
  );

  it("lesson 4: Start again puts the sign-off builder back where it began", () => {
    const doc = lesson4Doc(TRACK_IDS[0]);
    const startBy = doc.querySelector("#so-by").value;
    const startStatus = doc.querySelector("#so-status").textContent;
    setField(doc, "so-by", "");
    const model = doc.querySelector('input[name="so-who"][value="model"]');
    model.checked = true;
    model.dispatchEvent(new doc.defaultView.Event("change", { bubbles: true }));
    expect(doc.querySelector("#so-badge").textContent.trim()).toBe("Proposed");
    doc.querySelector("#so-reset").click();
    expect(doc.querySelector("#so-by").value).toBe(startBy);
    expect(doc.querySelector('input[name="so-who"][value="person"]').checked).toBe(true);
    expect(doc.querySelector("#so-status").textContent).toBe(startStatus);
    expect(doc.querySelector("#so-badge").textContent.trim()).toBe("Lapsed");
  });

  it("lesson 5: Start again clears every check and the task, and says so", () => {
    const doc = lesson5Doc(TRACK_IDS[0]);
    for (const id of ["c1", "c4", "c6"]) tick(doc, id);
    const task = doc.querySelector("#ck-task");
    task.value = "Weekly email";
    task.dispatchEvent(new doc.defaultView.Event("input", { bubbles: true }));
    doc.querySelector("#ck-reset").click();
    expect(doc.querySelectorAll("#ck-form input:checked")).toHaveLength(0);
    expect(task.value).toBe("");
    expect(doc.querySelector("#ck-status").textContent).toContain("No checks yet");
    expect(doc.querySelector("#ck-run").textContent).toContain("Tick a check to run it");
    expect(doc.querySelectorAll("#ck-figure .g-mark")).toHaveLength(0);
  });

  it.each(["index.html", "lesson.html"])("%s announces a track change in a live region outside the re-rendered area", async (name) => {
    const { boot } = await import("../lesson-core.js");
    const url = name === "lesson.html" ? "http://localhost/lesson.html?n=1&track=educators" : "http://localhost/index.html";
    const dom = new JSDOM(readFileSync(new URL(`../${name}`, import.meta.url), "utf8").replace(/<script[\s\S]*?<\/script>/g, ""), { url });
    const doc = dom.window.document;
    const live = doc.querySelector("#announce");
    expect(live.getAttribute("aria-live")).toBe("polite");
    expect(live.closest("#top, #content")).toBeNull();
    boot(doc);
    expect(live.textContent).toBe("");
    const radio = doc.querySelector('input[name="track"][value="professionals"]');
    radio.checked = true;
    radio.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
    expect(live.textContent).toBe("Now showing it for Professionals.");
    expect(doc.activeElement).toBe(doc.querySelector('input[name="track"][value="professionals"]'));
  });

  // Getting around long pages (David, 2026-11-04): a skip link first, "Back to top" outside the re-rendered
  // area, and an "On this page" row whose every link lands on something.
  it.each([
    ["index.html", "http://localhost/index.html"],
    ["lesson.html", "http://localhost/lesson.html?n=1&track=educators"],
    ["sources.html", "http://localhost/sources.html"]
  ])("%s has a skip link, a way back to the top, and links to its parts", async (name, url) => {
    const { boot } = await import("../lesson-core.js");
    const dom = new JSDOM(readFileSync(new URL(`../${name}`, import.meta.url), "utf8").replace(/<script[\s\S]*?<\/script>/g, ""), { url });
    const doc = dom.window.document;
    boot(doc);
    const first = doc.querySelector("a[href], button, input");
    expect(first.textContent).toBe("Skip to main content");
    expect(doc.querySelector(first.getAttribute("href")).tagName).toBe("MAIN");
    const toTop = doc.querySelector("a.to-top");
    expect(toTop.textContent.trim()).toMatch(/Back to top$/);
    expect(toTop.closest("#top, #content")).toBeNull();
    expect(doc.querySelector(toTop.getAttribute("href")).tagName).toBe("HEADER");
    const links = [...doc.querySelectorAll('nav[aria-label="On this page"] a')];
    expect(links.length).toBeGreaterThanOrEqual(3);
    for (const a of links) expect(doc.querySelector(a.getAttribute("href")), a.textContent).not.toBeNull();
  });

  // A first-time visitor should see why the choice is there (David, 2026-11-04).
  it.each(["index.html", "lesson.html"])("%s says what the audience choice is for and who each option means", async (name) => {
    const { boot } = await import("../lesson-core.js");
    const { TRACKS } = await import("../course.js");
    const url = name === "lesson.html" ? "http://localhost/lesson.html?n=1&track=educators" : "http://localhost/index.html";
    const dom = new JSDOM(readFileSync(new URL(`../${name}`, import.meta.url), "utf8").replace(/<script[\s\S]*?<\/script>/g, ""), { url });
    const doc = dom.window.document;
    boot(doc);
    const set = doc.querySelector("fieldset.tracks");
    expect(set.querySelector("legend").textContent).toBe("Who is it for?");
    const hint = doc.getElementById(set.getAttribute("aria-describedby"));
    expect(hint.textContent).toMatch(/examples and tasks change/);
    for (const [id, t] of Object.entries(TRACKS)) {
      const label = set.querySelector(`input[value="${id}"]`).closest("label");
      // Words stay apart in the accessible name: "Educators Teachers and school staff".
      expect(label.textContent.replace(/\s+/g, " ").trim()).toBe(`${t.label} ${t.short}`);
    }
  });
});

describe("lesson colours", () => {
  const css = readFileSync(new URL("../course.css", import.meta.url), "utf8");

  // A different colour for every lesson and essential (David, 2026-10-16), in a hue family per theme.
  it("gives every lesson and essential its own colour", () => {
    const colour = (n) => css.match(new RegExp(`--l${n}:(#[0-9A-Fa-f]{6})`))?.[1]?.toLowerCase();
    for (const l of COURSE.lessons) expect(colour(l.n), `lesson ${l.n}`).toBeTruthy();
    expect(new Set(COURSE.lessons.map((l) => colour(l.n))).size).toBe(COURSE.lessons.length);
  });

  it("tags every hub card and the lesson header with its lesson number", () => {
    const hub = page("index.html");
    renderHub(hub);
    expect([...hub.querySelectorAll(".card, .lesson-row")].map((c) => c.dataset.lesson)).toEqual([...essentials(), ...mainLessons()].map((l) => String(l.n)));
    const doc = lessonDoc(TRACK_IDS[0]);
    expect(doc.querySelector("header.top").dataset.lesson).toBe("1");
    expect(doc.querySelector(".lesson-no").textContent).toBe("Lesson 1");
  });
});

describe("lessons that aren't ready", () => {
  it("says a lesson in design is still in design", () => {
    const doc = page("lesson.html");
    // Every lesson is built now, so take one and mark it not ready, as a new lesson starts out.
    renderLesson(doc, { ...COURSE.lessons[0], ready: false });
    expect(doc.querySelector("#content").textContent).toContain("still in design");
  });

  it("says an unknown lesson number doesn't exist", () => {
    const doc = page("lesson.html");
    renderLesson(doc, getLesson(99));
    expect(doc.querySelector("#content").textContent).toContain("no lesson with that number");
  });
});

describe("course search on the hub", () => {
  const hubDoc = (opts) => { const d = page("index.html"); renderHub(d, opts); return d; };
  const search = (d, q) => {
    const input = d.querySelector("#course-search");
    input.value = q;
    input.dispatchEvent(new d.defaultView.Event("input", { bubbles: true }));
  };

  it("has a labelled search box in a search landmark, and says what it searches", () => {
    const d = hubDoc();
    const input = d.querySelector("#course-search");
    expect(d.querySelector(`label[for="course-search"]`).textContent).toBe("Search lessons, objectives, stages and claims");
    expect(input.closest("form").getAttribute("role")).toBe("search");
    expect(input.type).toBe("search");
    expect(d.querySelector("#search-status").getAttribute("aria-live")).toBe("polite");
    expect(d.querySelector("#search-status").textContent).toBe("Search every lesson, objective, stage and claim.");
  });

  it("indexes every ready lesson, its objectives and stages, and every claim, each with a link", () => {
    const index = buildSearchIndex("students");
    const ready = COURSE.lessons.filter((l) => l.ready);
    expect(index.filter((e) => e.kind === "Lesson")).toHaveLength(ready.length);
    expect(index.filter((e) => e.kind === "Claim")).toHaveLength(Object.keys(CLAIMS).length);
    expect(index.filter((e) => e.kind === "Objective")).toHaveLength(ready.reduce((n, l) => n + l.objectives.length, 0));
    for (const e of index) expect(e.href, e.where).toMatch(/^(lesson\.html\?n=\d+&track=students(#[a-z-]+)?|#claim-[a-z0-9-]+)$/);
  });

  it("finds by every word in any order, ranks title matches first, and links to the right place", () => {
    const d = hubDoc();
    search(d, "contrast checker");
    const items = [...d.querySelectorAll("#search-results li")];
    expect(items.length).toBeGreaterThan(0);
    expect(items[0].querySelector("a").textContent.toLowerCase()).toContain("contrast");
    expect(d.querySelector("#search-status").textContent).toMatch(/^\d+ results? for "contrast checker"\.$/);
    search(d, "nielsen usability");
    const hrefs = [...d.querySelectorAll("#search-results a")].map((a) => a.getAttribute("href"));
    expect(hrefs).toContain("#claim-usability-goals");
    // Every claim link lands on a real card on this page, and following it opens the card's lesson group.
    for (const h of hrefs.filter((x) => x.startsWith("#"))) expect(d.querySelector(h), h).not.toBeNull();
    const link = d.querySelector('#search-results a[href="#claim-usability-goals"]');
    expect(d.querySelector("#claims-lesson-6").open).toBe(false);
    link.click();
    expect(d.querySelector("#claims-lesson-6").open).toBe(true);
  });

  it("forgives word forms: checker, checking and checks all find check", () => {
    const index = buildSearchIndex();
    for (const q of ["checker", "checking", "checks"]) expect(searchCourse(q, index).some((r) => r.title === "Check the contrast"), q).toBe(true);
    expect(highlight("Check the contrast", "checker")).toBe("<mark>Check</mark> the contrast");
  });

  it("marks matches in bold as well as colour, and never injects the query as markup", () => {
    expect(highlight("Check the contrast", "contrast")).toBe("Check the <mark>contrast</mark>");
    const d = hubDoc();
    search(d, "<img src=x onerror=alert(1)> claim");
    expect(d.querySelector("#search-results img")).toBeNull();
    expect(d.querySelector("#search-status").textContent).toContain("<img src=x onerror=alert(1)>");
    const css = readFileSync(new URL("../course.css", import.meta.url), "utf8");
    expect(css).toMatch(/mark\{[^}]*font-weight:700/);
  });

  it("gives each result link a name distinct from every other control on the page", () => {
    const d = hubDoc();
    search(d, "accessible");
    const names = [...d.querySelectorAll("button, summary, a[href]")].map((e) => e.textContent.replace(/\s+/g, " ").trim());
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
  });

  it("says what to do when nothing matches, or the query is too short", () => {
    expect(searchStatus("zzqqxx", [])).toBe('No results for "zzqqxx". Try fewer words, or a different spelling.');
    expect(searchStatus("a", [])).toBe("Type at least two letters.");
    const d = hubDoc();
    search(d, "zzqqxx");
    expect(d.querySelectorAll("#search-results li")).toHaveLength(0);
  });

  it("shows at most twenty, and says how to narrow down", () => {
    const d = hubDoc();
    search(d, "the");
    expect(d.querySelectorAll("#search-results li")).toHaveLength(20);
    expect(d.querySelector("#search-status").textContent).toContain("add a word to narrow them down");
  });

  it("clears with one button and puts focus back in the box", () => {
    const d = hubDoc();
    search(d, "bias");
    d.querySelector("#search-clear").click();
    expect(d.querySelector("#course-search").value).toBe("");
    expect(d.querySelectorAll("#search-results li")).toHaveLength(0);
    expect(d.activeElement).toBe(d.querySelector("#course-search"));
  });

  it("keeps the query, and relinks results to the new track, when the track changes", async () => {
    const { boot } = await import("../lesson-core.js");
    const dom = new JSDOM(readFileSync(new URL("../index.html", import.meta.url), "utf8").replace(/<script[\s\S]*?<\/script>/g, ""), { url: "http://localhost/index.html" });
    const d = dom.window.document;
    boot(d);
    search(d, "sign");
    const radio = d.querySelector('input[name="track"][value="students"]');
    radio.checked = true;
    radio.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
    expect(d.querySelector("#course-search").value).toBe("sign");
    const lessonLinks = [...d.querySelectorAll("#search-results a")].map((a) => a.getAttribute("href")).filter((h) => h.startsWith("lesson"));
    expect(lessonLinks.length).toBeGreaterThan(0);
    for (const h of lessonLinks) expect(h).toContain("track=students");
  });

  it("gives every lesson page the anchors that results point to", () => {
    const d = lessonDoc(TRACK_IDS[0]);
    expect(d.querySelector("#objectives")).not.toBeNull();
    for (const k of ["warmup", "concrete", "pictorial", "abstract", "check"]) expect(d.querySelector(`#stage-${k}`), k).not.toBeNull();
  });
});

describe("hub evaluation levels", () => {
  it("shows the four levels in order, each with its number, name, who measures it, and a colour class", () => {
    const d = page("index.html");
    renderHub(d);
    const items = [...d.querySelectorAll("ol.eval-levels > li")];
    expect(items).toHaveLength(4);
    items.forEach((li, i) => {
      const n = i + 1;
      expect(li.classList.contains(`lvl-${n}`)).toBe(true);
      expect(li.querySelector("h3 .lvl-no").textContent).toBe(`Level ${n}`);
      expect(li.querySelector("h3").textContent).toContain(EVALUATION[n].name);
      expect(li.querySelector(".lvl-who").textContent).toBe(n < 4 ? "Built into every lesson" : "Measured by whoever adopts the course");
    });
  });
});

describe("attested claim cards count whole days", () => {
  // A claim signed today with a 730-day review must say 730, at any hour.
  it.each(["2026-09-24T00:30:00Z", "2026-09-24T12:30:00Z", "2026-09-24T23:30:00Z"])("counts to the lapse date, not the time of day (%s)", async (iso) => {
    const { claimCard } = await import("../lesson-core.js");
    const { CLAIMS: C } = await import("../claims.js");
    const signed = Object.entries(C).find(([, v]) => v.attestation.source === "practitioner");
    if (!signed) return;
    const [id, rec] = signed;
    const now = new Date(iso);
    const d = new JSDOM(`<div>${claimCard(id, now)}</div>`).window.document;
    const expected = Math.round((Date.parse(rec.attestation.verified) + (rec.attestation.ttlDays ?? 730) * 86400000 - Date.parse(iso.slice(0, 10))) / 86400000);
    expect(d.querySelector("dl").textContent).toContain(`${expected} days until it lapses`);
    if (rec.attestation.verified === iso.slice(0, 10)) expect(expected).toBe(rec.attestation.ttlDays ?? 730);
  });
});

// Essentials 4: the Crisis Clock and the coordination board (built 2026-12-15).
import { clockStatus, boardStatus, REAL_LABEL, EVENT_KIND, apaHtml } from "../lesson-core.js";
const essentials4 = getLesson(16);
const e4Doc = (track) => lessonDoc(track, essentials4);
const clockData = (track) => essentials4.stages[0].tracks[track].clock;
const choose = (d, i, q, v) => {
  const r = d.querySelector(`input[name="cc-${i + 1}-${q}"][value="${v}"]`);
  r.checked = true;
  r.dispatchEvent(new d.defaultView.Event("change", { bubbles: true }));
};

describe.each(TRACK_IDS)("essentials 4, %s track", (track) => {
  const doc = e4Doc(track);
  const clock = clockData(track), n = clock.events.length;

  it("renders warm-up, concrete, pictorial, abstract, check in order, labelled Essentials 4", () => {
    expect([...doc.querySelectorAll("[data-stage]")].map((s) => s.dataset.stage)).toEqual(["warmup", "concrete", "pictorial", "abstract", "check"]);
    expect(doc.querySelector(".top .lesson-no").textContent).toBe("Essentials 4");
    expect(doc.title).toBe(`Essentials 4: When a Crisis Calls — ${COURSE.title}`);
    expect(doc.querySelector("header.top").dataset.lesson).toBe("16");
  });

  it("shows only the first event, in both time zones, with its kind in words and three questions", () => {
    const evs = doc.querySelectorAll(".clock .cc-event");
    expect(evs).toHaveLength(n);
    expect([...evs].map((li) => li.hidden)).toEqual(clock.events.map((_, i) => i > 0));
    clock.events.forEach((ev, i) => {
      expect(evs[i].querySelector(".msg-kind").textContent).toBe(`Event ${i + 1} of ${n}. ${EVENT_KIND[ev.kind]}`);
      expect(evs[i].querySelector(".msg-from").textContent).toBe(`${ev.time} ${clock.zones[0]} · ${ev.alt} ${clock.zones[1]}. From: ${ev.from}`);
      expect([...evs[i].querySelectorAll("legend")].map((l) => l.textContent)).toEqual(["Real or fake?", clock.whoAsk, "How soon?"]);
      expect(evs[i].querySelector(`#cc-${i + 1}-answer`).hidden).toBe(true);
    });
    expect(doc.querySelector("#clk-status").textContent).toBe(clockStatus(1, n));
    expect(doc.querySelector(".clock figcaption").textContent).toContain("made up");
  });

  // WCAG 2.2.1: nothing moves on a timer; the learner moves the clock.
  it("moves the clock only on Next event, focuses the new event, and hides the button at the end", () => {
    const d = e4Doc(track), next = d.querySelector("#cc-next");
    next.click();
    const second = d.querySelectorAll(".cc-event")[1];
    expect(second.hidden).toBe(false);
    expect(d.activeElement).toBe(second);
    expect(d.querySelector("#clk-status").textContent).toBe(clockStatus(2, n));
    for (let i = 2; i < n; i++) next.click();
    expect([...d.querySelectorAll(".cc-event")].every((li) => !li.hidden)).toBe(true);
    expect(d.querySelector("#clk-status").textContent).toBe(`All ${n} events shown.`);
    expect(next.hidden).toBe(true);
  });

  it("shows an answer that hands it focus and follows the learner's choice in words and a symbol", () => {
    const d = e4Doc(track), ev = clock.events[0];
    const btn = d.querySelector('.cc-reveal[data-event="0"]'), answer = d.querySelector("#cc-1-answer");
    expect(btn.textContent).toBe("Show the answer for event 1");
    btn.click();
    expect(answer.hidden).toBe(false);
    expect(btn.getAttribute("aria-expanded")).toBe("true");
    expect(d.activeElement).toBe(answer);
    expect(answer.textContent).toContain(`Real or fake: ${REAL_LABEL[ev.key.real]}`);
    expect(answer.textContent).toContain("– Not chosen yet.");
    choose(d, 0, "real", ev.key.real);
    expect(answer.textContent).toContain("✓ You matched.");
    const wrongWho = clock.who.find((w) => w.id !== ev.key.who);
    choose(d, 0, "who", wrongWho.id);
    expect(answer.textContent).toContain(`✕ You chose: ${wrongWho.label}.`);
    expect(answer.textContent).toContain(ev.why);
    btn.click();
    expect(answer.hidden).toBe(true);
    expect(btn.textContent).toBe("Show the answer for event 1");
  });

  it("shows a reporting deadline in the answer only where the event has one", () => {
    const d = e4Doc(track);
    for (let i = 1; i < n; i++) d.querySelector("#cc-next").click();
    clock.events.forEach((ev, i) => {
      d.querySelector(`.cc-reveal[data-event="${i}"]`).click();
      const text = d.querySelector(`#cc-${i + 1}-answer`).textContent;
      if (ev.clock) expect(text, ev.id).toContain(`Clock: ${ev.clock}`);
      else expect(text, ev.id).not.toContain("Clock:");
    });
  });

  it("puts each choice of who acts on the board, and marks it against the key once shown", () => {
    const d = e4Doc(track);
    expect(d.querySelector("#cb-status").textContent).toBe(boardStatus({}, clock).text);
    const ev0 = clock.events[0], ev1 = clock.events[1];
    d.querySelector("#cc-next").click();
    choose(d, 0, "who", ev0.key.who);
    const wrong = clock.who.find((w) => w.id !== ev1.key.who);
    choose(d, 1, "who", wrong.id);
    expect(d.querySelector("#cb-status").textContent).toBe(`2 of ${n} events on the board.`);
    const fig = d.querySelector("#cb-figure");
    expect(fig.querySelector("svg").getAttribute("aria-label")).toContain(`Event 1, ${ev0.time}: you chose ${clock.who.find((w) => w.id === ev0.key.who).label}.`);
    const btn = d.querySelector("#cb-reveal");
    btn.click();
    expect(btn.textContent).toBe("Hide the answers");
    expect(d.activeElement).toBe(fig);
    expect(d.querySelector("#cb-status").textContent).toBe(`1 of ${n} match the answers. ${n - 2} not placed yet.`);
    expect(boardStatus({ 0: { who: ev0.key.who }, 1: { who: wrong.id } }, clock, true).text).toBe(`1 of ${n} match the answers. ${n - 2} not placed yet.`);
    expect(fig.textContent).toContain("✓ You matched");
    expect(fig.textContent).toContain(`✕ You chose ${wrong.label}`);
    expect(fig.textContent).toContain("– Not placed");
    expect(fig.querySelector("table")).not.toBeNull();
  });

  it("starts again: back to event 1, nothing chosen, answers hidden, and says so", () => {
    const d = e4Doc(track);
    d.querySelector("#cc-next").click();
    choose(d, 0, "real", clock.events[0].key.real);
    d.querySelector('.cc-reveal[data-event="0"]').click();
    d.querySelector("#cb-reveal").click();
    d.querySelector("#cc-reset").click();
    expect(d.querySelector("#cb-figure .sh-answers")).toBeNull();
    expect(d.querySelector("#cb-figure .g-aim")).toBeNull();
    expect(d.querySelector("#cb-reveal").textContent).toBe("Show the answers");
    expect([...d.querySelectorAll(".cc-event")].map((li) => li.hidden)).toEqual(clock.events.map((_, i) => i > 0));
    expect(d.querySelectorAll(".clock input:checked")).toHaveLength(0);
    expect(d.querySelector("#cc-1-answer").hidden).toBe(true);
    expect(d.querySelector("#cc-next").hidden).toBe(false);
    expect(d.querySelector("#announce").textContent).toMatch(/Started the Crisis Clock again/);
    expect(d.querySelector("#cb-status").textContent).toBe(boardStatus({}, clock).text);
  });

  it("has no repeated id on the page", () => {
    const ids = [...doc.querySelectorAll("[id]")].map((el) => el.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it("gives every control on the clock a unique accessible name", () => {
    const names = [...doc.querySelectorAll(".clock button, .clock label")].map((el) => el.textContent.trim());
    expect(new Set(names).size).toBe(names.length);
  });

  it("puts the answer key and every rule under a ledger claim, shown as proposed, never as attested", () => {
    const ids = [clock.claim, ...essentials4.stages.find((s) => s.kind === "abstract").principles];
    for (const id of ids) {
      expect(CLAIMS, id).toHaveProperty(id);
      expect(CLAIMS[id].attestation.source, id).toBe(CLAIMS[id].attestation.source === "practitioner" ? "practitioner" : "model");
    }
    // Japanese source titles and quotes are marked so screen readers switch voice (WCAG 3.1.2).
    expect(apaHtml("JMA. (n.d.). *緊急地震速報について* [About]. Retrieved")).toContain('<i><span lang="ja">緊急地震速報について</span></i>');
    expect(apaHtml("Plain English only.")).not.toContain("lang=");
    for (const id of ["real-alerts-never-ask", "wea-us", "jma-eew-seconds", "jma-fake-eew", "au-scams-framework", "colorado-chatbot-disclosure", "public-warning-duty", "gdpr-health-special", "gdpr-breach-clock", "hipaa-breach-clock", "nis2-reporting", "dora-reporting", "ai-public-text-disclosure", clock.claim]) {
      expect(CLAIMS[id].attestation.source, id).toBe("model");
      expect(CLAIMS[id].attestation.by, id).toBeNull();
    }
  });
});
