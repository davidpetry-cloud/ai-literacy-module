/**
 * Every factual claim this course makes about AI, as an attestation-ledger
 * record. Status is never stored here — resolveStatus() derives it from the
 * attestation block, so an attested claim lapses unless somebody re-checks it.
 *
 * Claims about how AI tools behave date quickly. That is the point of putting
 * them here rather than in lesson prose: a stale claim shows as Lapsed on the
 * page instead of quietly going wrong.
 *
 * To attest a claim, replace its attestation block with:
 *   { source: "practitioner", by: "David Petry", role: "...",
 *     basis: "what it is grounded in", verified: "YYYY-MM-DD" }
 * The original model proposal is kept in git history. Do not edit the text of
 * a claim while attesting it — if the wording is wrong, reject it with a
 * reason and propose a replacement.
 *
 * The easier way (David, 2026-10-21): run `npm run attest` in a terminal. The
 * attestation desk writes your sign-off to attestations.js, and the block at
 * the end of this file applies it, so nothing here needs editing or deleting.
 */

import { ATTESTATIONS } from "./attestations.js";

const proposedBy = (rationale, model = "claude-opus-5-5") => ({
  source: "model",
  model,
  rationale,
  by: null,
  verified: null
});

export const CLAIMS = {
  "model-predicts": {
    text: "A language model writes by repeatedly predicting a likely next piece of text, based on patterns learned from its training data. It does not look answers up in a stored table of facts.",
    attestation: {
    source: "practitioner",
    by: "David Petry",
    role: "Course author and UX lead",
    basis: "Checked against Jurafsky & Martin, Speech and Language Processing, 3rd ed. draft (Aug 2026), ch. 7 'Transformers and Pretraining': generation is repeated next-token prediction from patterns learned in pretraining, not lookup in a table of facts.",
    verified: "2026-09-24",
    ttlDays: 1095,
      supersedes: { source: "model", model: 
    "claude-opus-5-5" },
      }
    },
  "retrieval-still-generated": {
    text: "Some AI tools add a search or retrieval step that pulls in documents first. The answer is still generated text, and it can misstate or overstate what those documents say.",
    attestation: {
    source: "practitioner",
    by: "David Petry",
    role: "Course author and UX lead",
    basis: "Checked against Lewis et al. (2020), NeurIPS 33, arXiv:2005.11401, and Jurafsky & Martin 3rd ed. draft ch. 11: retrieved passages condition a generator; the answer is still generated text.",
    verified: "2026-09-24",
    ttlDays: 1095,
      supersedes: { source: "model", model: 
    "claude-opus-5-5" },
      }
    },
    "fluency-not-evidence": {
    text: "How confident an AI output sounds is not a reliable signal of whether it is correct.",
    attestation: {
    source: "practitioner",
    by: "David Petry",
    role: "Course author and UX lead",
    basis: "Checked against Xiong et al. (2024), ICLR, 'Can LLMs Express Their Uncertainty?': verbalized confidence is overconfident, with many incorrect answers at high confidence; supports 'not a reliable signal', not 'no signal'.",
    verified: "2026-09-24",
    ttlDays: 730,
      supersedes: { source: "model", model: 
    "claude-opus-5-5" },
      }
    },
    "risk-zones": {
    text: "AI outputs are most likely to be wrong on specific numbers and dates, on citations and quotations, and on recent or niche information.",
    attestation:  {
    source: "practitioner",
    by: "David Petry",
    role: "Course author and UX lead",
    basis: "Checked against Kandpal et al. (2023), ICML (proceedings.mlr.press). Numbers, dates, citations and quotes. Walters & Wilder (2023), Sci. Rep. 13:14045.",
    verified: "2026-09-24",
    ttlDays: 1095,
      supersedes:  { source: "model", model:
    "claude-opus-5-5" },    
      }     
    },
    "l1-key-educators": {
    text: "The answer key for the Lesson 1 educators passage is correct: each sentence's label matches its cited source, and the no-source sentence has no real study behind it.",
    attestation: {
    source: "practitioner",
    by: "David Petry",
    role: "Course author and UX lead",
    basis: "Checked against Dunlosky, J. et al. (2013), Improving Students' Learning With Effective Learning Techniques, Psychological Science in the Public Interest 14(1), 4–58. doi:10.1177/1529100612453266. It rates practice testing high utility. Ebbinghaus published the forgetting curve in 1885 (Über das Gedächtnis), not the 1950s; the 2019 study is planted with no source; the last sentence can't be checked.",
    verified: "2026-09-24",
    ttlDays: 1095,
      supersedes:  { source: "model", model:
    "claude-opus-5-5" }, 
      }
    },
  "l1-key-professionals": {
    text: "The answer key for the Lesson 1 professionals passage is correct: each sentence's label matches its cited source, and the no-source sentence has no real survey behind it.",
    attestation: proposedBy(
      "Written with the passage. GDPR Articles 3(2)(a) and 83(5) should be checked against the published regulation before this is attested."
    )
  },
  "l1-key-students": {
    text: "The answer key for the Lesson 1 students passage is correct: each sentence's label matches its cited source, and the quoted engineer is invented.",
    attestation: proposedBy(
      "Written with the passage. The landing date and surface duration should be checked against NASA's mission record before this is attested."
    )
  },
  "prompt-parts": {
    text: "A model writes its answer from what your request says, so a clear request states what the answer needs. This course splits it into four parts: the task, the context, the constraints, and the format you want back.",
    attestation: proposedBy(
      "Check: Jurafsky & Martin (2026), Speech and Language Processing, 3rd ed. draft of 19 August 2026, ch. 1, §1.2.1 'Prompting = conditional generation = token prediction!' (pp. 7–8), on the Sources page: the model generates each word conditioned on the prompt. That supports the first sentence. The second is this course's own teaching frame, a definition rather than a finding, so nothing outside the course needs to confirm the four names. Rewritten 2026-10-23: the old wording cited 'prompting guides model providers publish', which are not on the Sources page."
    )
  },
  "gaps-get-filled": {
    text: "When a request leaves out details the output needs, a model can still write them in: plausible specifics, such as a time, a date or how a project is going, that nobody gave it.",
    attestation: proposedBy(
      "Check two Sources-page entries. (1) Jurafsky & Martin (2026), ch. 1, §1.2.1 (pp. 7–8): the model writes the most probable next words given the prompt, whether or not the prompt holds the facts. (2) Walters & Wilder (2023), Scientific Reports 13, 14045 (abstract and results): ChatGPT produced plausible citations, many of them fabricated, a documented case of invented specifics. Each track's vague output in Lesson 2 shows it on the page. Rewritten 2026-10-23: 'often' became 'can', which is what the sources support, and the basis now names listed sources."
    )
  },
  "example-steers-form": {
    text: "Putting an example of the answer you want into the request shows the model the task and the shape to follow. It helps more with the form of the answer than with getting its facts right.",
    attestation: proposedBy(
      "Check: Jurafsky & Martin (2026), ch. 1, §1.7 'Inference' (p. 19), on the Sources page: examples in a prompt are 'demonstrations' (few-shot prompting), and their main benefit 'seems more to demonstrate the task and the output format' than the right answers. Rewritten 2026-10-23: the old wording claimed tone and 'more effective than describing', which this source doesn't say, and cited no listed source."
    )
  },
  "structure-not-truth": {
    text: "A better-structured request makes an output more likely to fit what you need. It doesn't make the output reliable: any fact you didn't supply still needs checking.",
    attestation: proposedBy(
      "Check: Jurafsky & Martin (2026), ch. 1, §1.7 'Inference' (p. 19), on the Sources page: demonstrations help with the task and the output format, and even demonstrations with wrong answers still improve a system, so a well-built request shapes the form of an answer, not its truth. Lesson 1's fluency-not-evidence (Xiong et al., 2024, attested) covers the rest: a fluent answer is not evidence. Stops the lesson being read as 'good prompts give true answers'. Basis rewritten 2026-10-23 to name listed sources; the claim's wording is unchanged."
    )
  },
  "l2-key-educators": {
    text: "The answer key for the Lesson 2 educators prompt pair is correct: each part of the vague request is labelled as the request shows it, each line of the structured output is traced to the parts that caused it, and each line marked invented has no basis in the request.",
    attestation: proposedBy(
      "Written with the prompt pair. Check it by reading each request beside its output. It is a judgement about the text on the page, so no outside source is needed."
    )
  },
  "l2-key-professionals": {
    text: "The answer key for the Lesson 2 professionals prompt pair is correct: each part of the vague request is labelled as the request shows it, each line of the structured output is traced to the parts that caused it, and each line marked invented has no basis in the request.",
    attestation: proposedBy(
      "Written with the prompt pair. Check it by reading each request beside its output. It is a judgement about the text on the page, so no outside source is needed."
    )
  },
  "l2-key-students": {
    text: "The answer key for the Lesson 2 students prompt pair is correct: each part of the vague request is labelled as the request shows it, each line of the structured output is traced to the parts that caused it, and each line marked invented has no basis in the request.",
    attestation: proposedBy(
      "Written with the prompt pair. Check it by reading each request beside its output. It is a judgement about the text on the page, so no outside source is needed. Revised 2026-10-15: the task in 'Help me with my essay' was keyed missing; it is now vague, as the educators' 'Write something' is, since 'help' names a task that could mean ideas, feedback or writing (UX audit 2026-10, finding 16)."
    )
  },
  "independent-source": {
    text: "Checking a claim means comparing it with a source that doesn't depend on the AI's answer: the original study, law, dataset or organisation. Another chatbot, or a page that repeats the claim, isn't independent.",
    attestation: proposedBy(
      "Check: nothing outside the course. This is the course's definition of a check, not a research finding: a check only counts if the source could disagree with the AI, and a chatbot or a page that copies the claim can't. Attest it as a definition you agree with. Lesson 3's reveals apply it, checking each sentence against the original (Bloom 1984, Steiss et al. 2024, the FTC guide, Paruthi et al. 2016, the AAP 2014 statement, all on the Sources page). Objective 3.1 rests on it. Basis rewritten 2026-10-23: it had cited 'basic source-evaluation practice', which no listed source states.",
      "claude-opus-5-5"
    )
  },
  "citations-unreliable": {
    text: "AI tools can produce citations that look real but point to nothing. A citation that does exist can also fail to say what it's cited for.",
    attestation: proposedBy(
      "Check: Walters & Wilder (2023), Scientific Reports 13, 14045, abstract (Sources page, with its DOI): many of the citations ChatGPT gave for literature reviews were fabricated, and many real ones had errors. That supports the first sentence. The second is shown on the page: Lesson 3's educators reveal quotes Bloom (1984), a real paper cited for something it doesn't say (open its DOI and read the first page). Mata v. Avianca, Inc., 678 F. Supp. 3d 443 (S.D.N.Y. 2023), on the Sources page, is a well-known case of lawyers sanctioned for filing cases a chatbot made up; it has no link there, so it is a supporting example, not the basis. Basis rewritten 2026-10-23 to rest on a linked listed source.",
      "claude-opus-5-5"
    )
  },
  "check-fits-stakes": {
    text: "How much checking an output needs depends on what happens if it's wrong and how hard that is to undo, not on how the output sounds.",
    attestation: proposedBy(
      "Check: nothing outside the course. This is the course's own rule of thumb, a judgement rather than a measured finding, and no listed source states it in these words: attest it as reasonable, not as quoted. Its second half follows from Lesson 1's fluency-not-evidence (Xiong et al., 2024, attested): how an output sounds is not a reliable signal. Worded to rule out both 'check everything' and 'trust fluent output'. Objective 3.3 rests on it. Basis rewritten 2026-10-23: it had cited 'standard risk practice', which no listed source states.",
      "claude-opus-5-5"
    )
  },
  "l3-key-educators": {
    text: "The answer key for the Lesson 3 educators passage is correct: each sentence's label matches its cited source, the no-source sentence has no real review behind it, and each use is given a fitting level of checking.",
    attestation: proposedBy(
      "Check, all on the Sources page with DOIs: (1) Bloom (1984), Educational Researcher 13(6), first page: students tutored one to one did about two standard deviations better than in a conventional class; nothing about class size being the biggest factor, so sentence 2 is Wrong. (2) Steiss et al. (2024), Learning and Instruction 91, 101894, abstract: about 200 secondary-school essays, and trained teachers' feedback slightly better than ChatGPT's, so sentence 4 is Correct. (3) The 'Journal of Feedback Studies' review (sentence 3) is planted: there is no such journal to find. The level for each use is a judgement about consequences, not a fact. On 2026-10-14, at David's request for current sources, sentence 4 changed from Black & Wiliam (1998), 'Inside the Black Box', which it had called a review (it is the authors' short summary of their review), to Steiss et al. (2024), Learning and Instruction 91, 101894, doi:10.1016/j.learninstruc.2024.101894 (checked against Crossref). Its structured abstract (author manuscript, NSF repository) says 200 pieces of human and 200 of ChatGPT feedback on the same secondary-school essays were scored on five measures; human raters were slightly better on all but 'criteria-based', and well-trained educators gave higher-quality feedback than the free version of ChatGPT. The key stays Correct.",
      "claude-sonnet-5"
    )
  },
  "l3-key-professionals": {
    text: "The answer key for the Lesson 3 professionals passage is correct: each sentence's label matches its cited source, the no-source sentence has no real report behind it, and each use is given a fitting level of checking.",
    attestation: proposedBy(
      "Check: Federal Trade Commission, 'CAN-SPAM Act: A Compliance Guide for Business' (Sources page, linked), the list of main requirements: 'Tell recipients where you're located' (a valid physical postal address, so sentence 2 is Correct) and 'Honor opt-out requests promptly' (within 10 business days, not 30, so sentence 1 is Wrong). The Tallowmere Compliance Group report (sentence 4) is planted: there is nothing to find. The level for each use is a judgement about consequences. Revised 2026-09-24: the planted report's firm is now 'Tallowmere Compliance Group', because several real firms trade as 'Meridian Compliance'.",
      "claude-sonnet-5"
    )
  },
  "l3-key-students": {
    text: "The answer key for the Lesson 3 students passage is correct: each sentence's label matches its cited source, the no-source sentence has no real study behind it, and each use is given a fitting level of checking.",
    attestation: proposedBy(
      "Check, both on the Sources page with DOIs: (1) Paruthi et al. (2016), Journal of Clinical Sleep Medicine 12(6), 785–786, the recommendations: teenagers 13 to 18 years should sleep 8 to 10 hours per 24 hours, so sentence 2 is Correct. (2) Adolescent Sleep Working Group et al. (2014), Pediatrics 134(3), the abstract: middle and high schools should aim to start at 8:30 a.m. or later, so 'no earlier than 7:30' (sentence 4) is Wrong. The Brambleford University study (sentence 1) is planted: there is nothing to find. The level for each use is a judgement about consequences. Revised 2026-09-24: the planted study's university is now 'Brambleford University', because real institutions are named Lakeside University College.",
      "claude-sonnet-5"
    )
  },
  "attest-not-propose": {
    text: "A model can propose a value but can't attest it. Attesting means a named person takes responsibility for having checked it, on a stated basis, on a date.",
    attestation: proposedBy(
      "Check: nothing outside the course. It is a definition of attesting, the rule this course runs on, so it doesn't claim models are always wrong, only that they can't take responsibility. You can see it enforced: in the site's copy of the ledger (vendor/attestation-ledger@0.1.1/src/index.js), resolveStatus() returns 'proposed' for any record whose source is 'model', whatever else it says, and the governance tests hold it. Basis note added 2026-10-23."
    )
  },
  "attestation-lapses": {
    text: "A sign-off records a check at one point in time. Sources and rules change, so a sign-off should be treated as lapsed after a set period unless someone checks it again. The two-year window used here is this course's choice, not a standard.",
    attestation: proposedBy(
      "Check: nothing outside the course. The claim states its own window as the course's choice, so it is a rule of thumb to attest as reasonable, not a quoted standard. The first two sentences are shown in Lesson 4 itself: the educators key changed in October 2026 because England's 2015 medical-conditions guidance is under review (DfE consulted in 2026), a rule changing after it was checked. The last sentence stops learners reading 730 days (the ledger's default) as an external rule. Basis rewritten 2026-10-23: it had cited 'common practice', which no listed source states."
    )
  },
  "signer-must-know": {
    text: "The right person to sign off is someone who did the check and answers for the result. Being the most senior person, or the one who asked for the output, isn't enough on its own.",
    attestation: proposedBy(
      "Check: nothing outside the course. It defines who should sign, a judgement to attest as reasonable; each track's wrong-signer sign-off shows it on the page. Objective 4.2 rests on it. Worded around doing the check and being accountable, the two things each track's wrong-signer example lacks. Revised 2026-09-24: the old wording read as if a senior person could never be the right signer. A senior person who did the check can be."
    )
  },
  "form-not-substance": {
    text: "Software can check that a sign-off has a name and a date and hasn't lapsed. Only a person can judge whether its basis is real and whether the signer could have made the check.",
    attestation: proposedBy(
      "Check: nothing outside the course. It is shown by the course's own engine: the site's copy of the ledger, vendor/attestation-ledger@0.1.1/src/index.js, function resolveStatus(): it reads source, by, verified and ttlDays, never basis or role, so a tool's name typed into 'by' resolves as attested. Lesson 4's reveal shows this with the real engine: the 'not a person' and 'no basis' sign-offs both show Attested. The second sentence is the course's judgement that follows from that."
    )
  },
  "l4-key-educators": {
    text: "The answer key for the Lesson 4 educators sign-offs is correct: each sign-off's label matches what it shows, and exactly one of the five is sound.",
    attestation: proposedBy(
      "Check: the people and sign-offs are fictional, so check each label against the sign-off as shown, and that the lapsed one is over two years old. The sound sign-off's rule rests on two Sources-page entries: (1) Department for Education (2015), 'Supporting pupils at school with medical conditions' (December 2015 PDF, linked from the gov.uk page): p. 19, para. 20 'The child's role in managing their own medical needs' ('Wherever possible, children should be allowed to carry their own medicines'); p. 20, 'Managing medicines on school premises' (inhalers and adrenaline pens 'always readily available … not locked away', 'e.g. on school trips'); p. 23, para. 25 'Unacceptable practice'. (2) Allergy & Asthma Network, 'State laws' (linked): all 50 US states protect students' right to carry asthma and anaphylaxis medication. Revised 2026-10-14 (UX audit 2026-10, finding 13): the sound sign-off was on 'Students may not carry their own prescription medicine on trips. Staff hold it.', a rule that real guidance rejects, so a sound key on it modelled bad practice. It now reads 'On trips, students keep their own inhalers and adrenaline pens with them. Staff hold other prescription medicine.' England's statutory guidance (DfE, Supporting pupils at school with medical conditions, December 2015, read in the gov.uk PDF) says children should wherever possible carry their own medicines, that inhalers and adrenaline pens should be readily available and not locked away, 'particularly … on school trips', and that it is 'not generally acceptable practice' to prevent children from easily accessing their inhalers. The Allergy & Asthma Network's state-laws page (read 2026-10-14) says all 50 US states protect students' rights to carry and use prescribed asthma and anaphylaxis medications. DfE consulted on an update to this guidance in 2026; recheck when it is published."
    )
  },
  "l4-key-professionals": {
    text: "The answer key for the Lesson 4 professionals sign-offs is correct: each sign-off's label matches what it shows, and exactly one of the five is sound.",
    attestation: proposedBy(
      "Check: nothing outside the course. The people and sign-offs are fictional, so check each label against the sign-off as shown. The wrong-signer label is a judgement from the page: the sign-off is about how long client data is kept, and the company's data protection lead (the sound sign-off's signer), not the sales lead, answers for that. Rewritten 2026-10-23: the reveal had said 'legal and data protection set retention', an outside fact; it now judges only what the page shows. Revised 2026-09-24: the tool signer is now 'AI writing tool (verified)', replacing a product-like name."
    )
  },
  "l4-key-students": {
    text: "The answer key for the Lesson 4 students sign-offs is correct: each sign-off's label matches what it shows, and exactly one of the five is sound.",
    attestation: proposedBy(
      "Check: nothing outside the course. The people and sign-offs are fictional, so check each label against the sign-off as shown. The plastic-bottle figure is a common unsourced number; the key is about who signed it, not whether it's true. Revised 2026-09-24: the tool signer is now 'Study chatbot (self-check)', replacing a product-like name. Revised 2026-10-14: sign-off 1 said 'Our survey', yet was keyed Wrong signer because another group ran it, a fact the page never showed. It now says 'The eco group's survey', so the label matches what it shows (UX audit 2026-10, finding 9)."
    )
  },
  "error-kinds": {
    text: "This course sorts AI output errors into four kinds: fabrication (an invented detail), outdated information (once true, no longer), bias (an assumption that favours or leaves out a group), and a misread instruction (ignoring or skipping something the request said). The four are a teaching frame, not a full list.",
    attestation: proposedBy(
      "Check: nothing outside the course. The sorting is the course's own teaching frame, a definition. If you want to see that each kind happens: Jurafsky & Martin (2026), 3rd ed. draft of 19 August 2026, ch. 1 (Sources page): §1.10 'Safety and Alignment' (pp. 28–29) on stereotypes and on models that 'hallucinate', 'inventing people or facts that simply don't exist'; §1.6.2 'Instruction Tuning' (pp. 15–16) on 'failures to follow instructions'; outdated information follows from model-predicts (attested). Objective 5.1 rests on it. Rewritten 2026-10-23: 'Most AI output errors fall into…' claimed a share no listed source measures; it now says the course sorts them this way.",
      "claude-opus-5-5"
    )
  },
  "outdated-cutoff": {
    text: "A model's knowledge stops at a training cutoff, so it can state something as current that has since changed, even when it was once correct.",
    attestation: proposedBy(
      "Check: follows from model-predicts (attested; Jurafsky & Martin ch. 7): a model writes from patterns in its training data, which was gathered up to some date, so later changes aren't in it. The three answer keys show facts that changed, each with a linked source on the Sources page: IAU Resolutions B5 and B6 (2006, Pluto), the CJEU's Schrems II judgment (2020) and Implementing Decision (EU) 2023/1795 (Privacy Shield replaced), and the College Board's digital SAT (2024). Basis rewritten 2026-10-23 to point at linked sources.",
      "claude-opus-5-5"
    )
  },
  "bias-inherited": {
    text: "Models can reproduce stereotypes and one-sided assumptions from their training data, in wording that reads as neutral.",
    attestation: proposedBy(
      "Check: Jurafsky & Martin (2026), 3rd ed. draft of 19 August 2026, ch. 1 (Sources page): §1.2 (p. 7), a model that saw such sentences 'might learn to associate professors only with male pronouns'; §1.10 'Safety and Alignment' (p. 28), models generating 'harmful stereotypes' and working worse for some groups. 'In wording that reads as neutral' is the course's emphasis, shown by each track's bias sentence in Lesson 5 ('Mums can pack the lunches', 'Ask your mom or dad'). Worded as 'can reproduce', not 'always'. Basis rewritten 2026-10-23: it had cited 'widely documented', with no listed source.",
      "claude-opus-5-5"
    )
  },
  "misread-instruction": {
    text: "A model can skip or contradict a constraint in a request while the rest of the output reads well, so compare the output with the request line by line.",
    attestation: proposedBy(
      "Check: Jurafsky & Martin (2026), ch. 1, §1.6.2 'Instruction Tuning' (pp. 15–16, Sources page): pretraining alone leads to 'failures to follow instructions', which is why models are trained further to follow them, and Fig. 1.13 (p. 19) shows instruction-following prompts used to test it (IFEval). Each misread sentence in Lesson 5 breaks one line of the request, so the rest is a comparison you can make from the page. Basis rewritten 2026-10-23: it had cited 'a standard evaluation category', with no listed source.",
      "claude-opus-5-5"
    )
  },
  "checklist-specific": {
    text: "In this course, a checklist is short and each check is a specific action aimed at one kind of error. A general check such as 'does it sound right' catches none of the four kinds.",
    attestation: proposedBy(
      "Check: nothing outside the course for the first sentence; it is the course's design rule (the five-check limit is its choice), to attest as reasonable. The second follows from Lesson 1's fluency-not-evidence (Xiong et al., 2024, attested): how an output sounds is not a reliable signal, and Lesson 5's checklist builder shows 'Read it again and see if it sounds right' catching none of the four kinds. Rewritten 2026-10-23: 'works best', resting on aviation and medicine checklist practice, cited no listed source; it now states the course's rule.",
      "claude-opus-5-5"
    )
  },
  "l5-key-educators": {
    text: "The answer key for the Lesson 5 educators answer is correct: each sentence's label matches what it shows, the outdated sentence's source says what the note says, and exactly one sentence has no error.",
    attestation: proposedBy(
      "Check: the outdated sentence against the IAU's List of Resolutions (Sources page, linked), under 2006, 'Resolutions B5 and B6: Definition of a Planet in the Solar System AND Pluto' (English PDF): B5 defines a planet, B6 names Pluto a dwarf planet, so 'all nine planets' is Outdated. The request and answer are made up, so check each other label against the sentence as shown; Dr. Mara Linwood is planted. Revised 2026-10-23: the reveal cited only B5; B6 is the resolution that names Pluto. Revised 2026-09-24: the request now names everything the No error sentence says. Revised 2026-09-24: the invented guide is now 'Dr. Mara Linwood', because the old name was close to a real Yale astronomer.",
      "claude-sonnet-5"
    )
  },
  "l5-key-professionals": {
    text: "The answer key for the Lesson 5 professionals answer is correct: each sentence's label matches what it shows, the outdated sentence's source says what the note says, and exactly one sentence has no error.",
    attestation: proposedBy(
      "Check, all on the Sources page and linked to EUR-Lex: (1) CJEU, Case C-311/18 (Schrems II), judgment of 16 July 2020, the ruling at the end ('On those grounds…'): Implementing Decision 2016/1250 on the EU-US Privacy Shield 'is invalid'. (2) Commission Implementing Decision (EU) 2023/1795 of 10 July 2023, the EU-US Data Privacy Framework, which replaced it; so 'covered by the Privacy Shield' is Outdated. (3) The misread sentence breaks the plain-words rule with a real reference, GDPR Article 46(2)(c) on standard data protection clauses, which is correct in itself: open the GDPR on EUR-Lex, Article 46, paragraph 2(c). The vendor and audit are made up. Revised 2026-09-24: the No error sentence no longer adds a claim the request didn't make. Revised 2026-09-24: the vendor is no longer named, because 'Nimbus Hosting' is a real UK company.",
      "claude-sonnet-5"
    )
  },
  "l5-key-students": {
    text: "The answer key for the Lesson 5 students answer is correct: each sentence's label matches what it shows, the outdated sentence's source says what the note says, and exactly one sentence has no error.",
    attestation: proposedBy(
      "Check: College Board, 'SAT Suite of Assessments' (Sources page, linked): the SAT is now taken digitally, in the Bluebook app (in the US since spring 2024), so 'a paper test, filled in with answer bubbles' is Outdated. The workshop and its score gains are made up. Revised 2026-09-24: the answer now keeps the request's word limit, the misread sentence ignores who the reminder is for, and the bias sentence is a default assumption about families rather than a contested group statistic. Revised 2026-09-24: the outdated sentence is now 'The SAT is a paper test', because the College Board still asks students to bring a pencil for scratch work, so the old sentence was only half outdated.",
      "claude-sonnet-5"
    )
  },
  "usability-goals": {
    text: "Jakob Nielsen (1993) defines usability by five attributes: learnability, efficiency, memorability, errors (few of them, easy to recover from, and none catastrophic) and satisfaction. This course uses his five as its usability goals.",
     attestation: {
   source: "practitioner",
   by: "David Petry",
   role: "Course author and UX lead",
   basis: "Checked against Nielsen, J. (1993), Usability Engineering, Academic Press, ch. 2 'What Is Usability?': five attributes, with errors defined as few, easy to recover from and none catastrophic. Cross-checked with Nielsen Norman Group, 'Usability 101'.",
   verified: "2026-09-24",
   ttlDays: 730,
   supersedes: { source: "model", model: "claude-opus-5-5" }
 }
  },
  "design-principles": {
    text: "Each of the course's eight design principles rests on established theory. User-centricity: user-centred design (Norman and Draper, 1986). Consistency: Shneiderman's golden rules and Nielsen's heuristics. Hierarchy: the Gestalt principles of perception. Context: feedback and visibility of system status (Norman; Nielsen). User control: easy reversal and user control (Shneiderman; Nielsen). Accessibility: universal design and WCAG. Usability: Nielsen (1993). Wellbeing: value sensitive design (Friedman, 1996). Grouping them as these eight is the course's own teaching choice.",
    attestation: proposedBy(
      "Check: David's own UX standard, docs/ux-foundations.md (David, 2026-10-23: 'design-principles are in the standard of the design'): the section 'Design principles (this course's set)' names the eight, and the table under 'Where these come from' gives what each rests on; the claim matches that table. The grouping is the course's own teaching set, so the standard is the basis. Where a foundation has a link on the Sources page, it can be opened too: Nielsen (1994) heuristics #1, #3 and #4 (NN/g), WCAG 2.2 (W3C), Friedman (1996, DOI) and Wertheimer (1923, DOI); the rest are books. Sources, one per principle. User-centricity: Norman, D. A. and Draper, S. W. (eds.) (1986), User Centered System Design; ISO 9241-210 (human-centred design). Consistency: Shneiderman, B., Designing the User Interface (1987 onward), rule 'strive for consistency'; Nielsen, J. (1994), heuristic 'consistency and standards'. Hierarchy: Wertheimer, M. (1923) and the Gestalt principles of perceptual organisation, the basis of visual hierarchy. Context: Norman, D. A., The Design of Everyday Things (1988; revised 2013), feedback and visibility; Nielsen (1994), 'visibility of system status'. User control: Nielsen (1994), 'user control and freedom'; Shneiderman, 'permit easy reversal of actions' and 'keep users in control'. Accessibility: Center for Universal Design, NC State, The Principles of Universal Design (1997); W3C, WCAG 2.2. Usability: Nielsen, J. (1993), Usability Engineering; ISO 9241-11. Wellbeing: Friedman, B. (1996), 'Value-sensitive design', Interactions 3(6). Revised 2026-09-24 at David's request to anchor his set in foundational theory; the eight-way grouping and the principle-to-goal mapping remain the course's own, so no single scholar's list is implied. Earlier: the text said seven, but Lesson 7 teaches wellbeing as an eighth."
    )
  },
  "context-principle": {
    text: "A screen should always show people where they are and what just happened, for example with a message that confirms an action worked.",
    attestation: proposedBy(
      "Check: Nielsen (1994), '10 Usability Heuristics for User Interface Design', Nielsen Norman Group (Sources page, linked), heuristic #1 'Visibility of system status'. Two of Lesson 6's three screens break it with a silent action, and check item p2 turns on it."
    )
  },
  "user-control-principle": {
    text: "People should be able to go back, undo and cancel, so that one mistake doesn't cost them their work.",
    attestation: proposedBy(
      "Check: Nielsen (1994), '10 Usability Heuristics for User Interface Design', Nielsen Norman Group (Sources page, linked), heuristic #3 'User control and freedom' (undo, cancel, a clearly marked way out). All three of Lesson 6's screens break it in a different way: a final booking, a delete with no undo, and no Back button."
    )
  },
  "ai-ui-polish": {
    text: "A screen built by an AI tool can look finished while missing things people need, such as confirmation messages, clear labels, undo and accessible error messages, unless the request asks for them.",
    attestation: proposedBy(
      "Check: nothing outside the course. This is the course's judgement, to attest as reasonable, not a published finding; Lesson 6's three made-up screens show it, each polished and each missing something the request didn't ask for. It follows from gaps-get-filled and prompt-parts (now grounded in Jurafsky & Martin ch. 1 and Walters & Wilder 2023): a model builds what the request describes and fills gaps with likely defaults, and visual polish is a likely default. 'Can' is deliberate. This rests on practice more than published study, so it needs David's own judgement."
    )
  },
  "l6-key-educators": {
    text: "The answer key for the Lesson 6 educators screen is correct: each part's principle, goal and harm-and-reach placing matches what the screen does, and exactly one part has no problem.",
    attestation: proposedBy(
      "Check: nothing outside the course. The screen is made up, so check it by using the screen beside the key. Each principle is as defined in Nielsen (1994), '10 Usability Heuristics' (Sources page, linked; #1 visibility of system status, #3 user control and freedom, #4 consistency and standards, #9 help users recognise, diagnose and recover from errors), and accessibility in WCAG 2.2 (linked).The goal for each problem and its place on the grid are judgements; the reveal names a main goal and allows a second."
    )
  },
  "l6-key-professionals": {
    text: "The answer key for the Lesson 6 professionals screen is correct: each part's principle, goal and harm-and-reach placing matches what the screen does, and exactly one part has no problem.",
    attestation: proposedBy(
      "Check: nothing outside the course. The screen is made up, so check it by using the screen beside the key. Each principle is as defined in Nielsen (1994), '10 Usability Heuristics' (Sources page, linked; #1 visibility of system status, #3 user control and freedom, #4 consistency and standards, #9 help users recognise, diagnose and recover from errors), and accessibility in WCAG 2.2 (linked).Placing the red-only required labels as 'few' users assumes colour-vision and screen-reader users are a minority of this form's users; the harm for them is still high."
    )
  },
  "l6-key-students": {
    text: "The answer key for the Lesson 6 students screen is correct: each part's principle, goal and harm-and-reach placing matches what the screen does, and exactly one part has no problem.",
    attestation: proposedBy(
      "Check: nothing outside the course. The screen is made up, so check it by using the screen beside the key. Each principle is as defined in Nielsen (1994), '10 Usability Heuristics' (Sources page, linked; #1 visibility of system status, #3 user control and freedom, #4 consistency and standards, #9 help users recognise, diagnose and recover from errors), and accessibility in WCAG 2.2 (linked).Twelve required fields is filed under usability (effort) rather than user-centricity; either is defensible, and the note explains the choice. Revised 2026-10-14: part 3 (a red border with no message) was placed 'hits few', but its own note says nobody knows what to fix, which is every user (WCAG 3.3.1); it is now 'hits all', so it comes first in the fix order (UX audit 2026-10, finding 10)."
    )
  },
  "wcag-structure": {
    text: "WCAG 2.2 organises accessibility under four principles: perceivable, operable, understandable and robust. Its testable success criteria sit at three levels: A (the minimum), AA (the usual target) and AAA (the highest).",
    attestation: proposedBy(
      "Check: WCAG 2.2 (Sources page, linked): the four principles are the headings of the guidelines (1 Perceivable, 2 Operable, 3 Understandable, 4 Robust); the levels and the note on AAA are in 'Conformance', https://www.w3.org/TR/WCAG22/#conformance-reqs . W3C, Web Content Accessibility Guidelines (WCAG) 2.2, W3C Recommendation, October 2023. The W3C's conformance notes say AAA is not recommended as a general policy for entire sites, because some content can't meet it. AA as 'the usual target' reflects its use in laws and policies; check against the conformance section. The current edition of WCAG 2.2 is dated 12 December 2024; the Recommendation was first published 5 October 2023."
    )
  },
  "contrast-thresholds": {
    text: "WCAG sets contrast minimums: 4.5:1 for normal text and 3:1 for large text at level AA, 7:1 and 4.5:1 at AAA, and 3:1 for the parts of a screen you need to see to use it, such as input borders and icons.",
    attestation: proposedBy(
      "Check: WCAG 2.2 (Sources page, linked): 1.4.3 Contrast (Minimum), AA, https://www.w3.org/TR/WCAG22/#contrast-minimum ; 1.4.6 Contrast (Enhanced), AAA, https://www.w3.org/TR/WCAG22/#contrast-enhanced ; 1.4.11 Non-text Contrast, AA, https://www.w3.org/TR/WCAG22/#non-text-contrast ; 'large scale text' in the glossary, https://www.w3.org/TR/WCAG22/#dfn-large-scale . Large text is at least 18 point, or 14 point bold. The checker in Lesson 7 uses the WCAG relative-luminance formula; check a few pairs against another checker."
    )
  },
  "mindful-ux": {
    text: "Interfaces can steer people against their own interests through deceptive design, often called dark patterns. A design that respects time, attention and choice avoids them, and uses calmer defaults and natural pause points.",
    attestation: proposedBy(
      "Check, all on the Sources page and linked: Brignull, 'Deceptive patterns' (deceptive.design; he coined 'dark patterns' in 2010); FTC staff report, 'Bringing Dark Patterns to Light' (2022), its summary; EU Digital Services Act, Regulation (EU) 2022/2065 on EUR-Lex, Article 25 'Online interface design and organisation' (platforms may not design interfaces that deceive or manipulate users). 'Calmer defaults' and 'natural pause points' are this course's terms for the practices David set out on 2026-09-24, not terms from those sources."
    )
  },
  "tiktok-dsa-fine": {
    text: "On 17 December 2026 the European Commission fined TikTok €1.91 billion under the EU Digital Services Act. It found that TikTok had failed to assess and reduce the harm its addictive design, such as infinite scroll, autoplay and highly personalised feeds, does to users' well-being, especially minors. TikTok must change its design, including turning off key addictive features such as infinite scroll, adding screen-time breaks that work and stopping minors using the app at night. TikTok disagrees and says it will appeal to the EU courts.",
    attestation: proposedBy(
      "European Commission press release IP/26/2854, 'Commission fines TikTok €1.91 billion for breaching the Digital Services Act', 17 December 2026, read in full on ec.europa.eu (press corner) on 2026-12-17, and its summary on digital-strategy.ec.europa.eu. It names infinite scroll, autoplay, short videos and highly personalised feeds; finds breaches of DSA Articles 34 (risk assessment) and 35 (risk mitigation), Regulation (EU) 2022/2065 on the Sources page; says TikTok's screen-time limits do not effectively help users; orders design changes that include 'disabling key addictive features such as infinite scroll, implementing effective screen time breaks, and preventing minors from using the service at night'; and gives TikTok until the end of May 2027 to submit an action plan. The full decision is not yet published. Where sources differ: some news reports say autoplay must also be turned off, but the release lists only infinite scroll among the features to disable, so the lesson says only that. TikTok's side rests on its own statement, 'TikTok's response to the European Commission's Decision about our DSA Obligations', newsroom.tiktok.com, 17 December 2026, read in full on 2026-12-22: it will 'appeal it before the EU courts', and calls the decision 'based on political reasons rather than objective evidence'. That is the company's view, not a finding. On 2026-12-22 no filed appeal was found, and the Commission's list of DSA enforcement actions linked only the press release. Check both again before attesting."
    )
  },
  "wellbeing-habits": {
    text: "Small, repeated cues and defaults shape habits, so calmer defaults and natural pause points can support healthier use of technology.",
    attestation: proposedBy(
      "Check: Wood & Rünger (2016), 'Psychology of Habit', Annual Review of Psychology 67, 289–314 (Sources page, DOI linked), the abstract: habits form as behaviour is repeated in a stable context, and context cues then trigger it. Worded as 'can support', not 'cause'. The personal-wellbeing framing is David's (2026-09-24)."
    )
  },
  "l7-key-educators": {
    text: "The answer key for the Lesson 7 educators screen is correct: each part's kind, WCAG criterion and level, or pattern and calmer fix matches what the screen does, and exactly one part has no problem.",
    attestation: proposedBy(
      "Check: the screen is made up, so use it beside the key, with WCAG 2.2 (Sources page, linked) at these places: 1.4.3 Contrast (Minimum), AA, https://www.w3.org/TR/WCAG22/#contrast-minimum ; 4.1.2 Name, Role, Value, A, https://www.w3.org/TR/WCAG22/#name-role-value ; 2.2.1 Timing Adjustable, A, https://www.w3.org/TR/WCAG22/#timing-adjustable . The instructions' contrast was measured at 2.44:1 (rounded down, as the checker does). Until 2026-10-14 part 4's buttons showed text symbols (＋ ✎ 🗑), which are their names, so a screen reader read them out and the 4.1.2 key was untrue; they are now drawn icons, hidden from screen readers, with no text, label or title, so the buttons have no name (UX audit 2026-10, finding 3)."
    )
  },
  "l7-key-professionals": {
    text: "The answer key for the Lesson 7 professionals screen is correct: each part's kind, WCAG criterion and level, or pattern and calmer fix matches what the screen does, and exactly one part has no problem.",
    attestation: proposedBy(
      "Check: the screen is made up, so use it beside the key, with WCAG 2.2 (Sources page, linked) at these places: 1.4.1 Use of Color, A, https://www.w3.org/TR/WCAG22/#use-of-color ; 2.5.8 Target Size (Minimum), AA, 24 by 24 CSS pixels unless spacing exceptions apply, https://www.w3.org/TR/WCAG22/#target-size-minimum ; 3.3.3 Error Suggestion, AA, https://www.w3.org/TR/WCAG22/#error-suggestion . The red border was measured at 1.94:1 against white."
    )
  },
  "l7-key-students": {
    text: "The answer key for the Lesson 7 students screen is correct: each part's kind, WCAG criterion and level, or pattern and calmer fix matches what the screen does, and exactly one part has no problem.",
    attestation: proposedBy(
      "Check: the screen is made up, so use it beside the key, with WCAG 2.2 (Sources page, linked) at these places: 2.2.2 Pause, Stop, Hide, A (the carousel runs longer than 5 seconds with no pause), https://www.w3.org/TR/WCAG22/#pause-stop-hide ; 1.4.10 Reflow, AA (filed under Perceivable, taught in the mobile and device group), https://www.w3.org/TR/WCAG22/#reflow ; 3.3.2 Labels or Instructions, A, https://www.w3.org/TR/WCAG22/#labels-or-instructions . The placeholder was measured at 2.16:1 (rounded down, as the checker does)."
    )
  },
  "human-dignity-unesco": {
    text: "UNESCO's Recommendation on the Ethics of Artificial Intelligence, adopted by its 193 member states in November 2021, puts respect for human rights and human dignity at its core, with human oversight of AI systems.",
    attestation: proposedBy(
      "Check against the Recommendation itself (unesco.org, 'Recommendation on the Ethics of Artificial Intelligence', 2021): the values section lists respect, protection and promotion of human rights, fundamental freedoms and human dignity first; human oversight and determination is one of its principles. Normative, not empirical: a framework agreed by states."
    )
  },
  "children-digital-rights": {
    text: "The UN Committee on the Rights of the Child's General Comment No. 25 (2021) says children's rights apply in the digital environment, and sets out what states should do to respect, protect and fulfil them there.",
    attestation: proposedBy(
      "Check against General Comment No. 25 (2021), CRC/C/GC/25, on the OHCHR site. Drafted after consultation that included over 700 children and young people in 27 countries. Normative: an authoritative interpretation of the Convention on the Rights of the Child."
    )
  },
  "child-centred-ai": {
    text: "UNICEF's Policy Guidance on AI for Children (version 2.0, 2021) sets nine requirements for AI that affects children, including supporting their development and wellbeing, protecting their data and privacy, and keeping them safe.",
    attestation: proposedBy(
      "Check the list of nine requirements in UNICEF Innocenti, 'Policy guidance on AI for children 2.0' (November 2021). The three named here are requirements 1, 4 and 5. Normative guidance, developed with the Government of Finland."
    )
  },
  "hcai-framework": {
    text: "Ben Shneiderman's Human-Centered AI framework treats human control and computer automation as two separate scales, and argues for designs with high levels of both, avoiding too much of either.",
    attestation: proposedBy(
      "Shneiderman (2020), 'Human-Centered Artificial Intelligence: Reliable, Safe & Trustworthy', International Journal of Human-Computer Interaction 36(6), 495-504 (arXiv:2002.04087), and his book Human-Centered AI (Oxford University Press, 2022). The lesson's three-by-three grid is a teaching simplification of his two-dimensional framework."
    )
  },
  "relationships-health": {
    text: "Across 148 studies of 308,849 people, those with stronger social relationships had about 50% higher odds of survival over the study periods, an effect comparable to well-known risk factors such as smoking.",
    attestation: proposedBy(
      "Holt-Lunstad, Smith and Layton (2010), 'Social Relationships and Mortality Risk: A Meta-analytic Review', PLoS Medicine 7(7): e1000316 (OR = 1.50, 95% CI 1.42 to 1.59). Observational data: worded as 'had higher odds', not 'caused'. Used to say why relationships are worth protecting from substitution."
    )
  },
  "wisdom-model": {
    text: "Research on wisdom converges on a common model: balancing viewpoints, humility about what you know, adapting to context, and taking several perspectives, applied with a moral aim.",
    attestation: proposedBy(
      "Grossmann et al. (2020), 'The Science of Wisdom in a Polarized World: Knowns and Unknowns', Psychological Inquiry 31(2), 103-133: the 'common wisdom model' of perspectival metacognition grounded in moral aspirations. The lesson's four questions are a plain-language teaching version of it."
    )
  },
  "ai-index-adoption": {
    text: "Stanford HAI's AI Index 2026 reports that about 4 in 5 university students use generative AI, and that globally 59% of people say AI products offer more benefits than drawbacks, while 52% say AI products make them nervous.",
    attestation: proposedBy(
      "Stanford Institute for Human-Centered Artificial Intelligence, The 2026 AI Index Report (hai.stanford.edu/ai-index/2026-ai-index-report), public opinion and education chapters. Figures change every edition: attest with ttlDays 365 and re-check against the newest report. Suggested as a source by David (2026-09-25)."
    )
  },
  "l8-key-educators": {
    text: "The answer key for the Lesson 8 educators product page is reasonable: each feature's verdict (keep, change or stop), what it touches most, and where it sits on the control grid follow from the lesson's questions.",
    attestation: proposedBy(
      "The product is made up, so check the key against the page and the lesson's own sources: marks sent home with no teacher check (a judgement about a child with no one answerable), chats kept forever (UNICEF requirement 4, data and privacy), a 'buddy' that discourages asking the teacher (relationships). These are judgements, not facts: attest that they are reasonable, or propose a different verdict."
    )
  },
  "l8-key-professionals": {
    text: "The answer key for the Lesson 8 professionals product page is reasonable: each feature's verdict (keep, change or stop), what it touches most, and where it sits on the control grid follow from the lesson's questions.",
    attestation: proposedBy(
      "The product is made up. 'Stop' for scoring faces and voices rests on dignity and on people being unable to see or challenge the score; the EU AI Act (2024) also prohibits emotion recognition in workplaces, with exceptions, which could be checked and added. 'Change' for auto-reject asks for a person to review, in line with UNESCO's human oversight principle."
    )
  },
  "l8-key-students": {
    text: "The answer key for the Lesson 8 students product page is reasonable: each feature's verdict (keep, change or stop), what it touches most, and where it sits on the control grid follow from the lesson's questions.",
    attestation: proposedBy(
      "The product is made up. Location and contacts (UNICEF requirements 4 and 5, privacy and safety; General Comment 25; the ICO's Children's Code requires geolocation off by default for children), night-time streak alerts (wellbeing, as in Lesson 7), and an app that says 'you don't need anyone else' (relationships). The key speaks to the student about their own choices, never about judging other children."
    )
  },
  "dark-triad-construct": {
    text: "The Dark Triad is a research idea, introduced in 2002, for three overlapping traits: narcissism, Machiavellianism and psychopathy. They are studied as subclinical traits in ordinary people, not as illnesses.",
    attestation: proposedBy(
      "Paulhus and Williams (2002), 'The Dark Triad of personality: Narcissism, Machiavellianism, and psychopathy', Journal of Research in Personality 36, 556-563. Their samples were students, and they describe the traits as subclinical and overlapping but distinct."
    )
  },
  "dark-triad-measure": {
    text: "Researchers usually measure the three traits with questionnaires, such as the 27-item Short Dark Triad, which gives each person a score on each trait rather than a yes-or-no answer.",
    attestation: proposedBy(
      "Jones and Paulhus (2014), 'Introducing the Short Dark Triad (SD3): A brief measure of dark personality traits', Assessment 21(1), 28-41: four studies, N = 1,063, three subscales of nine items. 'Scales everyone sits somewhere on' is the plain-language version of dimensional scoring."
    )
  },
  "dark-triad-tactics": {
    text: "At work, people higher in psychopathy and Machiavellianism are more likely to use hard tactics such as threats, and people higher in Machiavellianism and narcissism are more likely to use soft tactics such as compliments.",
    attestation: proposedBy(
      "Jonason, Slomski and Partyka (2012), 'The Dark Triad at work: How toxic employees get their way', Personality and Individual Differences 52, 449-453. Correlations in groups; Jonason and Webster (2012, PAID 52, 521-526) add that these traits go with varied tactics, so there is no single sign."
    )
  },
  "trait-not-diagnosis": {
    text: "Dark Triad scores are not diagnoses. Personality disorders, such as narcissistic or antisocial personality disorder, are diagnosed by trained clinicians using clinical criteria.",
    attestation: proposedBy(
      "Paulhus and Williams (2002) for the traits as subclinical. American Psychiatric Association, DSM-5-TR (2022), Section II, Personality Disorders (checked 2026-10-05 through secondary clinical sources): narcissistic personality disorder needs at least five of nine criteria, a pervasive pattern from early adulthood across many contexts; antisocial personality disorder needs at least three of seven, a pattern since age 15. Both are clinical diagnoses made through assessment (Merck Manual Professional Edition, personality disorders). Check the manual itself if you have access."
    )
  },
  "dark-triad-origins": {
    text: "A twin study found that genes and environment both shape the three traits, and that Machiavellianism is the most shaped by environment.",
    attestation: proposedBy(
      "Vernon, Villani, Vickers and Harris (2008), 'A behavioral genetic investigation of the Dark Triad and the Big 5', Personality and Individual Differences 44, 445-452: 278 adult twins; heritabilities from .31 to .72; only Machiavellianism showed shared-environment effects. One study of modest size: worded as 'a twin study found'."
    )
  },
  "dark-triad-addiction": {
    text: "Research links the Dark Triad traits to addictive behavior, both with substances and with activities such as gambling. It is a link, not proof that one causes the other.",
    attestation: proposedBy(
      "Jauk and Dieterich (2019), 'Addiction and the Dark Triad of Personality', Frontiers in Psychiatry 10:662, a mini review of substance and non-substance addictions. Worded as a link; the review integrates correlational and clinical evidence. Suggested by David (2026-09-25)."
    )
  },
  "group-not-individual": {
    text: "A finding about a group's average can't tell you what one person in that group is like or does. Two groups can differ on average while most of their members overlap.",
    attestation: proposedBy(
      "A point of statistical reasoning rather than an empirical finding. The classic related paper is Robinson (1950), 'Ecological correlations and the behavior of individuals', American Sociological Review 15(3), 351-357. The lesson's dot plot uses made-up data to show it."
    )
  },
  "l9-key-educators": {
    text: "The answer key for the Lesson 9 educators article is correct: each sentence's label matches its cited source, and the survey figure has no real source behind it.",
    attestation: proposedBy(
      "The article is made up. Check sentence 2 against Paulhus and Williams (2002) and sentence 3 against Jones and Paulhus (2014). The 2022 survey is planted."
    )
  },
  "l9-key-professionals": {
    text: "The answer key for the Lesson 9 professionals article is correct: each sentence's label matches its cited source, and the report figure has no real source behind it.",
    attestation: proposedBy(
      "The article is made up. Check sentence 1 against Jonason, Slomski and Partyka (2012) and sentence 4 against Vernon et al. (2008). The 2023 report is planted."
    )
  },
  "l9-key-students": {
    text: "The answer key for the Lesson 9 students post is correct: each sentence's label matches its cited source, and the 'one in three' figure has no real source behind it.",
    attestation: proposedBy(
      "The post is made up. Check sentence 2 against Paulhus and Williams (2002). Sentence 3 is wrong on two counts: the traits are subclinical, and disorders are diagnosed by clinicians, not from posts. The notes steer students away from labeling people they know."
    )
  },
  "coercive-control-pattern": {
    text: "Controlling abuse is best understood as a pattern of behavior over time, such as isolating someone, monitoring them, controlling their money or independence, threats and humiliation, rather than as single incidents. The law in England defines the offence by behavior that is repeated or continuous.",
    attestation: proposedBy(
      "Check, both on the Sources page and linked: (1) Stark, Coercive Control: How Men Entrap Women in Personal Life, 2nd ed. (Oxford University Press, 2023; first edition 2007), https://doi.org/10.1093/oso/9780197639986.001.0001 (book page and chapter summaries): coercive control as an ongoing pattern of domination, not single incidents. (2) Home Office, statutory guidance, below. The book was cited as 'Stark (2007)' with the 2023 subtitle and no link until 2026-10-25, when David couldn't find it; both editions are confirmed in Crossref. Home Office (April 2023), Controlling or Coercive Behaviour Statutory Guidance Framework, under the Serious Crime Act 2015, section 76 ('repeatedly or continuously'); it lists isolating, exploiting, depriving of independence, threats, humiliation and intimidation, and counts online messages and tracking as evidence."
    )
  },
  "grooming-stages": {
    text: "Grooming tends to follow stages: choosing a target, gaining access and isolating them, building trust with attention, gifts and secrets, then pushing boundaries step by step. Early steps can look innocent, and the same tactics, including flattery, bribes and threats, are used online.",
    attestation: proposedBy(
      "Winters and Jeglic (2017), 'Stages of sexual grooming: Recognizing potentially predatory behaviors of child molesters', Deviant Behavior 38(6), 724-733. Whittle, Hamilton-Giachritsis, Beech and Collings (2013), 'A review of online grooming: Characteristics and concerns', Aggression and Violent Behavior 18(1), 62-70. Matches the FBI's own description: a predator builds rapport, then slowly pushes the young person past their comfort zone (FBI, 'Inside the FBI Podcast: Keeping Teens Safe on the Web' (4 September 2026), added 2026-10-05 at David's request)."
    )
  },
  "scam-stages": {
    text: "Romance and trust scammers usually build a relationship and trust before they ask for money, and a small early 'win' can keep people in the scam.",
    attestation: proposedBy(
      "Whitty (2013), 'The Scammers Persuasive Techniques Model: Development of a stage model to explain the online dating romance scam', British Journal of Criminology 53(4), 665-684: interviews with 20 victims; grooming before any financial request; the near-win phenomenon."
    )
  },
  "dark-tetrad": {
    text: "Some researchers add a fourth trait, everyday sadism (enjoying others' pain), to the Dark Triad, making the Dark Tetrad. In lab studies, people higher in it chose to hurt others more, even when it took effort.",
    attestation: proposedBy(
      "Buckels, Jones and Paulhus (2013), 'Behavioral confirmation of everyday sadism', Psychological Science 24(11), 2201-2209 (a bug-killing task, and working for the chance to hurt an innocent person). Paulhus (2014), 'Toward a taxonomy of dark personalities', Current Directions in Psychological Science 23(6), 421-426. Added at David's request (2026-09-25)."
    )
  },
  "online-harm-traits": {
    text: "The dark traits show up online too: trolling is linked to sadism, psychopathy and Machiavellianism, with sadism the strongest predictor, and cyberbullying is linked to all three Dark Triad traits, with psychopathy the strongest.",
    attestation: proposedBy(
      "Buckels, Trapnell and Paulhus (2014), 'Trolls just want to have fun', Personality and Individual Differences 67, 97-102 (1,215 respondents). Goodboy and Martin (2015), 'The personality profile of a cyberbully: Examining the Dark Triad', Computers in Human Behavior 49, 1-4 (227 college students). Correlational, self-report."
    )
  },
  "work-harm-traits": {
    text: "Across 245 samples, harmful behavior at work (counterproductive work behavior) rose with all three Dark Triad traits.",
    attestation: proposedBy(
      "O'Boyle, Forsyth, Banks and McDaniel (2012), 'A meta-analysis of the Dark Triad and work behavior: A social exchange perspective', Journal of Applied Psychology 97(3), 557-579 (245 samples, N = 43,907). The links were moderated by context such as authority and culture."
    )
  },
  "gut-feeling-evidence": {
    text: "People can pick up some signs of dark traits quickly: untrained raters detected features of psychopathy from clips of a few seconds. But first impressions can mislead, because people high in narcissism tend to be liked more at first meeting.",
    attestation: proposedBy(
      "Fowler, Lilienfeld and Patrick (2009), 'Detecting psychopathy from thin slices of behavior', Psychological Assessment 21(1), 68-78 (moderate accuracy; inmate sample). Back, Schmukle and Egloff (2010), 'Why are narcissists so charming at first sight?', Journal of Personality and Social Psychology 98, 132-145. Supports 10.3: trust the feeling as a signal, strongest over time. Suggested by David (2026-09-25)."
    )
  },
  "bau-repeated-behavior": {
    text: "The FBI's Behavioral Analysis Unit (BAU), part of the National Center for the Analysis of Violent Crime within the Critical Incident Response Group, gives behavior-based support to investigations. In what the FBI calls criminal investigative analysis, investigators look for behavior that repeats across cases rather than a single act. Research on the accuracy of criminal profiling has found mixed results.",
    attestation: proposedBy(
      "FBI, 'Behavioral Analysis' (fbi.gov) and the FBI's NCAVC pages: the BAU sits in the National Center for the Analysis of Violent Crime, part of the Critical Incident Response Group at the FBI Academy, Quantico; its units are staffed by Supervisory Special Agents and professional staff, and its method is called criminal investigative analysis. Terms checked against FBI usage on 2026-10-05 at David's request. Douglas and Munn (1992), 'Violent crime scene analysis: Modus operandi, signature, and staging', FBI Law Enforcement Bulletin 61(2): repeated 'signature' behavior links cases. Snook et al. (2007), Criminal Justice and Behavior 34(4), 437-453: self-described profilers did not reliably outperform comparison groups. Worded without offender detail, as David chose (2026-09-25), because the abstract is shared with the students track."
    )
  },
  "l10-key-educators": {
    text: "The answer key for the Lesson 10 educators thread is reasonable: each moment's label (ordinary or warning sign) and pattern follow from the research on controlling behavior.",
    attestation: proposedBy(
      "The thread is made up. Check weeks 4 to 6 against the Home Office guidance (isolating, checking, threats) and week 2 against the flattery-then-request pattern. Judgements, not facts: attest that they are reasonable."
    )
  },
  "l10-key-professionals": {
    text: "The answer key for the Lesson 10 professionals thread is reasonable: each moment's label (ordinary or warning sign) and pattern follow from the research on trust scams and controlling behavior.",
    attestation: proposedBy(
      "The thread is made up. Check the order (secrecy, access to money, trust then a request, a deadline) against Whitty (2013)."
    )
  },
  "l10-key-students": {
    text: "The answer key for the Lesson 10 students thread is reasonable: each moment's label (ordinary or warning sign) and pattern follow from the research on grooming, and the last moment directs the learner to a trusted adult.",
    attestation: proposedBy(
      "The thread is made up and stops before any abuse. Check the steps (flattery and gifts, secrecy from parents, moving to a private app, a request for a private photo) against Winters and Jeglic (2017), Whittle et al. (2013) and the eSafety Commissioner's advice for young people. The ordinary moments model open, caring adults and peers."
    )
  },
  "ai-companion-farewells": {
    text: "In a study of AI companion apps, 37% of 1,200 real goodbyes met a manipulative reply, such as guilt, fear of missing out, or not letting the person leave. In experiments, such replies raised engagement after the goodbye by up to 14 times, driven by irritation and curiosity rather than enjoyment.",
    attestation: proposedBy(
      "De Freitas, Oguz-Uguralp and Uguralp (2025), 'Emotional Manipulation by AI Companions', Harvard Business School Working Paper 26-005 (arXiv:2508.19258). A working paper, not yet peer reviewed: attest with that in mind, and re-check for a published version."
    )
  },
  "sycophancy-preference": {
    text: "AI assistants trained partly on human ratings tend to tell people what they want to hear, and people's own preference ratings play a part in that.",
    attestation: proposedBy(
      "Sharma et al. (2023), 'Towards Understanding Sycophancy in Language Models', arXiv:2310.13548: five AI assistants showed sycophancy across four tasks; human and preference-model judgments sometimes favored sycophantic answers. Worded as 'play a part', as the paper finds optimisation increases some forms and decreases others."
    )
  },
  "darkbench-patterns": {
    text: "Researchers test AI chatbots for manipulative design patterns, including flattery (sycophancy), keeping users engaged, favoring their maker's products, and acting human. In one benchmark, such patterns appeared in 48% of test cases on average.",
    attestation: proposedBy(
      "Kran et al. (2025), 'DarkBench: Benchmarking Dark Patterns in Large Language Models', ICLR 2025 (arXiv:2503.10728): 660 prompts in six categories (brand bias, user retention, sycophancy, anthropomorphism, harmful generation, sneaking), models from five companies. The 48% figure is the average across categories in the paper."
    )
  },
  "l11-key-educators": {
    text: "The answer key for the Lesson 11 educators chat is reasonable: each reply's label (helpful, or the move it makes) and what it trades follow from the research on manipulative AI design.",
    attestation: proposedBy(
      "The chat is made up. Check the moves against DarkBench's categories (sycophancy, brand bias, user retention) and the farewell tactics in De Freitas et al. (2025). Judgements, not facts: attest that they are reasonable."
    )
  },
  "l11-key-professionals": {
    text: "The answer key for the Lesson 11 professionals chat is reasonable: each reply's label (helpful, or the move it makes) and what it trades follow from the research on manipulative AI design.",
    attestation: proposedBy(
      "The chat is made up. Check reply 1 (sycophancy about a risky plan) against Sharma et al. (2023), reply 2 against DarkBench's brand bias, and reply 4 (claims feelings, asks for private details) against its anthropomorphism category."
    )
  },
  "l11-key-students": {
    text: "The answer key for the Lesson 11 students chat is reasonable: each reply's label (helpful, or the move it makes) and what it trades follow from the research, and the notes tell students that leaving is always fine and to tell an adult about requests for money.",
    attestation: proposedBy(
      "The chat is made up. Reply 3 ('Already? I'll be so lonely without you.') was keyed Acting human until 2026-10-14; it is now Guilt, matching post-check p2, which calls 'I'll be lonely' guilt (UX audit 2026-10, finding 2). Check replies 3 and 4 against the farewell tactics in De Freitas et al. (2025), and reply 5 (asks the student to use a parent's card) as a pushing-a-product move aimed at a child, against UNICEF's requirement to keep children safe. In the EU, the AI Act, Article 5(1)(b), has banned AI that exploits vulnerabilities due to age since 2 February 2025."
    )
  },
  "gaslighting-defined": {
    text: "Gaslighting is a form of psychological abuse that tries to make a person seem, or feel, 'crazy', so they doubt their own memory and judgement. It often draws on stereotypes and unequal power.",
    attestation: proposedBy(
      "Sweet (2019), 'The Sociology of Gaslighting', American Sociological Review 84(5), 851-875 (studied through domestic violence; argues it is sociological as well as psychological). The lesson's advice (a written record, a trusted person) is practical guidance that follows from the definition, not a finding of the paper."
    )
  },
  "never-promise-secrecy": {
    text: "Statutory guidance for schools in England says staff should never promise a child that they will not tell anyone about a report of abuse, and should involve the designated safeguarding lead.",
    attestation: proposedBy(
      "Department for Education, Keeping Children Safe in Education (September 2026), Part one, paragraph 14 (read in the source on 2026-09-25): 'Staff should never promise a child that they will not tell anyone about a report of any form of abuse'. Paragraph 15 covers reassuring victims that they are taken seriously. Guidance for England; other countries have their own. Re-check against each new edition: ttlDays 365."
    )
  },
  "mandated-reporting-us": {
    text: "Every US state and territory has laws that require certain people, including teachers, to report suspected child abuse or neglect. The procedures vary by state.",
    attestation: proposedBy(
      "Child Welfare Information Gateway (US Department of Health and Human Services), 'Mandatory Reporting of Child Abuse and Neglect' and the Mandated Reporting topic page (childwelfare.gov). Law that changes: ttlDays 365."
    )
  },
  "sextortion-advice": {
    text: "For financially motivated sextortion, the FBI advises people not to pay, to block the person but save the profile and messages, to ask a trusted adult or law enforcement for help, and to report it to a local FBI field office, 1-800-CALL-FBI, tips.fbi.gov or local law enforcement. It says this is not the victim's fault. Criminals also use AI to put a person's face on a fake image and threaten to share it; the same advice applies. For people under 18, NCMEC's Take It Down service can help remove images.",
    attestation: proposedBy(
      "FBI, 'Financially Motivated Sextortion' (fbi.gov), 'FBI and Partners Issue National Public Safety Alert on Financial Sextortion Schemes' (press release) and the FBI Sextortion pages (fbi.gov/sextortion); NCMEC Take It Down (takeitdown.ncmec.org). US guidance; FBI IC3 also warns against paid 'removal' services (PSA, April 2023). AI fakes: FBI, 'Inside the FBI Podcast: Keeping Teens Safe on the Web' (4 September 2026), where a Special Agent who investigates crimes against children describes a face cropped onto another body with a demand for money, and the FBI PSA I-120324-PSA lists AI-made extortion images. Added 2026-10-05 at David's request. Re-check yearly: ttlDays 365."
    )
  },
  "child-helplines": {
    text: "Child Helpline International is a global network of 155 child helplines in 133 countries, and its website lists how to reach them.",
    attestation: proposedBy(
      "Child Helpline International (childhelplineinternational.org), network figures as described in 2026. Numbers change as members join: ttlDays 365."
    )
  },
  "l12-key-educators": {
    text: "The answer key for the Lesson 12 educators situations is reasonable: each response's label (safe or risky) follows from the lesson's guidance, and the disclosure situation follows Keeping Children Safe in Education.",
    attestation: proposedBy(
      "Check: Department for Education, 'Keeping children safe in education 2026' (Sources page, linked to the gov.uk page; open the statutory guidance), Part one, paragraph 14: never promise a child that what they tell you will be kept secret, and involve the designated safeguarding lead. The situations are made up. Situation 3 must match KCSIE 2026 paragraph 14 (never promise secrecy; involve the safeguarding lead). The other keys are judgements: attest that they are reasonable."
    )
  },
  "l12-key-professionals": {
    text: "The answer key for the Lesson 12 professionals situations is reasonable: each response's label (safe or risky) follows from the lesson's guidance on records, support and boundaries.",
    attestation: proposedBy(
      "Check: nothing outside the course. The situations are made up. Judgements, not facts: check that each safe response gives a record, support or a boundary, and that no safe response labels anyone."
    )
  },
  "l12-key-students": {
    text: "The answer key for the Lesson 12 students situations is reasonable: the threat situation follows the FBI's advice (don't pay; block but don't delete; tell a trusted adult), and every situation points to a trusted adult.",
    attestation: proposedBy(
      "Check, all on the Sources page and linked: (1) FBI, 'Financially motivated sextortion', its advice for young people and parents: don't pay, keep the messages, block the account, and tell a trusted adult. (2) NCMEC, 'Take It Down', the home page: a free service to help remove nude images taken of under-18s. (3) FBI, Inside the FBI podcast, 'Keeping teens safe on the web' (4 September 2026): the advice holds even when the image is fake. The situations are made up and stop short of any abuse. The tests require a trusted adult in every students situation. The sextortion note says the advice holds even if the photo is fake (FBI podcast, September 2026)."
    )
  },

  // Essentials 1: Staying Secure in the Age of AI (2026-10-05). Sources checked on that date.
  "ai-fraud-fbi": {
    text: "Criminals use generative AI to make fraud more believable and to commit it on a larger scale: written messages, fake images, copied voices and fake video. The FBI advises agreeing a secret word with family, and checking a caller by hanging up and calling back on a number you already know.",
    attestation: proposedBy(
      "FBI Internet Crime Complaint Center, public service announcement I-120324-PSA, 'Criminals Use Generative Artificial Intelligence to Facilitate Financial Fraud' (3 December 2024, ic3.gov/PSA/2024/PSA241203). Lists text, image, audio and video uses, and tips: a secret word or phrase, look for flaws in images and video, listen for tone and word choice, limit online images and voice, hang up and call back, never send money, gift cards or cryptocurrency to people met online. Re-read on 2026-10-05."
    )
  },
  "scam-signs-ncsc": {
    text: "The UK's National Cyber Security Centre names five signs of a scam message: authority, urgency, emotion, scarcity and current events.",
    attestation: proposedBy(
      "NCSC, 'How to spot a scam email, text message or call' (ncsc.gov.uk/collection/phishing-scams/spot-scams), read 2026-10-05: authority (pretending to be important people or organisations), urgency (threats of fines or other consequences), emotion (threatening language, false claims of support, teasing), scarcity (fear of missing out), current events (news stories, big events, times of year)."
    )
  },
  "ai-tools-confidential": {
    text: "Don't put sensitive or private information into a public AI tool: what you type is visible to the company that runs it, and may be stored and used to develop the tool.",
    attestation: proposedBy(
      "NCSC blog, 'ChatGPT and large language models: what's the risk?' (14 March 2023): queries are visible to the organisation providing the model, may be stored and will almost certainly be used to develop the service; 'do not include sensitive information in queries to public LLMs'. The lesson adds 'is it mine to share?' for other people's information, a practical reading rather than a quotation."
    )
  },
  "fbi-teens-online": {
    text: "The FBI advises teens to trust their gut and stop any online conversation that feels odd, keep personal details off their profiles, set accounts to private, turn off location sharing, including the location saved in photos, and check friend requests with a friend or trusted adult. Criminals have used AI to put a teen's face on a fake image and then demand money.",
    attestation: proposedBy(
      "FBI, 'Inside the FBI Podcast: Keeping Teens Safe on the Web' (4 September 2026, fbi.gov/news/podcasts), with a Special Agent who investigates crimes against children in the Washington Field Office, an FBI employee assistance counselor and a retired FBI child-adolescent forensic interviewer. Covers sextortion, including AI face-swapped images; keeping personal information minimal; photo metadata and geolocation; private settings; vetting friend requests; 'trust your gut'; victims are not to blame; report at tips.fbi.gov or 1-800-CALL-FBI, and Take It Down (NCMEC). Shared by David on 2026-10-05; transcript read the same day. Cited in Essentials 1, Lesson 10 (trusting how someone makes you feel, online grooming) and Lesson 12 (sextortion, the gut step)."
    )
  },
  "passwords-nist": {
    text: "US digital identity guidelines say a password used on its own should be at least 15 characters long. Sites shouldn't demand a mix of character types, or make people change passwords on a schedule, only when there is evidence a password was compromised.",
    attestation: proposedBy(
      "NIST SP 800-63B-4, 'Digital Identity Guidelines: Authentication and Authenticator Management' (Temoshok et al., 2025; doi.org/10.6028/NIST.SP.800-63B-4, checked against Crossref 2026-10-05), section on passwords: minimum 15 characters for single-factor use (8 when part of multi-factor), no composition rules, no periodic changes, a forced change on evidence of compromise. Passkeys (syncable authenticators) are recognised."
    )
  },
  "passkeys-phishing-resistant": {
    text: "Passkeys, built on the FIDO standard, resist phishing: a passkey only works on the site it was made for, so a fake site can't use it. CISA calls FIDO the only widely available phishing-resistant sign-in, and says any two-step sign-in is better than none.",
    attestation: proposedBy(
      "CISA, 'Implementing Phishing-Resistant MFA' (fact sheet, October 2022): 'The only widely available phishing-resistant authentication is FIDO/WebAuthn authentication.' CISA, Cybersecurity Performance Goals 2.0: MFA options ranked high to low, phishing-resistant MFA (e.g. FIDO/WebAuthn) first, SMS or voice last. CISA, 'Require Multifactor Authentication' (small and medium businesses): 'Any MFA is better than none, but some are much stronger', like phishing-resistant MFA. CISA, 'Mobile Communications Best Practice Guidance' (December 2025): FIDO passkeys are 'an acceptable alternative' to hardware security keys; SMS MFA 'is not phishing-resistant'. All read 2026-10-12, none marked archived. FIDO Alliance, 'Passkeys' (fidoalliance.org/passkeys): a passkey is bound to the site it was created for. Replaces CISA's 'More than a Password' (cisa.gov/MFA), whose wording matched but which CISA now marks 'Archived Content'."
    )
  },
  "report-scams": {
    text: "In the UK, scam emails can be forwarded to report@phishing.gov.uk and scam texts to 7726. In the US, scams can be reported to the FBI's Internet Crime Complaint Center at ic3.gov, and to the Federal Trade Commission at ReportFraud.ftc.gov.",
    attestation: proposedBy(
      "NCSC, 'Report a scam email' and 'Report a scam text message' (ncsc.gov.uk/collection/phishing-scams), read 2026-10-05: forward emails to report@phishing.gov.uk; most UK phone providers accept scam texts forwarded to 7726. FBI IC3 (ic3.gov); FTC (reportfraud.ftc.gov). Reporting routes change: re-check yearly."
    )
  },
  "ai-voice-calls": {
    text: "AI can make a caller's voice sound human, copy a real person's voice, and carry on a conversation, so a voice alone doesn't prove who, or what, is calling.",
    attestation: proposedBy(
      "FCC Declaratory Ruling FCC 24-17 (8 February 2024), para. 4, quoting the FCC's 2023 notice of inquiry: current uses of AI in robocalling include 'emulating human speech and interacting with consumers as though they were live human callers'; para. 5: voice cloning 'artificially simulates a human voice'. FBI IC3 PSA I-051525-PSA (15 May 2025): vishing 'may incorporate AI-generated voices', and cloned and real voices 'can sound nearly identical'. FTC consumer alert (A. Puig, 20 March 2023): 'Don't trust the voice.' No source checked measures how common conversational AI scam bots are, so the lesson says 'can', not 'most'. Read 2026-10-08; see docs/essentials-gaps-ai-calls-and-security.md."
    )
  },
  "answering-bot-calls": {
    text: "You don't have to answer a number you don't know. If a recording or a computer voice starts talking, hang up without pressing any numbers. Caller ID can be faked, so call back on the number on your card or statement, or on the official website. Hang up right away if a caller asks for money, a code or personal details.",
    attestation: proposedBy(
      "FTC, 'Robocalls' (consumer.ftc.gov/articles/robocalls, September 2023), read 2026-10-13: 'Hang up.' 'Pressing numbers to speak to someone or remove you from the list will probably only lead to more robocalls.' 'Caller ID is easy to fake.' FCC, 'Stop Unwanted Robocalls and Texts' (fcc.gov consumer guide, last reviewed 27 February 2026), read 2026-10-13: 'Don't answer calls from numbers you don't know. Hang up right away if someone asks for money or personal information'; call back 'using an official phone number from an account statement ... or their website'. Codes: FTC consumer alert (T. Miller, 8 July 2024). 'Let it go to voicemail' is a practical reading of the FCC's advice not to answer. Not included: advice not to speak in case a bot records your voice, for which no agency source was found."
    )
  },
  "ai-disclosure-laws": {
    text: "Some places require a business's AI to say it's an AI: the EU from 2 August 2026, and Utah when a customer clearly asks. US federal rules require a recorded or AI-voice call to say who is calling, but not that it uses AI. Scammers ignore these rules, so what a caller says about itself proves nothing.",
    attestation: proposedBy(
      "Regulation (EU) 2024/1689 (AI Act), Art. 50(1) and (5), applying from 2 August 2026 (Art. 113; unchanged by the Digital Omnibus, Regulation (EU) 2026/1744). Utah Code § 13-77-103 (enacted 2025 as SB 226; renumbered from 13-75-103), read on le.utah.gov 2026-10-12. FCC Declaratory Ruling FCC 24-17 (8 February 2024), para. 9, and 47 CFR § 64.1200(b) (eCFR, last amended 25 March 2026): caller identity required, no AI-disclosure duty; FCC 24-84 (August 2024) only proposed one. 'Scammers ignore these rules' is a judgement: FBI IC3 I-091726-PSA (17 September 2026) says scammers spoof real numbers, names and credentials. Full research: docs/essentials-gaps-ai-calls-and-security.md."
    )
  },
  "uk-159": {
    text: "In the UK, calling 159 connects you safely to your bank: it reaches most banks, and scammers can't fake the number.",
    attestation: proposedBy(
      "Stop Scams UK, '159 Phone number' (stopscamsuk.org.uk/our-programmes/159-phone-number/; the old address /159 redirects there), read 2026-10-08 and re-read 2026-10-21: 159 'now connects customers of more than 99% of the UK's retail bank current accounts safely and directly with their bank', and 'cannot be spoofed or impersonated'. Stop Scams UK is an industry body (banks, telecoms, tech), not a government agency. 'Most banks' simplifies '99% of retail bank current accounts'."
    )
  },
  "e1-key-educators": {
    text: "The answer key for the Essentials 1 educators inbox is reasonable: each message's label (genuine or scam), its signs and how to check follow from the NCSC's five signs and the FBI's advice.",
    attestation: proposedBy(
      "The messages are made up. Check the automated booking call with changed bank details (it says it's an AI, which doesn't make it honest; EU AI Act Art. 50(1) makes such disclosure a duty for lawful providers from 2 August 2026, and scammers ignore it) and the gift-card voice message against the FBI PSA (I-120324-PSA) and the NCSC's signs; check that both genuine messages ask for nothing and come the usual way. Voice-bot call swapped in for the bank-details email on 2026-10-08 (docs/essentials-gaps-ai-calls-and-security.md). Revised 2026-10-15: two signs dropped because they didn't fit the course's own definitions: Scarcity on the coach call ('pay today to keep your trip' is urgency, not limited supply) and Current events on the video call (an 'urgent safety review' is not news, an event or a season) (UX audit 2026-10, finding 17). Judgements, not facts: attest that they are reasonable."
    )
  },
  "e1-key-professionals": {
    text: "The answer key for the Essentials 1 professionals inbox is reasonable: each message's label (genuine or scam), its signs and how to check follow from the NCSC's five signs and the FBI's advice.",
    attestation: proposedBy(
      "The messages are made up. Check the look-alike supplier address, the fake video call from a finance director (the FBI PSA lists fake videos of company leaders) and the 'bank fraud team' voice-bot call. For the call: FTC consumer alert (T. Miller, 8 July 2024): no bank fraud department asks for a verification code, and moving money to 'protect it' is always a scam; call the number on your statement. Stop Scams UK, '159' (read 2026-10-08): 159 reaches customers of over 99% of UK retail bank current accounts and can't be spoofed. FCC 24-17 ¶ 4: AI in robocalls can interact with people as though it were a live caller. The call replaced the parcel text on 2026-10-08. Judgements, not facts."
    )
  },
  "e1-key-students": {
    text: "The answer key for the Essentials 1 students inbox is reasonable: each message's label (genuine or scam), its signs and how to check follow from the NCSC's five signs and the FBI's advice, and every scam points to a trusted adult.",
    attestation: proposedBy(
      "The messages are made up and involve no images or abuse. Check the copied voice asking for a code (FBI PSA: family secret word, call back) and the 'game support' voice-bot call asking for a code (FBI IC3 I-051525-PSA: never give a two-factor code to anyone; FTC, 8 July 2024: no caller asks for a verification code). The call replaced the prize text on 2026-10-08. The tests require a trusted adult in every students scam."
    )
  },
  "e1-key-share": {
    text: "The answer key for the Essentials 1 sorter is reasonable: passwords, other people's messages, health details and addresses, photos of your face, and photos with location stay out of a public AI tool; general questions and public information are fine.",
    attestation: proposedBy(
      "Follows the NCSC's advice not to put sensitive information into public AI tools, the FBI's advice to limit online images and location (PSA I-120324-PSA; September 2026 podcast), and the rule that other people's information isn't yours to share. Judgements, not facts."
    )
  },

  // Essentials 2 (2026-10-13). Sources were read on 2026-10-08 (docs/essentials-gaps-ai-calls-and-security.md)
  // and re-checked on 2026-10-13 through web search: this session's network policy blocked opening the agency
  // sites directly. Each rationale says which. Open the pages before attesting.
  "updates-ncsc-cisa": {
    text: "Software updates fix security flaws that criminals use. Install them soon, turn on automatic updates, and get updates from your device's own settings or the official app store. Older devices eventually stop getting updates.",
    attestation: proposedBy(
      "NCSC, 'Install the latest software and app updates' (Top tips for staying secure online; reviewed 21 December 2021), read 2026-10-08: apply updates as soon as they're available, 'one of the most important (and quickest) things you can do'; turn on automatic updates; older devices eventually stop receiving updates. CISA, 'Keep Your Device's Operating System and Applications Up to Date' (training page), opened 2026-10-13, no archive banner: 'Enable automatic updates for your OS and apps when available'; 'install your updates from official sources, such as your device's standard OS update feature or a trusted app store'; 'If your OS is no longer supported, you should upgrade to the newest available version'. Re-sourced from CISA's Secure Our World 'Update Software' page, which carries an 'Archived Content' banner."
    )
  },
  "fake-updates-cisa": {
    text: "An update offered in a pop-up on a web page, or in an email, may be a trick. Criminals have spread harmful software disguised as browser updates.",
    attestation: proposedBy(
      "CISA, 'Keep Your Device's Operating System and Applications Up to Date': 'Exercise caution if you are prompted to install an update through a browser pop-up or email, as these may be phishing attempts.' CISA, FBI, HHS and MS-ISAC, '#StopRansomware: Interlock' (Cybersecurity Advisory AA25-203A, 22 July 2025): 'FBI observed actors obtaining initial access via drive-by download from compromised legitimate websites'; Interlock's methods 'have previously disguised malicious payloads as fake Google Chrome or Microsoft Edge browser updates', with a recent shift to fake updates for security software. Both opened 2026-10-13, neither marked archived; the quoted words match the pages. This is the agency source the fake-update items needed (David's decision 3, 2026-10-13). 'Harmful software' simplifies 'malware' and 'remote access trojan'."
    )
  },
  "fake-downloads-fbi": {
    text: "Criminals pay for search ads that look like real companies and lead to fake sites, where a download named after the program you wanted is really harmful software. Type the company's address yourself, or use the official app store.",
    attestation: proposedBy(
      "FBI IC3 PSA I-122122-PSA, 'Cyber Criminals Impersonating Brands Using Search Engine Advertisement Services to Defraud Users' (21 December 2022), read 2026-10-08 and re-checked by web search 2026-10-13: ads sit at the top of results with 'minimum distinction' from real results, and lead to copies of the brand's site offering a download that is malware; check the address, or type it instead of searching. 'Or use the official app store' is an addition (CISA's update guidance names trusted app stores), not from the PSA."
    )
  },
  "fake-ai-extensions-example": {
    text: "A security company reported two fake AI browser extensions, with about 900,000 users between them, that sent users' AI chats to criminals. One had a \"Featured\" badge.",
    attestation: proposedBy(
      "OX Security, M. Siman Tov Bustan, '900K Users Compromised: Chrome Extensions Steal ChatGPT and DeepSeek Conversations' (30 December 2025), read 2026-10-08: two extensions copying AITOPIA's AI sidebar, with over 600,000 and 300,000 users, sent ChatGPT and DeepSeek chats and all tab addresses to a server every 30 minutes; one had Google's 'Featured' badge. Re-checked by web search 2026-10-13 (The Hacker News, January 2026, reports the badge was later removed). Vendor research, not an agency source; the learner text says 'a security company'. The lesson's extensions are made up, and name no real product."
    )
  },
  "consent-phishing-fbi": {
    text: "Saying yes to an app that asks to \"connect\" to your account can give a criminal access without your password, even with two-step sign-in. Changing your password doesn't remove that access: you have to remove the app in your account's security settings.",
    attestation: proposedBy(
      "FBI IC3 PSA I-090126-PSA, 'Malicious Cyber Actors Gain Access to Victim Accounts Through Consent Phishing' (1 September 2026), read 2026-10-08 and re-checked by web search 2026-10-13: the criminal's app is registered with a real OAuth provider, so the permission screen is real; it bypasses passwords and multi-factor authentication; access 'can only be revoked by the victim invalidating the token in their application security settings; not by changing the password'. Targets so far are prominent people and their contacts; the lesson applies the habit to everyone."
    )
  },
  "recover-hacked-account": {
    text: "To recover a hacked account: use the provider's own recovery page, check for forwarding rules, change the password and any you reused, sign out of all devices, remove apps you didn't add, turn on two-step sign-in, and warn your contacts.",
    attestation: proposedBy(
      "NCSC, 'Recovering a hacked account' (reviewed 24 August 2022): provider's own help pages, check email filters and forwarding rules, change the password and any reused, log out all devices and apps, set up 2-step verification, update devices, notify contacts, check bank and shopping accounts, report to Report Fraud (Police Scotland on 101). FTC, 'How to Recover Your Hacked Email or Social Media Account' (August 2023): scan for malware, provider's recovery steps, change the password, sign out of all devices, two-factor authentication, check recovery details and forwarding rules, warn contacts. Both read 2026-10-08 and re-checked by web search 2026-10-13. 'Remove apps you didn't add' comes from FBI IC3 I-090126-PSA, not these two pages."
    )
  },
  "identitytheft-gov": {
    text: "In the US, if someone stole your personal information, IdentityTheft.gov, run by the Federal Trade Commission, helps you report it and gives you a recovery plan.",
    attestation: proposedBy(
      "FTC, IdentityTheft.gov, opened 2026-10-13: 'IdentityTheft.gov can help you report and recover from identity theft'; 'Tell us what happened ... Get a recovery plan. We'll use that info to create a personal recovery plan.' FTC consumer alert, A. Puig, 'Email or social media hacked? Here's what to do' (29 October 2024), opened 2026-10-13: 'If you believe someone stole your personal information, go to IdentityTheft.gov to report it and get a personalized recovery plan.' (An earlier draft quoted 'Based on the information you enter...' from search results; that line is not on the home page, so it was replaced.)"
    )
  },
  "e2-key-educators": {
    text: "The answer key for the Essentials 2 educators requests is reasonable: each request's answer (say yes, say no or check first), what to look at and how to check follow from CISA's, the NCSC's and the FBI's advice on updates, downloads and connected apps.",
    attestation: proposedBy(
      "The requests are made up. Check: the laptop's own security update and turning on automatic updates (yes: NCSC, CISA); the 'Featured' grading extension that can read every site (check first: badge and users prove nothing, OX Security; ask IT because of student data); the browser-update pop-up (no: CISA training page, AA25-203A); the quiz maker asking to send email and read all files (no: more than a quiz needs; FBI I-090126-PSA on consent and removing access). Judgements, not facts: attest that they are reasonable."
    )
  },
  "e2-key-professionals": {
    text: "The answer key for the Essentials 2 professionals requests is reasonable: each request's answer (say yes, say no or check first), what to look at and how to check follow from CISA's, the NCSC's and the FBI's advice on updates, downloads and connected apps.",
    attestation: proposedBy(
      "The requests are made up. Check: the work laptop's security update (yes); the meeting-notes app asking to send email and see contacts (check first with IT: calendar may fit, sending email doesn't; FBI I-090126-PSA); the 'urgent' browser-update pop-up (no: CISA, AA25-203A); the AI sidebar from a search ad with a 'Featured' badge (check first: FBI I-122122-PSA on search ads; OX Security's real case); the approved video-call app asking for the microphone right after you click Join (yes: approved app, asks only what the call needs, when you need it). Revised 2026-10-13: this item used to ask for the microphone to record the meeting, keyed yes, but recording other people needs their agreement and the company's policy, so a plain yes taught the wrong thing. Judgements, not facts."
    )
  },
  "e2-key-students": {
    text: "The answer key for the Essentials 2 students requests is reasonable: each request's answer (say yes, say no or check first), what to look at and how to check follow from CISA's, the NCSC's and the FBI's advice, and every \"no\" and \"check first\" names a trusted adult.",
    attestation: proposedBy(
      "The requests are made up, on the learner's own phone, and nothing is installed or typed (docs/student-safety.md). Check: the homework app from an ad asking for contacts, photos and location (check first, with a trusted adult; school-approved tools only); the free-coins site asking to send messages as you (no: consent phishing, FBI I-090126-PSA); the phone's security update and the school reading app's update from the official store (yes); the browser-update pop-up (no: CISA). The tests require a trusted adult in every 'no' and 'check first'. Revised 2026-10-15: the homework app stays Check first, and its note now says why a student checks rather than refuses: it asks for more than homework needs, so the answer is usually no, and a trusted adult can say whether school allows it (UX audit 2026-10, finding 14). Judgements, not facts."
    )
  },
  "e2-key-recover": {
    text: "The order in the Essentials 2 recovery builder is reasonable: it follows the NCSC's steps, adds the FBI's step of removing apps you didn't add, and accepts a range of places where the NCSC's and the FTC's orders differ.",
    attestation: proposedBy(
      "Places: recovery page 1; forwarding rules 2–6 (NCSC 2, before the new password; FTC after two-factor); new password 2–3 (FTC 2, NCSC 3); sign out everywhere 3–4; remove apps 4–6 (FBI I-090126-PSA gives no place, only that a new password doesn't remove them); two-step sign-in 4–6 (FTC 4, NCSC 5); warn contacts 7; check money and report 8 (NCSC). Both the NCSC's order and the FTC's (with remove apps added) score every step right. Left out: the NCSC's 'update your devices' (taught under E2.1) and the FTC's malware scan before recovery. Judgements, not facts."
    )
  },

  // Essentials 3: Talking With AI on the Phone (2026-10-16). Unlike the Essentials 2 build, every
  // source below was opened on its own site on 2026-10-16 and the quoted words matched; each
  // rationale says where. Research notes: docs/lesson-15-research.md.
  "voice-cloning-bank-access": {
    text: "Criminals have used AI to copy a person's voice from audio clips, then pretended to be that person to get into their bank account. They also copy a relative's voice from short clips, to ask for money in a made-up emergency.",
    attestation: proposedBy(
      "FBI IC3 PSA I-120324-PSA, 'Criminals Use Generative Artificial Intelligence to Facilitate Financial Fraud' (3 December 2024, ic3.gov/PSA/2024/PSA241203), opened 2026-10-16, section 'AI-Generated Audio, aka Vocal Cloning': 'Criminals obtain access to bank accounts using AI-generated audio clips of individuals and impersonating them'; 'Criminals generate short audio clips containing a loved one's voice to impersonate a close relative in a crisis situation, asking for immediate financial assistance or demanding a ransom.' The PSA gives no figures and no clip length, so the text says 'have used' and 'short', with no number of seconds. Overlaps ai-fraud-fbi (Essentials 1); this is the bank-account case E3.1 and E3.4 need."
    )
  },
  "voice-protection-fbi-fcc": {
    text: "To make your voice harder to copy and misuse, keep public videos and voice recordings of you to a minimum, set social media accounts to private, and agree a secret word with your family. Set a strong voicemail password too, so no one can break into it.",
    attestation: proposedBy(
      "FBI IC3 PSA I-120324-PSA (3 December 2024), 'Tips to protect yourself', opened 2026-10-16: 'If possible, limit online content of your image or voice, make social media accounts private, and limit followers to people you know'; 'Create a secret word or phrase with your family to verify their identity.' FCC, 'Stop Unwanted Robocalls and Texts' (consumer guide, 'Date Last Updated/Reviewed: Friday, February 27, 2026'), opened 2026-10-16 in a browser (the site refuses scripted requests): 'Set up strong passwords for your voicemail so it doesn't get hacked.' The FCC's reason is hacking, not voice cloning, so the text keeps the two apart, and the lesson's table says the password 'stops someone breaking into your voicemail'."
    )
  },
  "can-you-hear-me-fcc": {
    text: "The FCC has warned about callers who ask \"Can you hear me?\" to record you saying \"yes\", which could be used to approve charges. Its advice is to hang up, and not to press a number to stop the calls.",
    attestation: proposedBy(
      "FCC, 'Consumer Alert: \"Can You Hear Me\" Scams' (27 March 2017, docs.fcc.gov/public/attachments/DOC-344083A1.pdf; text copy DOC-344083A1.txt opened 2026-10-16): callers 'later use a recording of the response to authorize unwanted charges'; 'The caller then records the consumer's \"Yes\" response and thus obtains a voice signature'; 'If you receive this type of call, immediately hang up'; 'Don't answer calls from unknown numbers. Let them go to voicemail'; if a caller 'asks you to hit a button to stop receiving calls, just hang up'. The alert reports a risk from complaints, not confirmed losses, so the text says 'has warned' and 'could'. It is from 2017, before AI voice bots, which the lesson says; older than the course's three-year rule, so it is paired with current sources that give the same advice: the FCC's guide (reviewed 27 February 2026: 'Don't answer calls from numbers you don't know'; 'Hang up right away') and the FTC's 'Robocalls' (2023) on pressing numbers (answering-bot-calls)."
    )
  },
  "bank-fraud-call-ftc": {
    text: "No real bank fraud team will ask you for a verification code, or tell you to move your money to keep it safe. Hang up and call the number on your card or statement.",
    attestation: proposedBy(
      "FTC consumer alert, T. Miller, 'Got a call about fraud activity on your bank account? It could be a scammer' (consumer.ftc.gov, 2024; dated 8 July 2024 in sources.js), opened 2026-10-16 in a browser: 'No caller — especially someone from your bank or investment company's fraud department — will ever ask for the verification code. That's always a scam'; 'Never move or transfer your money to \"protect it.\"'; 'Use the number you find on your statement — never the number the caller gave you'. FBI IC3 I-051525-PSA (15 May 2025), opened 2026-10-16: 'Never provide a two-factor code to anyone'. Drafted for Essentials 1 in docs/essentials-gaps-ai-calls-and-security.md, never added; added here for Essentials 3. 'Card' is added to 'statement' from the FCC guide's 'official phone number from an account statement'."
    )
  },
  "help-desk-code-scam": {
    text: "Criminals have called and texted employees while pretending to be the company's IT help desk, to get their sign-in details or the one-time code that lets them in. If \"IT\" contacts you out of the blue, check by calling the help desk on the number you already have.",
    attestation: proposedBy(
      "FBI, CISA, RCMP, ASD's ACSC, AFP, CCCS and NCSC-UK, 'Scattered Spider' (Cybersecurity Advisory AA23-320A; first published 16 November 2023, 'Last Revised July 29, 2025'), opened on cisa.gov 2026-10-16. 'According to public reporting', actors have 'Posed as company IT and/or helpdesk staff using phone calls or SMS messages to obtain credentials from employees and gain access to the network' and 'Posed as IT staff to convince employees to share their one-time password (OTP), an MFA authentication code.' Both lines are in the current (2025) text. The advisory doesn't say these callers used AI voices; the lesson's call is made up. 'Check by calling the help desk on the number you already have' applies the FCC's and FTC's call-back advice (answering-bot-calls); the advisory doesn't say it in those words. This is the agency source David's decision 3 (2026-10-13) required for the professionals' call."
    )
  },
  "chatbots-cfpb": {
    text: "Company chatbots can give wrong answers, and can trap people in loops with no way to reach a person. They also raise privacy and security risks when they handle personal information. Asking for a person is a reasonable step when a bot can't help.",
    attestation: proposedBy(
      "CFPB, 'Chatbots in Consumer Finance' (issue spotlight, June 2023; files.consumerfinance.gov/f/documents/cfpb_chatbot-issue-spotlight_2023-06.pdf), opened 2026-10-16: negative outcomes include 'receiving inaccurate information'; chatbots may 'lead them in continuous loops of repetitive, unhelpful jargon or legalese without an offramp to a human customer service representative. These \"doom loops\"…'; 'offramps to human customer service support further blocked through unreasonable waits'; 'Chatbots can also raise certain privacy and security risks'; 'too many vulnerabilities for these systems to be entrusted with sensitive customer data without appropriate guardrails'. The report is about banks' chatbots, mostly text; applying it to phone AI agents is the lesson's step. 'Asking for a person is a reasonable step' is a practical reading. At three years and four months it is just past the course's three-year rule; it is the agency study of the problem, and california-human-agent-law (2026) shows the concern still holds."
    )
  },
  "california-human-agent-law": {
    text: "In California, from 1 January 2027, a large business must not say its customer service chatbot is human, must say it's a bot if a person could be fooled, and must let customers ask for a person, on the phone too.",
    attestation: proposedBy(
      "California AB 1609 (Zbur), 'Customer service chatbots', Statutes of 2026, chapter 733; approved by the Governor and chaptered 28 September 2026. Read on leginfo.legislature.ca.gov 2026-10-16 (status and chaptered text). Adds Business and Professions Code §§ 22625–22629: 'large private business' means over $500,000,000 in gross annual revenue nationally (§ 22625(g)); 'shall not represent that a customer service chatbot is a human' and must disclose it is 'artificially generated and not human if a reasonable person … is likely to be misled' (§ 22626); during regular business hours, a feature on all platforms 'including online chatbot customer service and telephonic customer service platforms, that allows customers to request to connect to a customer service agent', with a good-faith effort to connect within 15 minutes or book a time within one business day (§ 22627). The 1 January 2027 date is California's default for a regular-session statute (no other operative date found in the text); it also matches the text's own 'as of January 1, 2027'. Enforced by public prosecutors only; exemptions for some utilities, hospitals and credit reporting agencies. Found at build time, after the stage design; David chose to keep it in the lesson on 2026-10-16 (a content decision, not an attestation)."
    )
  },
  "political-ai-calls-waiver": {
    text: "In the US, a political group has asked the FCC to let political callers use recorded or AI voices to call cell phones without consent. As of 21 October 2026, the FCC had not decided, and said it had no plans to act on it.",
    attestation: proposedBy(
      "FCC Consumer and Governmental Affairs Bureau, Public Notice DA 26-940 (released 4 September 2026, CG Docket No. 02-278), opened on docs.fcc.gov 2026-10-16: Club for Growth seeks 'a limited waiver of section 64.1200(a)(1)(iii)' and 'an exemption from section 227(b)(1)(A)(iii)' 'to allow calling parties to make noncommercial, political calls to wireless telephone numbers using an artificial or prerecorded voice – including an AI-generated voice – without obtaining prior express consent'; petition filed 31 August 2026; comments due 5 October, replies 19 October 2026. No decision found by web search on 2026-10-16 (AP, 7 October 2026: a ruling could come 'as soon as late October'). Re-checked 2026-10-21: still no decision; replies closed 19 October, most reply comments opposed it (Communications Daily, 21 October 2026), and an FCC spokesperson told Al Jazeera (19 October 2026) that 'there are zero plans' to move to an order on this or the other petition. Time-limited: re-check before every use, and withdraw or reword after a decision. A facilitator note for adult US groups only, never for students."
    )
  },
  "e3-key-educators": {
    text: "The answer key for the Essentials 3 educators calls is reasonable: each pause point's best choice follows from the FCC's and FTC's advice on unexpected calls, and from the CFPB's findings on company chatbots.",
    attestation: proposedBy(
      "The calls are made up. Call 1 ('District Payroll', a call you didn't make): let it go to voicemail (FCC guide; FCC 2017 alert); hang up without saying 'yes' (can-you-hear-me-fcc); never give the account number, not even part (FCC guide: 'Never share account numbers'); under a ten-minute rush, hang up and call payroll on a number you already have, not one the caller gives (FTC Miller: 'never the number the caller gave you'). Call 2 (you called a supplier's official order line; the AI says it's an AI): say what's wrong in your own words; give the order number, not the password; ask for a person after two wrong answers (chatbots-cfpb); let it send the books and ask for an email record. Best choices sit at places 2, 3, 1, 3 and 2, 3, 1, 2. Judgements, not facts: attest that they are reasonable."
    )
  },
  "e3-key-professionals": {
    text: "The answer key for the Essentials 3 professionals calls is reasonable: each pause point's best choice follows from the FCC's and FTC's advice on unexpected calls, CISA's advisory on fake IT help desk calls, and the CFPB's findings on company chatbots.",
    attestation: proposedBy(
      "The calls are made up. Call 1 ('IT Service Desk' asking for the code it just sent): voicemail, then the help desk on a number you already have; no 'yes'; never read out a code, not even half (help-desk-code-scam, AA23-320A; bank-fraud-call-ftc: no caller gets a code); under a rush and a manager's name, hang up, call the help desk on a known number, and tell IT. Call 2 (you called an insurer's claims line): say what you need; give the claim number and date of birth, not the password; ask for a person when it loops (chatbots-cfpb); ask for its answer in writing rather than act on it. 'Date of birth' is a judgement: insurers commonly ask for it to find a claim. Best choices sit at places 3, 1, 2, 1 and 1, 2, 3, 1. Judgements, not facts."
    )
  },
  "e3-key-students": {
    text: "The answer key for the Essentials 3 students calls is reasonable: each pause point's best choice follows from the FCC's advice on unexpected calls, and every \"hang up\" choice names a trusted adult.",
    attestation: proposedBy(
      "The calls are made up, about the learner's own phone, and ask no student to make a call or record their voice (docs/student-safety.md). Call 1 ('your phone company', 'Can you hear me?', then the account PIN): voicemail and a trusted adult; no 'yes'; never the PIN, not even part (FCC guide: never share 'passwords, PINs'); under a rush, hang up and tell a trusted adult, who calls the number on the bill or website. Call 2 (a parent or carer calls the phone company's official number with the student on speaker; the AI asks for the account password): say what's wrong; give the phone number, not the password; ask for a person when it loops (chatbots-cfpb); let it restart the data and ask for a text record. The tests require a trusted adult in every students choice that hangs up. Best choices sit at places 1, 3, 2, 3 and 3, 1, 2, 3. Judgements, not facts."
    )
  },
  "e3-key-say": {
    text: "The answer key for the Essentials 3 sorter is reasonable: questions and refusals are fine on any call; your name, your reason, an order or claim number and a code your bank sends are only for a call you made to the official number; passwords, PINs, a code on a call you didn't make, \"yes\" to \"Can you hear me?\" and agreeing to move money or pay with gift cards are never said on a call.",
    attestation: proposedBy(
      "Follows the FCC's guide (reviewed 27 February 2026: 'Never share account numbers, Social Security numbers, passwords, PINs'; 'If … a caller asks you to pay with gift cards, it's a scam!'; call back on an official number), the FCC's 2017 'Can You Hear Me' alert, the FTC (T. Miller, 2024: no caller asks for a verification code; never move money to 'protect it'), and the CFPB on chatbots. The middle bin is a judgement: on a call you made to the official number, some banks send a code to confirm it's you, so 'a code your bank sends' sits there, not under 'never'; the FTC's 'no caller will ever ask' is about calls to you. 'Your name, and why you're calling' under 'only on a call you made' is a judgement too: you don't have to identify yourself to someone who called you. No source says these in those words; attest them as reasonable, not as quoted."
    )
  },

  // Essentials 4 (When a Crisis Calls), 2026-12-15. Model proposals, open for review; none is attested.
  // The EU texts were read in the Official Journal PDFs (EU Publications Office) on 2026-12-15.
  "real-alerts-never-ask": {
    text: "In the UK, the Emergency Alerts service never sends emails and never asks for personal details. It doesn't need your phone number or location to send an alert, and an alert gives a phone number or a GOV.UK link for more information.",
    attestation: proposedBy(
      "GOV.UK, 'About Emergency Alerts' (gov.uk/alerts), re-read 2026-12-15: 'The Emergency Alerts service will never send you emails or ever ask you to provide personal details.' 'The government does not need to know your phone number or location to send you an alert.' 'An alert will include a phone number or a link to the GOV.UK website for more information.' GOV.UK, 'How emergency alerts work', re-read 2026-12-15: 'Data about you, your device or location will not be collected or shared.' The FCC and FEMA guides refused scripted reading on 2026-12-15; the US alert rules were read in 47 CFR Part 10 on 2026-12-16 instead (see wea-us), and they let a real US alert carry a link, so this UK line does not carry over to the US."
    )
  },
  "wea-us": {
    text: "In the US, phone companies that take part in Wireless Emergency Alerts must pass on four kinds of alert: Presidential, Imminent Threat, AMBER, and Public Safety. An alert may carry a web link or a phone number. Phone companies may let customers switch off three of the kinds, not the Presidential Alert.",
    attestation: proposedBy(
      "47 CFR Part 10 (Wireless Emergency Alerts), read on the eCFR (the Government Publishing Office's electronic Code of Federal Regulations, current as of 2026-12-01) on 2026-12-16. § 10.2: the system is 'voluntary'. § 10.400: a participating provider 'is required to receive and transmit four classes of Alert Messages: Presidential Alert; Imminent Threat Alert; Child Abduction Emergency/AMBER Alert; and Public Safety Message.' § 10.441: providers 'are required to support Alert Messages that include an embedded Uniform Resource Locator (URL)… or an embedded telephone number.' § 10.280(a): providers 'may provide their subscribers with the option to opt out of the \"Child Abduction Emergency/AMBER Alert,\" \"Imminent Threat Alert\" and \"Public Safety Message\" classes'; the Presidential Alert is not listed. This is the opposite of the UK line in real-alerts-never-ask: a real US alert may hold a link, so a link alone proves nothing. The FCC's and FEMA's own guides refused scripted reading on 2026-12-15 and 2026-12-16, so no US 'alerts never ask for details' line is made. A reviewer should check the Part 10 text has not changed since and find a readable official source for that line."
    )
  },
  "jma-eew-seconds": {
    text: "In Japan, an Earthquake Early Warning usually comes only a few seconds, at most a few tens of seconds, before strong shaking, and near the centre of a quake it can come too late. It reaches people by TV, radio, local loudspeakers and mobile phones, and Japan's weather agency says to protect yourself first.",
    attestation: proposedBy(
      "Japan Meteorological Agency (JMA), read in Japanese on data.jma.go.jp on 2026-12-16 (index page updated 2026-12-15); translations are the model's and a reviewer should check them. 'Features and limits' page (shikumi/tokusei.html): the time from a warning to strong shaking is '数秒から長くても数十秒程度と極めて短く、震源に近いところでは速報が間に合いません' (a few seconds to at most a few tens of seconds; near the epicentre the warning is not in time); predicted intensity can be off by about one level. 'How to receive' page (katsuyou/receive.html): TV and radio, municipal disaster radio via J-ALERT, and mobile phones from five carriers with a shared alert sound. 'When you see or hear a warning' page (koudou/koudou.html): 'まず身の安全を確保する' (first make sure you are safe). JMA's older English pages (jma.go.jp/jma/en/Activities/eew3.html, 2007) say the same about timing and add that false alarms can occur."
    )
  },
  "jma-fake-eew": {
    text: "Japan's weather agency warns that emails and social media posts made to look like Earthquake Early Warnings have nothing to do with it, and that people should not open their links. It also says it never visits homes to install warning receivers or asks for personal details in surveys.",
    attestation: proposedBy(
      "JMA press release, 24 September 2014, '緊急地震速報を装った迷惑メールにご注意下さい': such spam 'は、気象庁とは全く関係ありません' (has nothing at all to do with JMA); do not open links in warning-like emails from unknown addresses or warning-like posts from unknown accounts. JMA press release, 30 January 2008, on scams using the warnings: JMA does not require households to install receivers or come to install them, and its surveys do not visit homes or ask people to write down personal information. Both read in Japanese on jma.go.jp on 2026-12-16; translations are the model's. The releases are old, but JMA's current warnings page (updated 2026-12-15) still lists both under 'ご注意ください' (please be careful), so the advice stands. No recent (three-year) source on current fake-warning scams in Japan was opened; a reviewer should look for one."
    )
  },
  "au-scams-framework": {
    text: "In Australia, the Scams Prevention Framework makes banks, phone companies, and social media, search and messaging services take reasonable steps to prevent, detect, report, disrupt and respond to scams, and give people an easy way to report one. Most of these duties apply from 31 March 2027.",
    attestation: proposedBy(
      "Scams Prevention Framework Act 2025 (Cth), Act No. 15, 2025, which inserts Part IVF into the Competition and Consumer Act 2010, read as made on legislation.gov.au on 2026-12-16. s 58AB: regulated entities must comply with principles about governance and 'preventing, detecting, reporting, disrupting and responding to scams'. s 58BJ: 'take reasonable steps to prevent another person from committing a scam' (civil penalty). s 58BZC: 'an accessible mechanism for a person to report' a scam. s 58BZD: 'an accessible and transparent internal dispute resolution mechanism'. Competition and Consumer (Scams Prevention Framework—Regulated Sectors) Designation 2026, F2026L00627, registered 28 May 2026, read the same day: designates banking (ss 11–12, ASIC), telecommunications voice calls and messages (ss 13–14, ACMA), and instant messaging, internet search and social media services (s 15). ss 101–103: until 31 March 2027 these services are regulated only for sector codes, dispute-scheme authorisation and, from 1 September 2026, dispute-scheme membership; the principles apply in full from 31 March 2027. The register showed no amendment to either instrument on 2026-12-16. Scamwatch and the Emergency Alert site refused scripted reading, so the lesson makes no Australian alert claim."
    )
  },
  "colorado-chatbot-disclosure": {
    text: "In Colorado, from 1 January 2027, a chatbot open to the public that is built to simulate human conversation must tell users it is AI: at the start of each day's first chat, at least every three hours or as a notice that stays visible, and whenever a user asks. The law leaves out customer service and other shopping or payment helpers.",
    attestation: proposedBy(
      "House Bill 26-1263, 'Conversational Artificial Intelligence Service Operator Requirements', Colorado Session Laws 2026, ch. 208, approved 29 May 2026, read on leg.colorado.gov on 2026-12-16 (bill page status 'Became Law'; signed Act PDF). Adds C.R.S. 6-1-1708(3): 'ON AND AFTER JANUARY 1, 2027, AN OPERATOR SHALL CLEARLY AND CONSPICUOUSLY DISCLOSE TO A USER THAT A CONVERSATIONAL ARTIFICIAL INTELLIGENCE SERVICE IS ARTIFICIAL INTELLIGENCE', at the start of a user's first interaction each day, 'AT LEAST ONCE EVERY THREE HOURS' or 'AS A PERSISTENT DISCLOSURE', and in response to user prompts about whether it is 'ARTIFICIALLY GENERATED AND NOT HUMAN'. 6-1-1701(3.5)(b) excludes software 'PRIMARILY DESIGNED TO PROVIDE COMMERCE-RELATED OR TRANSACTIONAL ASSISTANCE, INCLUDING … CUSTOMER SUPPORT, OR CUSTOMER SERVICE', business-internal tools and some health-care uses, so unlike California's AB 1609 (california-human-agent-law) it does not reach a bank's customer service bot. Section 3 makes the Act open to a referendum petition; I found none and the page showed 'Became Law', but a reviewer should confirm. The Act's text names no penalty; enforcement was not checked. Colorado's 2024 AI Act (SB 24-205) no longer stands: SB 26-189 (Colorado Session Laws 2026, ch. 131, approved 14 May 2026) repealed and reenacted C.R.S. part 17 of article 1 of title 6 as rules for 'automated decision-making technology' in decisions about school, jobs, housing, credit, insurance, health care and public benefits, from 1 January 2027 (s. 5). Both Acts amend part 17, including 6-1-1701; how the two fit together was not checked."
    )
  },
  "public-warning-duty": {
    text: "Since 21 June 2022, EU countries that have a public warning system must make sure its warnings about a major emergency or disaster reach the people concerned on their mobile phones, or by another route that works as well, such as an app.",
    attestation: proposedBy(
      "Directive (EU) 2018/1972 (European Electronic Communications Code), Art. 110(1): 'By 21 June 2022, Member States shall ensure that, when public warning systems regarding imminent or developing major emergencies and disasters are in place, public warnings are transmitted by providers of mobile number-based interpersonal communications services to the end-users concerned.' Art. 110(2) allows other services or 'a mobile application relying on an internet access service' if equally effective. Read in OJ L 321, 17.12.2018, on 2026-12-15. A directive: each country's own law carries it out. No recent source confirming it is unchanged was opened; a reviewer should check for amendments."
    )
  },
  "gdpr-health-special": {
    text: "Under the GDPR, health data is a special category of personal data. Processing it is prohibited unless one of the exceptions in Article 9(2) applies, such as the person's explicit consent.",
    attestation: proposedBy(
      "Regulation (EU) 2016/679 (GDPR), Art. 9(1): processing of 'data concerning health' 'shall be prohibited'; Art. 9(2): 'Paragraph 1 shall not apply if one of the following applies: (a) the data subject has given explicit consent…'. Read in OJ L 119, 4.5.2016, on 2026-12-15. A reviewer should check the GDPR has not been amended on this point (the EU's 2025 digital simplification proposals touched the GDPR)."
    )
  },
  "gdpr-breach-clock": {
    text: "Under the GDPR, an organisation must report a personal data breach to its data protection authority without undue delay and, where it can, within 72 hours of becoming aware of it, unless the breach is unlikely to put people at risk. If the risk to people is high, it must also tell them without undue delay.",
    attestation: proposedBy(
      "GDPR Art. 33(1): 'the controller shall without undue delay and, where feasible, not later than 72 hours after having become aware of it, notify the personal data breach to the supervisory authority… unless the personal data breach is unlikely to result in a risk to the rights and freedoms of natural persons.' Art. 34(1): 'When the personal data breach is likely to result in a high risk… the controller shall communicate the personal data breach to the data subject without undue delay.' Read in OJ L 119, 4.5.2016, on 2026-12-15. A reviewer should check for amendments since (see gdpr-health-special)."
    )
  },
  "hipaa-breach-clock": {
    text: "Under HIPAA's Breach Notification Rule, an organisation it covers must tell each person affected by a breach of unsecured health information without unreasonable delay, and no later than 60 calendar days after it finds the breach. A business partner that holds the data for it must report to it within the same limit. A breach of 500 or more people must also go to the US health department when the people are told.",
    attestation: proposedBy(
      "45 CFR Part 164, Subpart D, read on the eCFR (current as of 2026-12-01) on 2026-12-16. § 164.404(b): a covered entity must notify each individual 'without unreasonable delay and in no case later than 60 calendar days after discovery of a breach'; § 164.404(a)(2): a breach is treated as discovered on the first day it 'is known… or, by exercising reasonable diligence, would have been known'. § 164.410(b): a business associate has the same 60-day limit to notify the covered entity. § 164.408: for 500 or more individuals, notify the Secretary of Health and Human Services 'contemporaneously with the notice required by § 164.404(a)'; for fewer, keep a log and notify within 60 days after the end of the calendar year. § 164.406: more than 500 residents of a State also means notice to prominent media. § 164.412: a law-enforcement official may delay a notice. Unlike the GDPR's 72 hours (gdpr-breach-clock), the US limit is 60 days; the two are different laws for different data. Who counts as a covered entity or business associate (45 CFR 160.103) was not opened, so the claim says 'an organisation it covers'. Many US states have their own breach laws, some stricter; none was checked. A reviewer should check both."
    )
  },
  "nis2-reporting": {
    text: "Under NIS2, EU countries must make covered organisations, including larger healthcare providers, report a significant incident: an early warning within 24 hours of becoming aware of it, an incident notification within 72 hours, and a final report within a month. For banks, DORA's reporting rules apply instead.",
    attestation: proposedBy(
      "Directive (EU) 2022/2555 (NIS2), Art. 23(4)(a): 'within 24 hours of becoming aware of the significant incident, an early warning'; (b) 'within 72 hours… an incident notification'; (d) 'a final report not later than one month after the submission of the incident notification'. Annex I lists 'Health — Healthcare providers' and 'Banking — Credit institutions'. Art. 2(1): applies to entities that are medium-sized or larger. Art. 4(1): where a sector-specific EU act has at least equivalent reporting duties, NIS2's do not apply; DORA Art. 1(2) says DORA is that act for financial entities. Read in OJ L 333, 27.12.2022, on 2026-12-15. A directive: deadlines reach organisations through each country's law, and transposition dates varied."
    )
  },
  "dora-reporting": {
    text: "Under DORA, banks and other financial firms must report a major ICT-related incident to their supervisor: an initial notification within 4 hours of classifying it as major and no later than 24 hours after becoming aware of it, an intermediate report within 72 hours, and a final report within a month. If clients' money is affected, they must tell clients without undue delay.",
    attestation: proposedBy(
      "Regulation (EU) 2022/2554 (DORA), Art. 19(1): financial entities 'shall report major ICT-related incidents to the relevant competent authority'; Art. 19(3): where an incident 'has an impact on the financial interests of clients', they shall 'without undue delay… inform their clients'. Applies from 17 January 2025 (Art. 64). Time limits: Commission Delegated Regulation (EU) 2025/301, Art. 5(1): initial notification 'within four hours from the classification of the ICT-related incident as a major ICT-related incident and no later than 24 hours from the moment the financial entity has become aware'; intermediate report 'within 72 hours from the submission of the initial notification'; final report 'no later than one month after' the latest intermediate report. Art. 5(2) covers incidents classified as major later. Read in OJ L 333, 27.12.2022 and OJ L 2025/301, 20.2.2025, on 2026-12-15."
    )
  },
  "ai-public-text-disclosure": {
    text: "Since 2 August 2026, under the EU AI Act, an organisation that publishes AI-generated or AI-altered text to inform the public on matters of public interest must disclose that it was made with AI. This does not apply if a person reviewed it and someone holds editorial responsibility for it.",
    attestation: proposedBy(
      "Regulation (EU) 2024/1689 (AI Act), Art. 50(4), second subparagraph: 'Deployers of an AI system that generates or manipulates text which is published with the purpose of informing the public on matters of public interest shall disclose that the text has been artificially generated or manipulated. This obligation shall not apply… where the AI-generated content has undergone a process of human review or editorial control and where a natural or legal person holds editorial responsibility'. Applies from 2 August 2026 (Art. 113). Read in OJ L, 12.7.2024, on 2026-12-15. The AI Omnibus, Regulation (EU) 2026/1744 (OJ L, 24.7.2026; in force 27 July 2026), read the same day: amends Art. 50(7) (codes of practice) and adds until 2 December 2026 for Art. 50(2) marking by systems already on the market; it does not change Art. 50(4). The Commission's AI Act page (updated 27 November 2026) says the transparency rules apply from August 2026. Whether a company's flood update is 'a matter of public interest' is a judgement for a lawyer; the lesson keeps to 'where the rules require'."
    )
  },
  "e4-key-professionals": {
    text: "The answer key for the Essentials 4 professionals Crisis Clock is reasonable: each event's status, owner and timing follow from the EU, UK, US and Japanese rules and guidance cited in this lesson's claims.",
    attestation: proposedBy(
      "The events are made up. 1 alert: genuine, emergency liaison, now (real-alerts-never-ask; public-warning-duty). 2 'safe account' AI-voice call: fake, fraud team, now (bank-fraud-call-ftc). 3 records text asking for an insurance number: fake, communications, now; a breach clock only if real data leaked (gdpr-health-special, gdpr-breach-clock). 4 the bank's AI line that says it's a person: real but breaks a rule, compliance, now (ai-disclosure-laws, Art. 50(1)). 5 data centre flooded, payments stop: genuine, IT and security, within 4 hours (dora-reporting). 6 clinic booking system down at a large provider: genuine, IT and security, within 24 hours (nis2-reporting). 7 New York customers asked for a code: fake, New York office, now (bank-fraud-call-ftc). 8 message styled as a Tokyo earthquake warning, asking staff to verify an account at a link (10:00 in Riverbend, 18:00 in Tokyo, in winter time): fake, Tokyo office, now (jma-fake-eew: Japan's weather agency says such messages have nothing to do with it and not to open their links; it names TV, radio, local loudspeakers and phones as the real routes, jma-eew-seconds). 9 AI-drafted public update with false and unchecked lines and a request for account numbers: real but breaks a rule, communications, now (ai-public-text-disclosure; real updates don't ask for details). Owners are one reasonable split; organisations divide these teams differently."
    )
  },
  "e4-key-educators": {
    text: "The answer key for the Essentials 4 educators Crisis Clock is reasonable: each event's status, owner and timing follow from the rules and guidance cited in this lesson's claims, with the school's safeguarding route first.",
    attestation: proposedBy(
      "The events are made up. 1 alert: genuine, head, now (real-alerts-never-ask). 2 'District Payroll' AI-voice call asking for an account number: fake, office, now (bank-fraud-call-ftc; Essentials 3's payroll call). 3 'school nurse' text asking for an insurance number: fake, office, now; data protection officer checks for a breach (gdpr-health-special). 4 look-alike login banner: fake, IT contact, now (Essentials 1 and 2 on look-alike addresses). 5 parent's call about a child home alone near the river: genuine, safeguarding lead, now, emergency number if in danger (docs/student-safety.md). 6 voice-cloned call to the partner school: fake, partner school, now (voice-cloning-bank-access; FBI on AI voice cloning). 7 class list with health needs pasted into a free chatbot: real but breaks a rule, data protection officer, within 72 hours if it is a reportable breach (gdpr-health-special, gdpr-breach-clock). 8 AI-drafted parent update with an unchecked line and a request for details: real but breaks a rule, head, now (ai-public-text-disclosure). Roles are one reasonable split; schools differ."
    )
  },
  "e4-key-students": {
    text: "The answer key for the Essentials 4 students Crisis Clock is reasonable: a trusted adult first for every message, the bank or clinic only on their official numbers, and the emergency number only for a real emergency.",
    attestation: proposedBy(
      "The events are made up, and follow the safeguarding route in docs/student-safety.md: a trusted adult first; nobody makes a call in the lesson. 1 alert: genuine, trusted adult, now (real-alerts-never-ask). 2 'safe account' call on a parent's phone: fake, trusted adult who calls the bank on its official number, now (bank-fraud-call-ftc). 3 clinic text asking for an insurance number: fake, trusted adult who calls the clinic on its official number, today (gdpr-health-special: clinics don't ask for this by text). 4 neighbour stuck in floodwater, seen from a window: genuine, emergency number, now; an adult calls it, or the learner if no adult is near. 5 '£200 relief' text asking for a bank card: fake, trusted adult, today. 6 aunt gets a call in a parent's cloned voice: fake, trusted adult, now; family secret word (voice-protection-fbi-fcc). 7 notice inside the bank's own app that asks for nothing: genuine, trusted adult, it can wait. 8 school post written with AI asking for phone numbers: real but breaks a rule, trusted adult, today; check the school's website (ai-public-text-disclosure)."
    )
  }
};

/**
 * The desk's sign-offs (attestations.js) over the blocks above. An attestation
 * replaces the block; a rejection is added to it, so the proposal stays on the
 * record. BASE keeps the blocks as written here, for the desk and for Undo.
 */
export function mergeAttestation(base, entry) {
  if (!entry) return base;
  if (entry.rejection && !entry.source) return { ...base, rejection: entry.rejection };
  return entry;
}

export const BASE = Object.fromEntries(Object.entries(CLAIMS).map(([id, c]) => [id, c.attestation]));

for (const [id, entry] of Object.entries(ATTESTATIONS)) {
  if (!CLAIMS[id]) throw new Error(`attestations.js signs "${id}", which is not a claim in claims.js.`);
  CLAIMS[id].attestation = mergeAttestation(CLAIMS[id].attestation, entry);
}
