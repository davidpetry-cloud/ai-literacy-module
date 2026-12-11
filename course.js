/**
 * Course definition — SOURCE OF TRUTH for what exists.
 *
 * Built by backward design: objectives first, then the evidence that shows
 * each one was met (pre/post checks), then the activities (CPA stages).
 * tests/alignment.test.js enforces that order — a lesson cannot be marked
 * ready until every objective has an activity and a matched pre/post item.
 */

import lesson01 from "./lessons/lesson-01.js";
import lesson02 from "./lessons/lesson-02.js";
import lesson03 from "./lessons/lesson-03.js";
import lesson04 from "./lessons/lesson-04.js";
import lesson05 from "./lessons/lesson-05.js";
import lesson06 from "./lessons/lesson-06.js";
import lesson07 from "./lessons/lesson-07.js";
import lesson08 from "./lessons/lesson-08.js";
import lesson09 from "./lessons/lesson-09.js";
import lesson10 from "./lessons/lesson-10.js";
import lesson11 from "./lessons/lesson-11.js";
import lesson12 from "./lessons/lesson-12.js";
import lesson13 from "./lessons/lesson-13.js";
import lesson14 from "./lessons/lesson-14.js";
import lesson15 from "./lessons/lesson-15.js";
import lesson16 from "./lessons/lesson-16.js";

/** One core, three contexts. Only the concrete stage and ARCS relevance vary. */
export const TRACKS = {
  educators: {
    label: "Educators",
    short: "Teachers and school staff",
    who: "K–12 teachers and school staff using AI for planning, feedback and communication"
  },
  professionals: {
    label: "Professionals",
    short: "Adults using AI at work",
    who: "Adults using AI at work for writing, research, summaries and analysis"
  },
  students: {
    label: "Students",
    short: "Grades 9 to 12",
    who: "Grades 9–12 learners using AI for study, research and writing"
  }
};

export const TRACK_IDS = Object.keys(TRACKS);

/** Revised Bloom's taxonomy (Anderson & Krathwohl, 2001), lowest to highest. */
export const BLOOM = ["remember", "understand", "apply", "analyze", "evaluate", "create"];

/** Named channels for per-lesson access notes. Never a boilerplate paragraph. */
export const ACCESS_CHANNELS = ["vision", "hearing", "language", "attention", "motor", "memory"];

/**
 * Kirkpatrick evaluation plan. Levels 1–3 are built into every lesson;
 * level 4 belongs to whoever adopts the course, and saying so is more honest
 * than pretending a static site can measure organisational results.
 */
export const EVALUATION = {
  1: {
    name: "Reaction",
    how: "Exit ticket each lesson: a 1–5 relevance rating plus one open question. The rating measures ARCS Relevance directly, so a low score points at the track examples, not the learner."
  },
  2: {
    name: "Learning",
    how: "Parallel pre- and post-check items for every objective. Gain is read per objective, so a flat result names which idea to reteach."
  },
  3: {
    name: "Behavior",
    how: "Each lesson ends with a transfer commitment for the learner's own context, and a two-week follow-up: bring one AI output you used and show what you checked."
  },
  4: {
    name: "Results",
    how: "Out of scope for the course itself. An adopting school or team measures it — for example, errors caught before AI-assisted work was sent, compared with before the course."
  }
};

/** How a lesson is named to learners: "Lesson 3", or its own label in another category ("Essentials 1"). */
export const lessonLabel = (l) => l.label ?? `Lesson ${l.n}`;
/** The numbered course, and the essentials: habits anyone needs, taken at any point. */
export const mainLessons = () => COURSE.lessons.filter((l) => !l.category);
export const essentials = () => COURSE.lessons.filter((l) => l.category === "essentials");

/** The lessons fall into three themes, and each theme has one colour (David, 2026-10-16). */
export const GROUPS = [
  { id: "using", name: "Using AI well", lessons: [1, 2, 3, 4, 5] },
  { id: "building", name: "Building for people", lessons: [6, 7, 8] },
  { id: "manipulation", name: "Recognising manipulation", lessons: [9, 10, 11, 12] }
];
export const groupOf = (lesson) => GROUPS.find((g) => g.lessons.includes(lesson.n));

export const COURSE = {
  title: "Human-Centered AI Literacy",
  // Shown on every lesson and the hub, so printed handouts carry it too.
  author: "David Petry",
  tagline: "Using AI well, and protecting the people it touches.",
  framing:
    "Twelve lessons on using AI the way a careful professional uses any source. Learn what it is, how to ask it well, how to check what it says, and who signs off. Then judge what it builds, keep people at the center, and spot manipulation, from people and from AI. Essentials, such as staying secure, fit in at any point.",
  minutes: 45,
  lessons: [lesson01, lesson02, lesson03, lesson04, lesson05, lesson06, lesson07, lesson08, lesson09, lesson10, lesson11, lesson12, lesson13, lesson14, lesson15, lesson16]
};

export function getLesson(n) {
  return COURSE.lessons.find((l) => l.n === Number(n)) ?? null;
}
