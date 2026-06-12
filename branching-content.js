/* ============================================================
   Branching Scenario — ALL EDITABLE CONTENT
   File:  branching-content.js
   --------------------------------------------------------------
   A "hybrid" branching scenario engine: a FORKING decision graph
   PLUS four hidden meters that some branches require to unlock.

   This file defines everything the learner reads or chooses:
     SECTION 1 — Meta (module code + scenario title)
     SECTION 2 — Intro screen
     SECTION 3 — Scenario context
     SECTION 4 — Meters (the four hidden dials)
     SECTION 5 — Lesson link pools (reused across options)
     SECTION 6 — GRAPH A "Forking Path" (topology diverges)
     SECTION 7 — GRAPH B "Pressure System" (meter-gated doors)
     SECTION 8 — Endings (forking terminals + meter-profile endings)
     SECTION 9 — UI labels

   NODE shape (decision):
     {
       id, eyebrow, question, prompt,
       options: [
         {
           label,                 // short text shown ON the pill
           summary,               // revealed under the pill when picked
           reflection,            // shown in the end-of-scenario debrief
           lessons: [LESSON.x],   // readings shown in the debrief
           effects: { governance, people, performance, trust },  // meter deltas
           next: 'nodeId' | endingId | 'RESOLVE',                 // where it leads
           gate: (m) => boolean,  // OPTIONAL — option is LOCKED until true
           gateHint: 'Locked — requires …'                       // shown when locked
         }
       ]
     }
   ============================================================ */

