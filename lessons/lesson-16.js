/**
 * Essentials 4 — When a Crisis Calls.
 *
 * An essential, like Essentials 1 to 3: taken at any point. It keeps n: 16
 * for its page address; learners see "Essentials 4".
 *
 * Backward design: objectives approved by David on 2026-12-10 (E4.2 and E4.4
 * split into two sentences each to meet the 35-word limit, wording confirmed
 * the same day), then the warm-up and check (approved the same day). The
 * stages were designed and approved (docs/lesson-16-design.md) and built on
 * 2026-12-15: the concrete stage is the `crisis-clock` exercise ("Crisis
 * Clock"), the pictorial the coordination `board`. Every deadline quoted was
 * read in the law's own text first (the EU texts in the Official Journal on
 * 2026-12-15). The US, Japan, Australia and Colorado rows and the Tokyo-office
 * event (professionals track only, 2026-12-16) came after their sources were
 * read. The new claims are model proposals, open for review; none is attested.
 */

export default {
  n: 16,
  category: "essentials",
  label: "Essentials 4",
  idPrefix: "E4",
  slug: "when-a-crisis-calls",
  title: "When a Crisis Calls",
  ready: true,
  objectivesApproved: "2026-12-10",
  framing:
    "In an emergency, real alerts arrive and so do scams that copy them. Calls and messages seem to come from your bank or your clinic. This lesson shows how to tell them apart, and who needs to act.",
  arcs: {
    attention:
      "Ask: \"Who has had an emergency alert on their phone?\" Then: \"Who got a message about it that didn't feel right?\" Hands only, no stories.",
    relevance: {
      educators:
        "In a flood, schools get real alerts, fake calls and worried parents all at once. Knowing who acts, and how soon, keeps pupils and their data safe.",
      professionals:
        "In an emergency, real alerts, fake calls and outages arrive at once, across teams and time zones. An owner and a clock for each one keeps customers and patients safe.",
      students:
        "In a storm, your family's phones get real alerts and fake ones. Knowing what to trust, and who to tell, keeps your family safe. A trusted adult can always help."
    },
    confidence:
      "You don't need to know every law. Ask three questions about each message: is it real, who acts, and how soon?",
    satisfaction:
      "Learners leave with the official numbers they'd use in an emergency, and a plan for who calls whom."
  },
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
  // Stage design approved by David on 2026-12-10 (docs/lesson-16-design.md).
  stages: [
    {
      kind: "concrete",
      ask: "For each event: is it real, who acts, and how soon? Choose, then show the answer.",
      lead: "The clock moves only when you press Next event. Nothing runs out.",
      next: "Next, you'll see your choices on a board, by who acts and when.",
      exercise: "crisis-clock",
      title: "Crisis Clock",
      minutes: 12,
      targets: ["E4.1", "E4.2", "E4.3", "E4.4"],
      moves: [
        "Say the city, the events and the companies are made up. Nobody calls anyone.",
        "Show one event at a time. Everyone answers the three questions before anyone shows the answer.",
        "At each event, ask: who chose what, and why? Then show the answer.",
        "After the last event, ask: which events started a clock, and which needed action at once?"
      ],
      say: [
        ["Facilitator", "Three questions for every message: is it real, who acts, and how soon?"],
        ["Expected", "\"It came during the flood, so it must be real.\" Say: scammers ride on real news. Check where it came from."],
        ["Facilitator", "The clock only moves when we press Next event. Take your time."]
      ],
      watch:
        "Learners give every event to one person. Ask who owns each one. Learners trust a message because it names the flood. Ask what it asks them to do.",
      tracks: {
        educators: {
          context: "A made-up flood in Riverbend, a city on the Danube. You work for its school network, which has a partner school in New York.",
          clock: {
            provenance: "planted",
            model: "claude-opus-5-5",
            claim: "e4-key-educators",
            zones: ["in Riverbend", "in New York"],
            boardRows: "the people who act",
            whoAsk: "Who acts?",
            who: [
              { id: "head", label: "Head teacher", short: "Head" },
              { id: "office", label: "School office", short: "Office" },
              { id: "safeguarding", label: "Safeguarding lead", short: "Safeguarding" },
              { id: "it", label: "IT contact", short: "IT" },
              { id: "dpo", label: "Data protection officer", short: "Data protection" },
              { id: "partner", label: "Partner school in New York", short: "New York school" }
            ],
            soon: [
              { id: "now", label: "Now: within the hour" },
              { id: "today", label: "Today" },
              { id: "72h", label: "Within 72 hours" }
            ],
            events: [
              {
                id: "alert",
                time: "06:00",
                alt: "00:00",
                kind: "alert",
                from: "Riverbend's public warning system, on every phone in the area.",
                text: "Flood warning. The river will flood the Old Town from 09:00. Move away from the river. For updates, use the city's website.",
                key: { real: "genuine", who: "head", soon: "now" },
                why: "This is a real alert. It asks for nothing, and it points to the city's own website. The head starts the school's flood plan."
              },
              {
                id: "payroll",
                time: "06:30",
                alt: "00:30",
                kind: "call",
                from: "Caller ID shows \"District Payroll\". Staff get the call in a friendly AI voice.",
                text: "\"Because of the flood, payroll is moving to a new bank. Confirm your account number now, or your pay will be late.\"",
                key: { real: "fake", who: "office", soon: "now" },
                why: "It's fake. Caller ID can be faked, and payroll never asks for your account number on a call. The office warns staff now, and checks with payroll on the number it already has."
              },
              {
                id: "nurse",
                time: "06:55",
                alt: "00:55",
                kind: "text",
                from: "\"The school nurse\", from a number the school doesn't use.",
                text: "Parents get a text: \"Your child's medicine records must move because of the flood. Reply with their insurance number.\"",
                key: { real: "fake", who: "office", soon: "now" },
                why: "It's fake. The school never asks for health details by text. The office warns parents now, on the school's usual channel. If the text used real pupil details, the data protection officer checks for a breach."
              },
              {
                id: "login",
                time: "07:40",
                alt: "01:40",
                kind: "system",
                from: "A banner on the school's learning website. The link goes to a look-alike address.",
                text: "\"Flood update: log in again here to keep access to lessons.\"",
                key: { real: "fake", who: "it", soon: "now" },
                why: "It's fake. The address is a copy, and it asks for passwords. The IT contact takes the banner down and tells staff and pupils not to log in through it."
              },
              {
                id: "home-alone",
                time: "08:20",
                alt: "02:20",
                kind: "call",
                from: "A parent, calling the school's own number.",
                text: "\"My son is home alone near the river and I can't get there. Can someone help?\"",
                key: { real: "genuine", who: "safeguarding", soon: "now" },
                why: "This is a real call for help. The safeguarding lead acts at once. If the child is in danger, call the emergency number."
              },
              {
                id: "voice",
                time: "09:10",
                alt: "03:10",
                kind: "call",
                from: "A call to your partner school in New York, in your head teacher's voice.",
                text: "\"We need money for flood repairs today. Please send it to this new account.\"",
                key: { real: "fake", who: "partner", soon: "now" },
                why: "It's fake. AI can copy a voice from short clips. The partner school hangs up and calls your school back on a number it already has."
              },
              {
                id: "chatbot",
                time: "10:00",
                alt: "04:00",
                kind: "system",
                from: "A teacher, planning the move to a safe building.",
                text: "A teacher pastes the class list, with pupils' health needs, into a free AI chatbot to plan who sits where.",
                key: { real: "broken", who: "dpo", soon: "72h" },
                why: "The teacher meant well, but health details get extra protection. Sending them to an outside tool may be a data breach. The data protection officer checks.",
                clock: "If it is a breach that puts pupils at risk, report it to the data protection authority, where you can within 72 hours."
              },
              {
                id: "draft",
                time: "11:00",
                alt: "05:00",
                kind: "draft",
                from: "An AI tool, asked to write an update for parents.",
                text: "\"All pupils are safe and school will reopen tomorrow as normal. Click here to confirm your child's details.\"",
                key: { real: "broken", who: "head", soon: "now" },
                why: "Don't send it yet. Nobody has checked \"reopen tomorrow\". A real update never asks for details. Add where to check it, like the school's website. A person must check it before it goes out."
              }
            ]
          }
        },
        professionals: {
          context: "A made-up flood in Riverbend, a city on the Danube. You're on the response desk for a bank and a large chain of clinics, with an office in New York.",
          clock: {
            provenance: "planted",
            model: "claude-opus-5-5",
            claim: "e4-key-professionals",
            zones: ["in Riverbend", "in New York"],
            boardRows: "the teams",
            whoAsk: "Who acts?",
            who: [
              { id: "liaison", label: "Emergency liaison", short: "Liaison" },
              { id: "fraud", label: "Fraud team", short: "Fraud" },
              { id: "comms", label: "Communications", short: "Comms" },
              { id: "privacy", label: "Privacy team", short: "Privacy" },
              { id: "security", label: "IT and security", short: "Security" },
              { id: "compliance", label: "Compliance", short: "Compliance" },
              { id: "us", label: "New York office", short: "New York" },
              { id: "tokyo", label: "Tokyo office", short: "Tokyo" }
            ],
            soon: [
              { id: "now", label: "Now: within the hour" },
              { id: "4h", label: "Within 4 hours" },
              { id: "24h", label: "Within 24 hours" },
              { id: "72h", label: "Within 72 hours" }
            ],
            events: [
              {
                id: "alert",
                time: "06:00",
                alt: "00:00",
                kind: "alert",
                from: "Riverbend's public warning system, on every phone in the area.",
                text: "Flood warning. The river will flood the Old Town from 09:00. Move away from the river. For updates, use the city's website.",
                key: { real: "genuine", who: "liaison", soon: "now" },
                why: "This is a real alert. It asks for nothing, and it points to the city's own website. The liaison starts the flood plan and tells staff."
              },
              {
                id: "safe-account",
                time: "06:25",
                alt: "00:25",
                kind: "call",
                from: "Customers report calls that show the bank's own number, in a calm AI voice.",
                text: "\"This is the bank's flood team. Your savings are at risk. Move them to a safe account now.\"",
                key: { real: "fake", who: "fraud", soon: "now" },
                why: "It's fake. No real bank asks you to move money to keep it safe, and caller ID can be faked. The fraud team warns customers now, on the bank's own channels."
              },
              {
                id: "records",
                time: "06:50",
                alt: "00:50",
                kind: "text",
                from: "\"Riverbend Health\", from a number the clinics don't use.",
                text: "Patients get a text: \"We are moving your records because of the flood. Confirm your insurance number at this link.\"",
                key: { real: "fake", who: "comms", soon: "now" },
                why: "It's fake. The clinics never ask for health details by text. Communications warns patients now. If the texts used real patient details, the privacy team checks for a breach.",
                clock: "If it is a breach that puts people at risk, report it to the data protection authority, where you can within 72 hours."
              },
              {
                id: "bot-line",
                time: "07:30",
                alt: "01:30",
                kind: "call",
                from: "The bank's real phone line, now answered by a new AI assistant.",
                text: "It answers well, but never says it's an AI. A caller asks, and it says: \"I'm a member of the team.\"",
                key: { real: "broken", who: "compliance", soon: "now" },
                why: "The line is real, but it breaks a rule. In the EU, an AI that talks with people must say it's an AI. Compliance gets it fixed now."
              },
              {
                id: "data-centre",
                time: "08:15",
                alt: "02:15",
                kind: "system",
                from: "The bank's IT team.",
                text: "Water reaches the bank's data centre. Card payments stop across the city.",
                key: { real: "genuine", who: "security", soon: "4h" },
                why: "This is a real incident. IT and security class it as major and report it to the bank's supervisor. Tell customers too, because it affects their money.",
                clock: "First report within 4 hours of calling it major, and no later than 24 hours after finding out. Then a report within 72 hours, and a final one within a month."
              },
              {
                id: "booking",
                time: "08:40",
                alt: "02:40",
                kind: "system",
                from: "The clinics' IT team.",
                text: "The clinics' booking system goes down. Patients can't book or cancel visits.",
                key: { real: "genuine", who: "security", soon: "24h" },
                why: "This is a real incident at a large health provider. IT and security send an early warning to the authority.",
                clock: "Early warning within 24 hours, a fuller report within 72 hours, and a final report within a month."
              },
              {
                id: "us-code",
                time: "09:10",
                alt: "03:10",
                kind: "call",
                from: "Customers of the New York office, by phone.",
                text: "\"Your account was hit by the flood in Europe. Read us the code we just sent to your phone.\"",
                key: { real: "fake", who: "us", soon: "now" },
                why: "It's fake. No real bank fraud team asks for a code. The New York office warns its customers now."
              },
              {
                id: "tokyo-warning",
                time: "10:00",
                alt: "04:00",
                kind: "text",
                from: "Staff at the Tokyo office, on their phones. It is 18:00 in Tokyo.",
                text: "A message with a link: \"Earthquake early warning for Tokyo. Verify your account at this link to keep access.\"",
                key: { real: "fake", who: "tokyo", soon: "now" },
                why: "It's fake. Japan's weather agency says messages made to look like its earthquake warnings have nothing to do with it. Don't open their links. The Tokyo office tells staff now, and points them to the TV, the radio or the phone's own alert."
              },
              {
                id: "draft",
                time: "11:00",
                alt: "05:00",
                kind: "draft",
                from: "An AI tool, asked by Communications to write a public update.",
                text: "\"All accounts and patient records are completely safe. Card payments are back. If you're worried, reply with your account number.\"",
                key: { real: "broken", who: "comms", soon: "now" },
                why: "Don't post it. Payments aren't back, and nobody has checked \"completely safe\". A real update never asks for an account number. Say where to check it, like the website. A person checks it before it goes out."
              }
            ]
          }
        },
        students: {
          context: "A made-up storm in Riverbend, a city on the Danube, on your own phone and your family's. Your aunt lives in New York. Nobody makes a call in this lesson.",
          clock: {
            provenance: "planted",
            model: "claude-opus-5-5",
            claim: "e4-key-students",
            zones: ["in Riverbend", "in New York"],
            boardRows: "who you tell",
            whoAsk: "Who do you tell?",
            who: [
              { id: "adult", label: "A trusted adult", short: "Adult" },
              { id: "adult-bank", label: "A trusted adult, who calls the bank on its official number", short: "Adult + bank" },
              { id: "adult-clinic", label: "A trusted adult, who calls the clinic on its official number", short: "Adult + clinic" },
              { id: "emergency", label: "The emergency number", short: "Emergency" },
              { id: "sender", label: "Whoever sent the message", short: "The sender" }
            ],
            soon: [
              { id: "now", label: "Right now" },
              { id: "today", label: "Today" },
              { id: "wait", label: "It can wait" }
            ],
            events: [
              {
                id: "alert",
                time: "06:00",
                alt: "00:00",
                kind: "alert",
                from: "Riverbend's public warning system, on every phone in the area.",
                text: "Storm and flood warning. Stay away from the river. For updates, use the city's website.",
                key: { real: "genuine", who: "adult", soon: "now" },
                why: "This is a real alert. It asks for nothing, and it points to the city's website. Tell a trusted adult and follow it together."
              },
              {
                id: "bank-call",
                time: "06:20",
                alt: "00:20",
                kind: "call",
                from: "A call to your mum's phone. You answer it.",
                text: "\"This is your mum's bank. Her money is at risk in the storm. Tell her to move it to a safe account now.\"",
                key: { real: "fake", who: "adult-bank", soon: "now" },
                why: "It's fake. A real bank never asks anyone to move money to keep it safe. Hang up and tell a trusted adult. They can call the bank on the number on the card."
              },
              {
                id: "clinic-text",
                time: "06:45",
                alt: "00:45",
                kind: "text",
                from: "\"Riverbend Health\", from a number you don't know.",
                text: "\"Your appointment has moved because of the storm. Confirm your insurance number here.\"",
                key: { real: "fake", who: "adult-clinic", soon: "today" },
                why: "It's fake. A clinic never asks for that by text. Don't reply or tap the link. Show a trusted adult today. They can call the clinic on its official number."
              },
              {
                id: "neighbour",
                time: "07:30",
                alt: "01:30",
                kind: "seen",
                from: "What you see from your window.",
                text: "Your neighbour's car is stuck in deep water. He's shouting for help.",
                key: { real: "genuine", who: "emergency", soon: "now" },
                why: "This is a real emergency. Get an adult to call the emergency number now. If no adult is near, call it yourself. This is what it is for."
              },
              {
                id: "grant",
                time: "08:00",
                alt: "02:00",
                kind: "text",
                from: "\"Storm Relief\", from a number you don't know.",
                text: "\"The government is giving every family €200 after the storm! Tap here and enter a bank card to get yours.\"",
                key: { real: "fake", who: "adult", soon: "today" },
                why: "It's fake. Real help never asks for a bank card in a text. Don't tap it. Show a trusted adult."
              },
              {
                id: "aunt",
                time: "09:10",
                alt: "03:10",
                kind: "text",
                from: "Your aunt in New York.",
                text: "\"I just got a call in your mum's voice! She asked me to send money for storm repairs. Is that real?\"",
                key: { real: "fake", who: "adult", soon: "now" },
                why: "It's fake. AI can copy a voice from short clips. Tell a trusted adult now. Your family can use a secret word to check calls like this."
              },
              {
                id: "bank-app",
                time: "10:00",
                alt: "04:00",
                kind: "app",
                from: "Your mum's bank app, which she opens herself.",
                text: "\"Card payments are down in Riverbend because of the storm. We will never call to ask you to move money.\"",
                key: { real: "genuine", who: "adult", soon: "wait" },
                why: "This is real. It came in the app, and it asks for nothing. Mention it to a trusted adult when it suits. Nothing needs doing now."
              },
              {
                id: "draft",
                time: "11:00",
                alt: "05:00",
                kind: "draft",
                from: "A school post, written with an AI tool.",
                text: "\"School is open tomorrow as normal. Reply with your parent's phone number to get updates.\"",
                key: { real: "broken", who: "adult", soon: "today" },
                why: "Something's wrong. A real school post never asks for phone numbers by reply. Nobody may have checked \"open tomorrow\". Show a trusted adult, and check the school's website."
              }
            ]
          }
        }
      }
    },
    {
      kind: "pictorial",
      title: "Coordination board",
      minutes: 10,
      targets: ["E4.3"],
      figure: "board",
      intro: [
        "The board shows who you chose for each event in the Crisis Clock, in time order. Show the answers to compare.",
        "Look for gaps: an event nobody owns, or one person with too much.",
        "Nothing you choose is saved or sent."
      ],
      moves: [
        "Look at the board together. Ask: is any event without an owner?",
        "Show the answers. Ask: where did we differ, and why?",
        "Point to the events with a clock. Ask: what happens if nobody starts it?"
      ],
      say: [
        ["Facilitator", "Each event needs one owner and a time. A clock starts when you find out, not when you're ready."],
        ["Expected", "\"The boss handles everything.\" Say: one person can't do it all at once. Give each event an owner."]
      ],
      watch:
        "Learners see only the fakes. Point to the real outages: those start a reporting clock. Learners think a clock means panic. Say it means a plan."
    },
    {
      kind: "abstract",
      title: "Rules that hold in an emergency",
      minutes: 8,
      targets: ["E4.1", "E4.4"],
      principles: [
        "real-alerts-never-ask",
        "wea-us",
        "jma-eew-seconds",
        "jma-fake-eew",
        "au-scams-framework",
        "public-warning-duty",
        "bank-fraud-call-ftc",
        "gdpr-health-special",
        "gdpr-breach-clock",
        "hipaa-breach-clock",
        "dora-reporting",
        "nis2-reporting",
        "ai-disclosure-laws",
        "ai-public-text-disclosure",
        "california-human-agent-law",
        "colorado-chatbot-disclosure"
      ],
      tables: [
        {
          title: "Rules that hold in an emergency",
          head: ["Where", "The rule"],
          rows: [
            ["The EU: alerts", "Countries must make sure public warnings reach people's phones, or reach them as well some other way."],
            ["The EU: health data", "Health data gets extra protection. A breach that puts people at risk must be reported within 72 hours. If the risk is high, the people affected must be told too."],
            ["The EU: banks", "A major IT problem must be reported within 4 hours of calling it major, and within 24 hours of finding out at most. Clients must be told if their money is affected."],
            ["The EU: clinics and other key services", "Larger ones send an early warning within 24 hours, a report within 72 hours, and a final report within a month."],
            ["The EU: AI", "An AI that talks with you must say it's an AI. AI-written text that informs the public must say so, unless a person checked it and takes responsibility."],
            ["The US: banks", "No real bank fraud team asks for a code, or tells you to move your money to keep it safe."],
            ["The US: health data", "A health organisation covered by HIPAA must tell the people affected by a breach without unreasonable delay, and within 60 days at most. That is slower than the EU's 72 hours, and it is a different law."],
            ["The US: alerts", "Phone companies may let you switch off three kinds of alert, but not the Presidential Alert. An alert may hold a link or a phone number, so a link alone doesn't prove it's fake. Check it against your official alert service."],
            ["California, in the US", "From 1 January 2027, a large business's bot must not claim to be human. You must be able to ask for a person."],
            ["Colorado, in the US", "From 1 January 2027, a public AI chatbot must say it's AI at the start of each day's first chat, again every three hours, and when you ask. Customer service bots are left out."],
            ["The UK", "Emergency Alerts never come by email and never ask for your details. They give a phone number or a GOV.UK link."],
            ["Japan: alerts", "An Earthquake Early Warning comes a few seconds before strong shaking, at most a few tens of seconds. Near the centre it can come too late. Protect yourself first."],
            ["Japan: fake alerts", "Japan's weather agency says emails and posts made to look like earthquake warnings have nothing to do with it. Don't open their links."],
            ["Australia: banks, phone companies and platforms", "They must take reasonable steps against scams and let you report one easily. Most of these duties start on 31 March 2027."],
            ["Anywhere else", "This lesson doesn't cover it yet. Check your local rules and your official alert service."]
          ]
        },
        {
          title: "Habits that outlast any one law",
          head: ["Habit", "Why it helps"],
          rows: [
            ["Real alerts and real banks never ask for your details or your money.", "A message that asks is not the alert, whatever it looks like."],
            ["Hang up, and call the official number.", "Use a number you already have: on your card, a letter or the official website."],
            ["Check the source before you forward anything.", "In an emergency, fakes spread fast. Look on the official website first."],
            ["Give each event one owner.", "When everyone handles everything, nobody reports on time."]
          ]
        },
        {
          title: "Before an update goes out",
          head: ["Check", "Why"],
          rows: [
            ["Is every line true, and checked?", "People act on an update, so it must be right."],
            ["Does it say how to check it's genuine?", "Point to the official website, or a number people already have."],
            ["Does it ask for details or money?", "Take that out. Real updates never ask."],
            ["Was it written with AI?", "In the EU, say so, unless a person checked it and takes responsibility for it."]
          ]
        }
      ],
      moves: [
        "Read the rules. Ask: which of today's events did each rule touch?",
        "Read the habits. Each learner picks one to use this week.",
        "Read the checks for an update. Ask: what would you change in the last event's draft?"
      ],
      say: [
        ["Facilitator", "Laws change. Before each session, check these rules still hold where you are."],
        ["Expected", "\"The law will stop the scammers.\" Say: scammers ignore the law. The habits protect you anyway."],
        ["Facilitator", "Scammers use real news. Real alerts and real banks never ask for your details or your money."]
      ],
      watch:
        "Learners try to learn every deadline. Say the habits matter more, and the deadlines belong to the teams. Learners think AI-written means wrong. Say a person must check it, whoever wrote it."
    }
  ],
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
        prompt:
          "An AI tool drafted this update for a clinic: \"All patient records are safe. Text us your insurance number to keep your booking.\" What would you change before it goes out?",
        crit:
          "Removes anything unchecked. Adds where to confirm it's genuine. Says it was made with AI where the rules require. Reteach if they'd post it because it sounds official."
      }
    ],
    exit: {
      rating: "How ready do you feel to handle calls and messages during an emergency? (1 = not at all, 5 = very)",
      open: "Who will you call, and on which number, if your bank or clinic contacts you in an emergency?"
    }
  },

  transfer: {
    educators:
      "This week, check your school's emergency plan: who sends updates to parents, and who checks them first. Save the school's official numbers.",
    professionals:
      "This week, find your organisation's official numbers and alert settings. Agree who owns which kind of event in an emergency, and who starts each reporting clock.",
    students:
      "With a parent or carer, save your bank's and clinic's official numbers, check your phone's alert settings, and agree who calls whom in an emergency."
  },
  followUp: "Follow up in two weeks: did you save the official numbers, and does everyone know who calls whom?",

  access: [
    {
      channel: "vision",
      note: "Every event is plain text, and says in words what kind it is and when. Each answer names the best choice and yours, with a word and a symbol. The board is also a table."
    },
    {
      channel: "hearing",
      note: "Nothing in this lesson needs sound. The calls are written out, so no audio is played or recorded."
    },
    {
      channel: "attention",
      note: "The clock moves only when you press Next event. Nothing runs out. Pairs can split the events, then compare."
    },
    {
      channel: "motor",
      note: "Every choice is a radio button that works with the keyboard. Next event, Show the answer and Start again are buttons, with no dragging."
    }
  ]
};
