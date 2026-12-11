/**
 * Essentials 4 — When a Crisis Calls.
 *
 * An essential, like Essentials 1 to 3: taken at any point. It keeps n: 16
 * for its page address; learners see "Essentials 4".
 *
 * Backward design: objectives approved by David on 2026-12-10 (E4.2 and E4.4
 * split into two sentences each to meet the 35-word limit, wording confirmed
 * the same day), then the warm-up and check (approved the same day). The
 * stages are designed and approved (docs/lesson-16-design.md) but not built:
 * the concrete stage will be the `crisis-clock` exercise ("Crisis Clock"),
 * the pictorial a coordination board. No item here quotes a legal deadline;
 * those wait until their sources are opened (see the design doc's Sources).
 */

export default {
  n: 16,
  category: "essentials",
  label: "Essentials 4",
  idPrefix: "E4",
  slug: "when-a-crisis-calls",
  title: "When a Crisis Calls",
  ready: false,
  objectivesApproved: "2026-12-10",
  framing:
    "In an emergency, real alerts arrive and so do scams that copy them. Calls and messages seem to come from your bank or your clinic. This lesson shows how to tell them apart, and who needs to act.",
  objectives: [
    {
      id: "E4.1",
      bloom: "understand",
      text: "Explain how a real emergency alert, and a real contact from your bank or healthcare provider, differ from an impersonation. Use the rules that bind them where you live."
    },
    {
      id: "E4.2",
      bloom: "apply",
      text: "Respond to a call or message that claims to come from your bank or healthcare provider during an emergency. Check it against how they really work, refuse what they never ask for, and confirm on an official channel."
    },
    {
      id: "E4.3",
      bloom: "analyze",
      text: "Sort the events of a fast-moving emergency by who needs to act, which rule applies and how soon."
    },
    {
      id: "E4.4",
      bloom: "evaluate",
      text: "Judge a public message written during an emergency, perhaps drafted by AI. Check that it is accurate, says it used AI where the law requires, and tells people how to check it is genuine."
    }
  ],
  warmup: {
    minutes: 5,
    items: [
      {
        id: "w1",
        targets: ["E4.1"],
        prompt:
          "An emergency alert pops up on your phone. A minute later, a text asks you to confirm your details to keep getting alerts. Is that part of the same alert?",
        expected: "Many say yes. Note who says a real alert never asks for details."
      },
      {
        id: "w2",
        targets: ["E4.2"],
        prompt:
          "In a flood, your bank calls. It says your money is at risk and must move to a safe account now. Why might that feel right?",
        expected:
          "Most say the emergency makes it believable. Note who says a real bank never asks you to move money."
      },
      {
        id: "w3",
        targets: ["E4.3"],
        prompt:
          "A storm knocks out a bank's computers and fake bank calls start the same morning. Who should know first?",
        expected:
          "Most name one person or team. Note who says different people need to know different things, and at different times."
      },
      {
        id: "w4",
        targets: ["E4.4"],
        prompt: "A company posts an update during an emergency. How could you tell if it is really from them?",
        expected:
          "Most say the logo. Note who says to check it on the company's own site or a number you already have."
      }
    ]
  },
  stages: [],
  check: {
    minutes: 10,
    items: [
      {
        id: "p1",
        targets: ["E4.1"],
        prompt: "Name two ways a real emergency alert differs from a scam that copies it.",
        crit:
          "Names two: a real alert doesn't ask for personal details, doesn't need your number, and points to an official site or number. Reteach if they trust a message because it arrived during the emergency."
      },
      {
        id: "p2",
        targets: ["E4.2"],
        prompt:
          "During a flood, a text says it's from your clinic. It asks for your insurance number to move your records. What do you do?",
        crit:
          "Doesn't reply or tap the link. Calls the clinic on a number they already have. Students tell a trusted adult first. Reteach if they'd send part of the number \"to be safe\"."
      },
      {
        id: "p3",
        targets: ["E4.3"],
        prompt:
          "Three things happen in one morning: a real alert, a fake bank call, and the clinic's booking system going down. For each, who acts and how soon?",
        crit:
          "Gives each event its own owner. Says some need action at once and some start a reporting clock. Students name a trusted adult, the bank and the clinic on official numbers. Reteach if one person handles everything, or nobody owns an event."
      },
      {
        id: "p4",
        targets: ["E4.4"],
        prompt: "Read this AI-drafted update (shown on the page). What would you change before it goes out?",
        crit:
          "Removes anything unchecked. Adds where to confirm it's genuine. Says it was made with AI where the rules require. Reteach if they'd post it because it sounds official."
      }
    ]
  }
};