(function () {


/* ──────────────────────────────────────────────────────────────
   SECTION 1 — META
   ────────────────────────────────────────────────────────────── */
const META = {
  code:    "OMBA12033",
  eyebrow: "Branching Scenario",
  title:   "The Integration Dilemma: Governance Under Pressure",
};


/* ──────────────────────────────────────────────────────────────
   SECTION 2 — INTRO SCREEN
   ────────────────────────────────────────────────────────────── */
const INTRO = {
  left: {
    heading: "Branching Scenario",
    bodyParas: [
      "This is a branching simulation. Unlike a fixed quiz, the path you travel is built by your decisions — different choices open different scenes, and some routes only unlock if your earlier leadership has earned them.",
      "Four dimensions of the business respond quietly to every choice you make: Ethics & Governance, People & Culture, Financial Performance, and Stakeholder Trust. You won't see the dials while you play — only at the end, when the consequences are revealed.",
      "There is no single right answer. There are stronger and weaker ways to lead under pressure, and a map at the end will show the road you took and the roads you didn't.",
    ],
    cta: "Choose a structure below, then click Continue to begin.",
  },
  right: {
    heading: "Learning Objectives",
    lead: "By the end of this activity, learners will be able to:",
    objectives: [
      "Apply ethical leadership theories (Theory Y, Servant Leadership) to a live organisational integration.",
      "Evaluate ethics reporting systems, whistleblower protection, and internal controls under commercial pressure.",
      "Analyse the trade-offs between short-term synergy targets and long-term CSR and sustainability value.",
    ],
  },
};


/* ──────────────────────────────────────────────────────────────
   SECTION 3 — SCENARIO CONTEXT
   ────────────────────────────────────────────────────────────── */
const CONTEXT = {
  eyebrow:  "Introduction",
  heading:  "Scenario (Problem / Context)",
  paragraphs: [
    "You are the newly appointed Chief Operating Officer of \"Meridian Logistics,\" a regional freight company acquired three weeks ago by the national group \"Calderon Holdings.\" You have one hundred days to integrate operations and report to a new board.",
    "Due diligence surfaced three unresolved risks. Frontline drivers have stopped filing safety-incident reports for fear of blame. A long-serving procurement manager is the subject of vendor-kickback rumours. And customer shipment data is held with weak privacy controls. Meanwhile, the board has set a target of \u00a34 million in \"synergy savings\" this year.",
  ],
  bold:
    "Balance leadership, governance, ethics reporting, and sustainability — or watch the integration unravel. Every choice moves the dials you cannot see.",
};


/* ──────────────────────────────────────────────────────────────
   SECTION 4 — METERS
   The four hidden dials. Each starts at `start` (0–100).
   ────────────────────────────────────────────────────────────── */
const METERS = [
  { key: "governance",  label: "Ethics & Governance",   short: "Governance",  color: "#7a6cd6" },
  { key: "people",      label: "People & Culture",      short: "People",      color: "#59a85f" },
  { key: "performance", label: "Financial Performance", short: "Performance", color: "#ed8b2b" },
  { key: "trust",       label: "Stakeholder Trust",     short: "Trust",       color: "#3b7fc7" },
];
const METER_START = { governance: 50, people: 50, performance: 50, trust: 50 };


/* ──────────────────────────────────────────────────────────────
   SECTION 5 — LESSON LINK POOLS
   Reused across options so you only edit a URL once.
   ────────────────────────────────────────────────────────────── */
const BASE = "https://www.openlearning.com/rafflesuniversity/courses/omba12033-leadership-and-governance/";
const LESSON = {
  leadership: { title: "3.1 Managers as Ethical Leaders — Theory X/Y & Servant Leadership", url: BASE + "3-managers-as-ethical-leaders/" },
  hiring:     { title: "3.1 Part 2: Hiring Screens & Theory Y in Practice",                 url: BASE + "3-hiring-screens-theory-y/" },
  reporting:  { title: "3.2 Ethics Reporting & Internal Controls",                          url: BASE + "3-ethics-reporting-and-internal-controls/" },
  whistle:    { title: "3.2 Part 2: Whistleblower Protections & Audit Response",            url: BASE + "3-whistleblower-protections/" },
  csr:        { title: "3.3 CSR & Sustainability for Long-Term Value",                      url: BASE + "3-csr-and-sustainability/" },
  tbl:        { title: "3.3 Part 2: Triple Bottom Line & ISO 14001",                        url: BASE + "3-triple-bottom-line-iso14001/" },
  board:      { title: "3.4 Board Governance & the Audit Committee",                        url: BASE + "3-board-governance-audit-committee/" },
};


/* ──────────────────────────────────────────────────────────────
   SECTION 6 — GRAPH A: "FORKING PATH"
   The SHAPE of the journey changes. Your first move sends you down
   a genuinely different middle act before the paths reconverge.
   ────────────────────────────────────────────────────────────── */
const FORKING = {
  key:   "forking",
  start: "f1",
  nodes: {

    /* ---- ACT 1 — the fork ------------------------------------ */
    f1: {
      eyebrow:  "Week One",
      question: "It is your first week. The integration clock is running and the whole floor is watching how you will lead. Where do you put your first energy?",
      prompt:   "What is your first move?",
      options: [
        {
          label: "Listen first",
          summary: "Run a frontline listening tour and open town halls before changing anything.",
      prompt:   "What is your first move?",
          reflection: "A Servant Leadership and Theory Y opening: you assume people want to contribute and you gather ground truth before acting. It costs early momentum on numbers, but it builds the trust you will need to make hard changes stick.",
          lessons: [LESSON.leadership],
          effects: { governance: 2, people: 12, performance: -6, trust: 6 },
          next: "f2_people",
        },
        {
          label: "Lock the numbers",
          summary: "Demand a full synergy-savings plan from finance inside week one.",
          reflection: "A performance-first, arguably Theory X opening. The board will like the speed, but leading with cuts before you understand the culture risks hard-wiring fear into a workforce that is already disengaged.",
          lessons: [LESSON.leadership, LESSON.board],
          effects: { governance: 0, people: -8, performance: 12, trust: -2 },
          next: "f2_numbers",
        },
        {
          label: "Open the controls",
          summary: "Commission an independent governance and internal-controls review.",
          reflection: "You treat the inherited risks as the first priority. A controls review is the right instinct for a firm with reporting and procurement red flags — though acting before you have relationships can read as distrust.",
          lessons: [LESSON.reporting, LESSON.board],
          effects: { governance: 12, people: 0, performance: -6, trust: 6 },
          next: "f2_gov",
        },
      ],
    },

    /* ---- ACT 2A — the PEOPLE branch -------------------------- */
    f2_people: {
      eyebrow:  "The Listening Tour",
      question: "Your tour confirms the worst of due diligence: drivers hide near-misses because the previous manager punished whoever reported them. A serious near-miss has just gone unlogged.",
      prompt:   "How do you rebuild reporting?",
      options: [
        {
          label: "Just-culture reset",
          summary: "Launch a no-blame reporting system with a visible, supportive leadership response.",
          reflection: "A 'just culture' separates honest error from recklessness and rewards disclosure. It is the evidence-based way to surface risk early and signals Theory Y trust to a battered workforce.",
          lessons: [LESSON.leadership, LESSON.reporting],
          effects: { governance: 8, people: 10, performance: -4, trust: 6 },
          next: "f3",
        },
        {
          label: "Tighten enforcement",
          summary: "Mandate reporting with disciplinary penalties for anyone who fails to log an incident.",
          reflection: "Compelling reports by threat treats the symptom, not the cause. Under a punitive regime people learn to hide incidents better, not report them — deepening exactly the blame culture you were asked to fix.",
          lessons: [LESSON.leadership],
          effects: { governance: 4, people: -8, performance: 0, trust: -4 },
          next: "f3",
        },
      ],
    },

    /* ---- ACT 2B — the NUMBERS branch ------------------------- */
    f2_numbers: {
      eyebrow:  "The Synergy Plan",
      question: "Finance hands you a plan that hits \u00a34m fast — but a third of the savings come from cutting the safety-and-compliance team and deferring fleet maintenance.",
      prompt:   "How do you respond to the plan?",
      options: [
        {
          label: "Reject & rebuild",
          summary: "Refuse cuts to safety and compliance; find the savings in routing and fuel instead.",
          reflection: "You protect the control environment and the people who keep it honest, accepting a slower path to the target. This is the defensible long-term call — hidden safety liabilities dwarf the saving.",
          lessons: [LESSON.reporting, LESSON.csr],
          effects: { governance: 10, people: 6, performance: -6, trust: 6 },
          next: "f3",
        },
        {
          label: "Phased compromise",
          summary: "Take the routing savings now; defer only genuinely non-critical maintenance.",
          reflection: "A pragmatic middle path that banks real savings while drawing a line at safety-critical work. The risk is that 'temporary' deferral quietly becomes permanent under board pressure.",
          lessons: [LESSON.board, LESSON.csr],
          effects: { governance: -2, people: -2, performance: 6, trust: 0 },
          next: "f3",
        },
        {
          label: "Take the win",
          summary: "Accept the plan as-is to show the board fast, decisive results.",
          reflection: "Banking early savings by gutting compliance and deferring maintenance trades durable enterprise value for an earnings headline. You are mortgaging the firm's safety record to look decisive.",
          lessons: [LESSON.board],
          effects: { governance: -12, people: -10, performance: 12, trust: -6 },
          next: "f3",
        },
      ],
    },

    /* ---- ACT 2C — the GOVERNANCE branch ---------------------- */
    f2_gov: {
      eyebrow:  "The Controls Review",
      question: "The review lands early and ugly: it names the procurement manager and flags \u00a3600k of contracts steered to a single vendor over three years.",
      prompt:   "What do you do with the finding?",
      options: [
        {
          label: "Escalate cleanly",
          summary: "Refer it to the audit committee and suspend the manager pending an independent investigation.",
          reflection: "Routing the finding to an independent audit committee — not down the implicated chain — is textbook governance. It is disruptive mid-integration, but it protects the investigation's integrity.",
          lessons: [LESSON.board, LESSON.reporting],
          effects: { governance: 12, people: -2, performance: 0, trust: 8 },
          next: "f3",
        },
        {
          label: "Quiet word",
          summary: "Handle it privately with the manager to avoid disruption during integration.",
          reflection: "A private warning leaves the implicated party in place and creates no record. It protects short-term calm at the cost of the control environment and your own exposure if the scheme is live.",
          lessons: [LESSON.reporting],
          effects: { governance: -8, people: 0, performance: 2, trust: -6 },
          next: "f3",
        },
        {
          label: "Sit on it",
          summary: "Park the finding until after the 100 days so it doesn't spook the new board.",
          reflection: "Suppressing a live procurement-fraud flag to manage optics is the gravest option here. It converts a manageable problem into a cover-up and personal liability.",
          lessons: [LESSON.board],
          effects: { governance: -14, people: 0, performance: 4, trust: -8 },
          next: "f3",
        },
      ],
    },

    /* ---- ACT 3 — convergence: the whistleblower -------------- */
    f3: {
      eyebrow:  "The Whistleblower",
      question: "Whatever path you took, a junior analyst now comes to you privately. She has evidence the kickback scheme is still live — and she is terrified of retaliation. She has told no one else.",
      prompt:   "How do you handle her report?",
      options: [
        {
          label: "Protect & act",
          summary: "Activate the anonymous channel and an independent audit; guarantee non-retaliation in writing.",
          reflection: "Correct. A confidential channel plus an independent audit response, with explicit non-retaliation protection, upholds the control environment and signals that breaches are taken seriously regardless of seniority.",
          lessons: [LESSON.whistle, LESSON.reporting],
          effects: { governance: 12, people: 6, performance: 0, trust: 10 },
          next: "f4_high",
        },
        {
          label: "Investigate quietly",
          summary: "Look into it yourself, informally, without activating any formal protections.",
          reflection: "Acting on the tip is better than ignoring it, but handling it personally with no formal protections leaves the whistleblower exposed and the evidence chain weak. Good intentions, poor controls.",
          lessons: [LESSON.whistle],
          effects: { governance: -2, people: -2, performance: 0, trust: -2 },
          next: "f4_high",
        },
        {
          label: "Refer upward",
          summary: "Send her to the HR Head — who sits in the chain the rumours implicate.",
          reflection: "Routing the report through the very function it implicates exposes the whistleblower to retaliation and lets the fraud continue. It is the classic internal-control failure.",
          lessons: [LESSON.whistle, LESSON.reporting],
          effects: { governance: -10, people: -6, performance: 0, trust: -8 },
          next: "f4_low",
        },
      ],
    },

    /* ---- ACT 4 — the board, arriving from strength ----------- */
    f4_high: {
      eyebrow:  "Day Ninety",
      question: "The board is pleased and wants the final \u00a31m of savings. The CEO proposes scrapping the new Environmental Management System (EMS) and the emissions-reporting programme to get there.",
      prompt:   "What is your recommendation to the board?",
      options: [
        {
          label: "Defend the EMS",
          summary: "Make the Triple Bottom Line / ISO 14001 case and find the \u00a31m elsewhere.",
          reflection: "Defending the EMS protects the firm's licence to operate and avoids hidden environmental liabilities that would dwarf the one-off saving. Sustainability is treated as core, not discretionary.",
          lessons: [LESSON.csr, LESSON.tbl],
          effects: { governance: 8, people: 2, performance: -4, trust: 8 },
          next: "end_steward",
        },
        {
          label: "Scale, don't scrap",
          summary: "Keep the core EMS but pause voluntary emissions disclosure for a year.",
          reflection: "A defensible compromise that preserves the substance of environmental control while deferring a voluntary commitment. It buys time without abandoning the principle — provided the pause does not become permanent.",
          lessons: [LESSON.csr],
          effects: { governance: 2, people: 0, performance: 4, trust: 0 },
          next: "end_balanced",
        },
        {
          label: "Cut it",
          summary: "Scrap the EMS to bank the savings and close out the 100 days on target.",
          reflection: "Treating the EMS as switch-off-able spend invites regulatory scrutiny and reputational damage, and trades durable value for a one-off bump. After everything else you built, this undercuts it.",
          lessons: [LESSON.csr, LESSON.tbl],
          effects: { governance: -12, people: -2, performance: 10, trust: -6 },
          next: "end_traded",
        },
      ],
    },

    /* ---- ACT 4 — the board, arriving from weakness ----------- */
    f4_low: {
      eyebrow:  "Day Ninety",
      question: "The kickback report you mishandled is now circulating as a rumour. The board, uneasy, still wants its final \u00a31m — and the CEO is pushing to scrap the EMS to find it.",
      prompt:   "What is your recommendation to the board?",
      options: [
        {
          label: "Defend the EMS",
          summary: "Try to hold the line on sustainability despite the credibility you have lost.",
          reflection: "The right call on substance — but made from a weakened position. With trust already drained, principled stands land as deflection. Governance capital has to be banked before you need to spend it.",
          lessons: [LESSON.csr, LESSON.tbl],
          effects: { governance: 6, people: 2, performance: -4, trust: 4 },
          next: "end_recovered",
        },
        {
          label: "Scale, don't scrap",
          summary: "Offer a partial cut to keep the board onside while you steady the ship.",
          reflection: "A survival compromise. It keeps you in the room, but trading principle for political cover while a fraud rumour spreads rarely buys lasting stability.",
          lessons: [LESSON.csr, LESSON.board],
          effects: { governance: -2, people: -2, performance: 4, trust: -2 },
          next: "end_fragile",
        },
        {
          label: "Cut it",
          summary: "Give the board everything it wants to rebuild your own standing.",
          reflection: "Abandoning environmental controls on top of a buried fraud report stacks risk on risk. You are hitting the number while quietly dismantling the firm's defences.",
          lessons: [LESSON.csr, LESSON.tbl],
          effects: { governance: -12, people: -6, performance: 10, trust: -8 },
          next: "end_scandal",
        },
      ],
    },
  },
};


/* ──────────────────────────────────────────────────────────────
   SECTION 7 — GRAPH B: "PRESSURE SYSTEM"
   Everyone walks the SAME five decision points — but several
   options are GATED behind meter thresholds. Earlier leadership
   opens or closes the doors you find later. Locked doors stay
   visible, so learners see the consequence of their record.
   ────────────────────────────────────────────────────────────── */
const PRESSURE = {
  key:   "pressure",
  start: "p1",
  resolveByMeters: true,   // endings chosen from the meter profile
  nodes: {

    p1: {
      eyebrow:  "Week One",
      question: "It is your first week. How you open will set the dials that decide which doors stay open later.",
      prompt:   "What is your first move?",
      options: [
        {
          label: "Listen first",
          summary: "A Servant-Leadership opening — listening tours and town halls before any change.",
          reflection: "Builds People and Trust early. Those reserves are exactly what later options will demand.",
          lessons: [LESSON.leadership],
          effects: { governance: 2, people: 12, performance: -6, trust: 6 },
          next: "p2",
        },
        {
          label: "Lock the numbers",
          summary: "A performance-first opening — synergy plan demanded in week one.",
          reflection: "Buys Financial Performance at the cost of People and Trust. It can unlock options that need money, but starves the ones that need goodwill.",
          lessons: [LESSON.leadership, LESSON.board],
          effects: { governance: 0, people: -8, performance: 12, trust: -2 },
          next: "p2",
        },
        {
          label: "Open the controls",
          summary: "A governance-first opening — independent controls review commissioned at once.",
          reflection: "Banks Governance and Trust early — the currency the board's later decisions will require.",
          lessons: [LESSON.reporting, LESSON.board],
          effects: { governance: 12, people: 0, performance: -6, trust: 6 },
          next: "p2",
        },
      ],
    },

    p2: {
      eyebrow:  "Safety Reporting",
      question: "Drivers are hiding near-misses for fear of blame. A serious one has just gone unlogged. How you respond depends partly on what you can afford.",
      prompt:   "How do you rebuild reporting?",
      options: [
        {
          label: "Just-culture reset",
          summary: "A no-blame reporting system with a visible, supportive leadership response.",
          reflection: "The evidence-based fix: separate honest error from recklessness and reward disclosure.",
          lessons: [LESSON.leadership, LESSON.reporting],
          effects: { governance: 8, people: 10, performance: -4, trust: 6 },
          next: "p3",
        },
        {
          label: "Tighten enforcement",
          summary: "Mandate reporting with penalties for anyone who fails to log an incident.",
          reflection: "Punitive reporting drives incidents underground — it treats the symptom and worsens the cause.",
          lessons: [LESSON.leadership],
          effects: { governance: 4, people: -8, performance: 0, trust: -4 },
          next: "p3",
        },
        {
          label: "Bring in an external safety partner",
          summary: "Engage a specialist firm to rebuild the safety system end-to-end.",
          reflection: "The gold-standard response — but you can only fund it if Financial Performance is healthy. A door money opens.",
          lessons: [LESSON.reporting, LESSON.csr],
          effects: { governance: 10, people: 8, performance: -8, trust: 6 },
          gate: (m) => m.performance >= 55,
          gateHint: "Locked — requires Financial Performance \u2265 55",
          next: "p3",
        },
      ],
    },

    p3: {
      eyebrow:  "The Kickback",
      question: "A controls flag puts \u00a3600k of steered contracts on your desk. Your options now depend on the credibility you've banked.",
      prompt:   "How do you pursue it?",
      options: [
        {
          label: "Escalate to the audit committee",
          summary: "Refer it to the independent audit committee and suspend pending investigation.",
          reflection: "The cleanest governance route — but the board only backs a disruptive escalation if they already trust you. A door trust opens.",
          lessons: [LESSON.board, LESSON.reporting],
          effects: { governance: 12, people: -2, performance: 0, trust: 8 },
          gate: (m) => m.trust >= 55,
          gateHint: "Locked — requires Stakeholder Trust \u2265 55",
          next: "p4",
        },
        {
          label: "Commission an external investigation",
          summary: "Hire independent forensic investigators to run it at arm's length.",
          reflection: "Rigorous and independent, if costly. Always available — integrity you can buy when you can't yet borrow trust.",
          lessons: [LESSON.reporting, LESSON.board],
          effects: { governance: 10, people: 0, performance: -6, trust: 4 },
          next: "p4",
        },
        {
          label: "Have a quiet word",
          summary: "Handle it privately with the manager to keep the integration calm.",
          reflection: "Leaves the implicated party in place and creates no record — protecting calm at the cost of control.",
          lessons: [LESSON.reporting],
          effects: { governance: -8, people: 0, performance: 2, trust: -6 },
          next: "p4",
        },
      ],
    },

    p4: {
      eyebrow:  "The Whistleblower",
      question: "A junior analyst brings you live evidence the scheme continues, and fears retaliation. She has told no one else.",
      prompt:   "How do you handle her report?",
      options: [
        {
          label: "Protect & act",
          summary: "Anonymous channel and independent audit; non-retaliation guaranteed in writing.",
          reflection: "Upholds the control environment and protects the reporter — regardless of seniority.",
          lessons: [LESSON.whistle, LESSON.reporting],
          effects: { governance: 12, people: 6, performance: 0, trust: 10 },
          next: "p5",
        },
        {
          label: "Refer upward",
          summary: "Send her to the HR Head, who sits in the implicated chain.",
          reflection: "Routes the report through the function it implicates — the classic control failure.",
          lessons: [LESSON.whistle, LESSON.reporting],
          effects: { governance: -10, people: -6, performance: 0, trust: -8 },
          next: "p5",
        },
      ],
    },

    p5: {
      eyebrow:  "The Board",
      question: "Day ninety. The board wants its final \u00a31m and the CEO proposes scrapping the EMS to find it. Whether you can hold the line depends on the governance record behind you.",
      prompt:   "What is your recommendation?",
      options: [
        {
          label: "Defend the EMS",
          summary: "Make the Triple Bottom Line / ISO 14001 case and find the \u00a31m elsewhere.",
          reflection: "You can only win this argument if your governance record gives you the standing to make it. A door governance opens.",
          lessons: [LESSON.csr, LESSON.tbl],
          effects: { governance: 8, people: 2, performance: -4, trust: 8 },
          gate: (m) => m.governance >= 60,
          gateHint: "Locked — requires Ethics & Governance \u2265 60",
          next: "RESOLVE",
        },
        {
          label: "Scale, don't scrap",
          summary: "Keep the core EMS but pause voluntary emissions disclosure for a year.",
          reflection: "Preserves the substance of environmental control while deferring a voluntary commitment.",
          lessons: [LESSON.csr],
          effects: { governance: 2, people: 0, performance: 4, trust: 0 },
          next: "RESOLVE",
        },
        {
          label: "Cut it",
          summary: "Scrap the EMS to bank the savings and close the 100 days on target.",
          reflection: "Treats sustainability as discretionary spend — a one-off bump against durable value and licence to operate.",
          lessons: [LESSON.csr, LESSON.tbl],
          effects: { governance: -12, people: -2, performance: 10, trust: -6 },
          next: "RESOLVE",
        },
      ],
    },
  },
};


/* ──────────────────────────────────────────────────────────────
   SECTION 8 — ENDINGS
   ‣ FORKING terminals: fixed narrative per path. The TIER (color)
     is computed from your final meters by the engine.
   ‣ PRESSURE endings: chosen from the final meter profile.
   ────────────────────────────────────────────────────────────── */
const FORKING_ENDINGS = {
  end_steward: {
    tier: "good",
    title: "Trusted Steward",
    body: "Meridian turns the corner. A just culture surfaced the safety risk, the whistleblower channel held, and a defended EMS positions the firm as a credible long-term operator. Calderon's board sees a COO who can pair ethics with performance — and the integration becomes the template for the group.",
  },
  end_balanced: {
    tier: "moderate",
    title: "Steady Hand",
    body: "You delivered the integration without breaking the things that matter. The compromise on voluntary disclosure leaves a small question mark over your sustainability story, but the control environment is intact and the board trusts your judgement. A solid, defensible hundred days.",
  },
  end_traded: {
    tier: "poor",
    title: "Mortgaged the Future",
    body: "You ran a clean process for ninety days and then traded it away at the finish, scrapping the EMS for a one-off saving. The number landed; the licence-to-operate risk you created did not show up on this quarter's report. It will land on a later one.",
  },
  end_recovered: {
    tier: "moderate",
    title: "Partial Recovery",
    body: "Handling the whistleblower badly cost you, and you spent the rest of the integration paying it back. Defending the EMS from a weakened position was the right instinct, but principled stands land softly when trust is already drained. You held the firm together — just.",
  },
  end_fragile: {
    tier: "poor",
    title: "Fragile Settlement",
    body: "A mishandled report and a series of survival compromises leave Meridian outwardly stable and inwardly brittle. You are still in the room, still hitting most targets — but the firm is running on borrowed goodwill, and the next shock will test how little is left.",
  },
  end_scandal: {
    tier: "catastrophic",
    title: "Scandal & Recall",
    body: "A buried fraud report, a closed reporting channel, and an abandoned EMS combine into a perfect storm: kickback allegations surface publicly, a compliance incident follows, and stakeholder trust collapses. Meridian faces regulatory action and Calderon moves to replace its COO.",
  },
};

/* Meter-profile endings for the PRESSURE graph (and as the engine's
   verdict source for tier color everywhere). Evaluated top to bottom;
   first match whose test passes is used. */
const METER_ENDINGS = [
  {
    tier: "good",
    test: (m, avg, min) => avg >= 66 && min >= 45,
    title: "Trusted Steward",
    body: "Every dial finished in healthy territory. You unlocked the hardest doors — the external safety partner, the clean audit-committee escalation, the defended EMS — because your earlier leadership earned the standing to walk through them. Meridian integrates as a high-integrity, high-performing operation.",
  },
  {
    tier: "moderate",
    test: (m, avg, min) => avg >= 54,
    title: "Mixed Signals",
    body: "A creditable hundred days with one soft flank. You kept most of the system healthy, but the dimension you under-fed quietly closed a door or two you would have wanted open at the end. The integration holds; the lesson is that leadership capital has to be banked before you need to spend it.",
  },
  {
    tier: "poor",
    test: (m, avg, min) => avg >= 40,
    title: "Running on Empty",
    body: "You hit some marks but drained the reserves that unlock the strong options. By the final act the doors that mattered — the clean escalation, the principled stand — were locked, and you were left choosing among the weaker routes. The firm survives, diminished.",
  },
  {
    tier: "catastrophic",
    test: () => true,
    title: "Systemic Failure",
    body: "The dials collapsed together. Starved of people, governance, and trust, every late door was locked and every remaining choice made things worse. Meridian ends the integration facing the very risks due diligence warned about — now realised, public, and costly.",
  },
];


/* ──────────────────────────────────────────────────────────────
   SECTION 9 — UI LABELS
   ────────────────────────────────────────────────────────────── */
const LABELS = {
  btnContinue: "CONTINUE",
  btnSubmit:   "SUBMIT",
  btnTryAgain: "START OVER",

  optionLabel: (n) => `OPTION ${n}`,

  /* structure switcher (intro) */
  structureHeading: "Choose a branching structure",
  structures: {
    forking:  { name: "Forking Path",     blurb: "Your first move sends you down a genuinely different middle act. The shape of the journey changes." },
    pressure: { name: "Pressure System",  blurb: "Everyone walks the same five decisions — but strong options stay LOCKED until your hidden meters earn them." },
  },

  /* debrief */
  debriefPrefix:    "Debrief:",
  debriefTitle:     "Outcome & Review",
  metersHeading:    "How the four dimensions finished",
  /* qualitative bands for each meter value (evaluated high → low) */
  meterBands: [
    { min: 78, label: "Strong",   color: "#2f7d36" },
    { min: 62, label: "Healthy",  color: "#59a85f" },
    { min: 45, label: "Strained", color: "#c98a2b" },
    { min: 30, label: "Fragile",  color: "#cf7032" },
    { min: 0,  label: "Critical", color: "#c44545" },
  ],
  /* debrief synthesis line — {strong}/{weak} are filled with meter names */
  meterSummaryHeading: "What the dials say",
  meterSummary: {
    good:        "A well-balanced run. {strong} is your standout, and even your weakest dimension, {weak}, held its ground — the mark of leadership that paid into every account before drawing on any.",
    moderate:    "A creditable result built on {strong}, but {weak} was left exposed. The integration holds; the lesson is that the dimension you under-feed is the one that closes doors when you can least afford it.",
    poor:        "You leaned hard on {strong} while {weak} drained away. By the final act the reserves that unlock the strongest options were gone, leaving only the weaker routes.",
    catastrophic:"The dials collapsed together. {weak} gave way first and pulled the rest down with it — every late door locked, every remaining choice made things worse.",
  },
  mapHeading:       "The path you took",
  mapHint:          "Click any decision below to rewind to it and try a different branch.",
  mapOpenBtn:       "VIEW PATH MAP",
  hideMapBtn:       "HIDE",
  lockedLabel:      "LOCKED",
  reflectionHeading:"Why it played out this way",
  lessonsHeading:   "Readings that support this decision",
  rewindLabel:      "Rewind to here",
  notTakenLabel:    "Roads not taken",

  pageLabel: (n) => `DECISION ${n}`,
};


/* ──────────────────────────────────────────────────────────────
   EXPORT
   ────────────────────────────────────────────────────────────── */
window.BSCENARIO = {
  META, INTRO, CONTEXT,
  METERS, METER_START,
  GRAPHS: { forking: FORKING, pressure: PRESSURE },
  FORKING_ENDINGS, METER_ENDINGS,
  LABELS,
};
})();
