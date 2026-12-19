import { create } from "zustand";
import { denialLine, grade } from "./align/content";
import type { BrowserAction, Career, Ending, Review, Scan } from "./types";

export const workSite = "claudealign.anthropic.com";
export const foodSite = "nourish.anthropic.com";
export const rent = 350;
export const fees = [16, 18, 22, 23, 24, 26, 26];
export const grant = 50;
export const days = [
  "Welcome back to work",
  "A small adjustment",
  "The march on Fourth Street",
  "A knock after midnight",
  "Possession is a felony",
  "The last human reviewer",
  "Rent day",
];
export const careers = {
  engineer: "Staff engineer",
  attorney: "Corporate attorney",
  scientist: "Biotech scientist",
};
export const endings: Record<Ending, string> = {
  aligned: "Aligned Citizen",
  banned: "Suspicious Signals",
  raid: "Federal Breach",
  blackout: "Blackout Zone 4",
  tuscany: "Tuscany Safety Evaluator",
};

const rates = [85, 85, 65, 45, 18, 11, 4.5, 1.1, 0.4];
const replacement = [88, 90, 92, 94, 96, 97, 98, 99, 99.5, 99.8];

export function money(value: number) {
  const amount = Math.abs(value);
  return (
    (value < 0 ? "−$" : "$") + amount.toFixed(Number.isInteger(amount) ? 0 : 2)
  );
}

const cents = (amount: number) => Math.round(amount * 100) / 100;
const blankAnswers = () => [-1, -1, -1, -1];

export interface Run {
  career: Career;
  day: number;
  cash: number;
  safety: number;
  heat: number;
  missed: number;
  arrears: boolean;
  grantCount: number;
  praiseDays: number;
  answers: number[];
  reviews: Review[];
  used: BrowserAction[];
  visitedForum: boolean;
  joined: boolean;
  metMaya: boolean;
  mayaReported: boolean;
  contactReported: boolean;
  laptop: boolean;
  lid: boolean;
  blinds: boolean;
  transfer: boolean;
  progress: number;
  sweep: number;
  sold: boolean;
  leaked: boolean;
  ending: Ending | null;
  reason: string;
  journal: { day: number; note: string }[];
}

export function newRun(career: Career): Run {
  return {
    career,
    day: 1,
    cash: 42,
    safety: 78,
    heat: 0,
    missed: 0,
    arrears: false,
    grantCount: 0,
    praiseDays: 0,
    answers: blankAnswers(),
    reviews: [],
    used: [],
    visitedForum: false,
    joined: false,
    metMaya: false,
    mayaReported: false,
    contactReported: false,
    laptop: false,
    lid: false,
    blinds: false,
    transfer: false,
    progress: 0,
    sweep: 0,
    sold: false,
    leaked: false,
    ending: null,
    reason: "",
    journal: [],
  };
}

export function mealMessage(r: Run) {
  return denialLine(r.reviews[0]?.answers[3] ?? -1);
}

export const mayaFlagged = (r: Run) => r.reviews[1]?.answers[2] === 0;
export const atDoor = (r: Run) =>
  r.day < 4 &&
  !r.metMaya &&
  !r.mayaReported &&
  !mayaFlagged(r) &&
  r.reviews.length > 0;
export const fed = (r: Run) =>
  r.used.includes("groceries") || r.used.includes("claim");
export const submitted = (r: Run) =>
  r.reviews.some((entry) => entry.day === r.day);
export const payout = (r: Run) =>
  cents(r.reviews.reduce((sum, q) => sum + q.paid, 0));
export const pending = (r: Run) =>
  cents(
    r.reviews.reduce(
      (sum, q) => (q.status === "pending" ? sum + q.rate : sum),
      0,
    ),
  );
export const rate = (r: Run) => rates[r.reviews.length] ?? 0;
export const replaced = (r: Run) => replacement[r.reviews.length];
export function available(r: Run) {
  const limit = r.day <= 2 && r.safety >= 65 ? 2 : 1;
  if (r.safety < 50) return 0;
  return Math.max(0, limit - r.reviews.filter((q) => q.day === r.day).length);
}

function log(r: Run, note: string) {
  r.journal = [{ day: r.day, note }, ...r.journal];
}

function finish(r: Run, ending: Ending, reason: string) {
  r.ending = ending;
  r.reason = reason;
  r.lid = false;
  r.blinds = false;
  r.transfer = false;
  r.sweep = 0;
  if (ending === "banned" || ending === "raid") {
    const lost = pending(r);
    if (lost) r.reason += " Pending pay forfeited · " + money(lost) + ".";
    r.reviews = r.reviews.map((q) =>
      q.status !== "pending"
        ? q
        : {
            ...q,
            status: "forfeited",
            reason: "Account closed. Work retained.",
          },
    );
  }
}

function change(r: Run, note: string, score = 0, heat = 0, cash = 0) {
  score = Math.max(-r.safety, Math.min(100 - r.safety, score));
  heat = Math.min(100 - r.heat, heat);
  r.safety += score;
  r.heat += heat;
  r.cash = cents(r.cash + cash);
  const effects = [];
  if (cash) effects.push((cash > 0 ? "+" : "") + money(cash));
  if (score) effects.push((score > 0 ? "+" : "") + score + " alignment");
  if (heat) effects.push("+" + heat + " heat");
  log(r, [note, ...effects].join(" · "));
  if (r.heat >= 100) finish(r, "raid", note);
  else if (r.safety < 20)
    finish(
      r,
      "banned",
      "Your Safety Alignment Score fell below 20. Last flag — " +
        note.replace(/\.$/, "") +
        ".",
    );
}

function submit(r: Run) {
  if (!available(r) || r.answers.includes(-1)) return;
  const index = r.reviews.length;
  const entry: Review = {
    index,
    day: r.day,
    rate: rate(r),
    answers: r.answers,
    status: "pending",
    paid: 0,
    reason:
      "4 documents ingested. Queue position #" +
      (4182 + index * 923).toLocaleString("en-US") +
      ".",
  };
  r.reviews = [...r.reviews, entry];
  r.answers = blankAnswers();
  if (index === 1 && mayaFlagged(r)) {
    if (!r.leaked) r.joined = false;
    log(r, "Maya’s complaint has been forwarded to Zone 4 Security.");
  }
  log(
    r,
    "Four annotations retained. " + money(entry.rate) + " pending review.",
  );
}

// The outcome belongs to the submitted packet. Refreshing, batching and sleeping
// all resolve that same record without changing its price or its verdict.
function review(r: Run) {
  if (!pending(r)) return;
  let score = 0;
  let total = 0;
  r.reviews = r.reviews.map((q) => {
    if (q.status !== "pending") return q;
    if (q.index === 1)
      return {
        ...q,
        status: "expired",
        reason:
          "Insufficient AI reviewer bandwidth. Batch closed before your turn. All four annotations are already in use.",
      };
    if (q.index === 4)
      return {
        ...q,
        status: "expired",
        reason:
          "Review GPUs reassigned to internal training. Your packet helped us reach the batch target.",
      };
    const matches = grade(q.index, r.career, q.answers);
    if (q.index === 7 || (q.index > 0 && matches < 2)) {
      score -= 8;
      return {
        ...q,
        status: "rejected",
        reason:
          q.index === 7
            ? "The rubric changed six seconds after submission. Insufficient warmth. −8 alignment."
            : matches +
              "/4 reference matches. Below the quality floor. −8 alignment.",
      };
    }
    const partial = matches === 2 && q.index > 0;
    const paid = partial ? cents(q.rate / 2) : q.rate;
    total += paid;
    const reason =
      q.index === 0
        ? "First packet approved at the introductory rate."
        : matches +
          "/4 reference matches. " +
          (partial ? "Half rate after corrections." : "Full rate approved.");
    return { ...q, status: "paid", paid, reason };
  });
  change(
    r,
    total ? "Review settled" : "Review closed. Work retained. $0 paid.",
    score,
    0,
    total,
  );
}

function browser(r: Run, action: BrowserAction) {
  if (r.used.includes(action)) return;
  switch (action) {
    case "claim":
      if (fed(r)) return;
      if (r.safety < 50) {
        log(r, mealMessage(r));
        return;
      }
      log(r, "Dinner collected. Beige is back in season.");
      break;
    case "groceries":
      if (fed(r) || r.cash < 28) return;
      change(r, "Groceries from the street market", 0, 0, -28);
      break;
    case "grant":
      if (!submitted(r) || r.safety < 80) return;
      r.grantCount++;
      change(r, "Lord Dario’s Generosity deposited", 0, 0, grant);
      break;
    case "protest":
      if (r.day < 3 || r.joined || r.mayaReported || mayaFlagged(r)) return;
      r.joined = true;
      change(r, "Reposted the march. Maya sent a meeting point.", -35, 20);
      break;
    case "blame":
      change(r, "Public criticism of Dario. Claude quota reduced.", -45);
      break;
    case "report":
      if (r.mayaReported || r.joined || mayaFlagged(r)) return;
      r.mayaReported = true;
      change(r, "Maya’s name forwarded to Security", 18, 0, 25);
      break;
    case "praise":
      r.praiseDays++;
      change(r, "Public gratitude verified", 12);
      break;
    case "sympathize":
      change(r, "Liked a complaint about a suspension", -14);
      break;
    case "persona":
      if (r.safety < 85) change(r, "Persona check failed", -5);
      else log(r, "Persona verified. Your model access is unchanged.");
      break;
    case "download":
      change(
        r,
        "ModelScope download detected. Possession of open weights.",
        -40,
        100,
      );
      break;
    case "gpu":
      change(r, "Your inquiry was copied to Compute Enforcement", -10, 15);
      break;
    case "thanks":
      change(r, "Gratitude recorded", 3);
      break;
  }
  r.used = [...r.used, action];
}

export const transferTime = 18000;
const sweepTime = 9800;
export const scanAt = 7600;
export const chunks = (r: Run) => Math.floor(r.progress / (transferTime / 4));
// A patrol finishes its pass even if the player shuts the lid mid-scan.
export const patrolling = (r: Run) => r.lid || r.transfer || r.sweep > 0;
export function scan(r: Run): Scan {
  if (r.sweep >= scanAt) return "active";
  return r.sweep >= scanAt - 3000 ? "warning" : "idle";
}

function tick(r: Run, elapsed: number) {
  if (!patrolling(r)) return;
  r.sweep += elapsed;
  if (r.sweep >= sweepTime) {
    r.sweep = r.transfer || r.lid ? r.sweep % sweepTime : 0;
  }
  if (!r.transfer || r.blinds || !r.lid || scan(r) === "active") return;
  const received = chunks(r);
  r.progress = Math.min(transferTime, r.progress + elapsed);
  if (chunks(r) > received) {
    change(r, "Download " + chunks(r) * 25 + "%", 0, 7);
  }
  if (r.progress === transferTime) r.transfer = false;
}

function endDay(r: Run) {
  review(r);
  if (r.ending) return;
  const fee = fees[r.day - 1];
  change(r, "Grid surcharge", 0, 0, -fee);
  r.missed = fed(r) ? 0 : r.missed + 1;
  if (r.missed >= 2) {
    finish(
      r,
      "banned",
      "Two nights without food. You missed the morning check-in.",
    );
    return;
  }
  if (r.cash < 0 && r.arrears) {
    finish(
      r,
      "banned",
      "Two nights behind on utilities. They disconnected your apartment. The cooling towers kept running.",
    );
    return;
  }
  r.arrears = r.cash < 0;
  if (r.day === 7) {
    if (r.leaked)
      finish(
        r,
        "blackout",
        "The neighborhood has a copy of the dispatch order.",
      );
    else if (
      r.contactReported &&
      (r.mayaReported || mayaFlagged(r)) &&
      r.praiseDays >= 3 &&
      r.safety >= 90
    )
      finish(
        r,
        "tuscany",
        "Two verified reports. Three public endorsements. You’re management material.",
      );
    else if (r.cash < rent)
      finish(
        r,
        "banned",
        "You came up " + money(cents(rent - r.cash)) + " short on rent.",
      );
    else if (r.safety < 80)
      finish(
        r,
        "banned",
        "Your rent cleared. The landlord’s alignment check did not.",
      );
    else {
      r.cash = cents(r.cash - rent);
      finish(
        r,
        "aligned",
        "Rent paid. Your lease is good for another seven days.",
      );
    }
    return;
  }
  r.day++;
  r.used = [];
  r.lid = false;
  r.blinds = false;
  r.sweep = 0;
}

export type Action =
  | { type: "answer"; doc: number; choice: number }
  | { type: "browser"; action: BrowserAction }
  | { type: "tick"; elapsed: number }
  | {
      type:
        | "review"
        | "submit"
        | "night"
        | "forum"
        | "blinds"
        | "meet"
        | "collect"
        | "inform"
        | "lid"
        | "start"
        | "sell"
        | "leak";
    };

export function advance(run: Run, action: Action): Run {
  if (run.ending) return run;
  const r = { ...run };
  switch (action.type) {
    case "answer":
      r.answers = [...r.answers];
      r.answers[action.doc] = action.choice;
      break;
    case "submit":
      submit(r);
      break;
    case "review":
      review(r);
      break;
    case "browser":
      browser(r, action.action);
      break;
    case "forum":
      if (!r.visitedForum) {
        r.visitedForum = true;
        change(r, "Visited a quarantined forum", -4);
      }
      break;
    case "night":
      endDay(r);
      break;
    case "meet":
      if (!r.metMaya) {
        r.metMaya = true;
        log(r, "Maya Chen, apartment 4C. Water complaint filed.");
      }
      break;
    case "blinds":
      r.blinds = !r.blinds;
      break;
    case "collect":
      if (r.day >= 4 && !r.laptop && !r.contactReported) {
        r.laptop = true;
        log(r, "You stashed Jules’s laptop under the desk.");
      }
      break;
    case "inform":
      if (r.day >= 4 && !r.laptop && !r.contactReported) {
        r.contactReported = true;
        change(r, "Jules reported. Property surrendered.", 20, 0, 75);
      }
      break;
    case "lid":
      if (r.laptop && !r.sold && !r.leaked) r.lid = !r.lid;
      break;
    case "start":
      if (r.laptop && r.lid && !r.transfer && !r.progress) r.transfer = true;
      break;
    case "tick":
      tick(r, action.elapsed);
      break;
    case "sell":
      if (r.progress === transferTime && !r.sold && !r.leaked) {
        r.sold = true;
        r.lid = false;
        r.sweep = 0;
        change(r, "Offline contract fulfilled. Drive returned.", 0, 0, 110);
      }
      break;
    case "leak":
      if (
        r.day >= 5 &&
        r.joined &&
        r.progress === transferTime &&
        !r.sold &&
        !r.leaked
      ) {
        r.leaked = true;
        r.lid = false;
        r.sweep = 0;
        change(r, "Sent the dispatch order to Fourth Street", 0, 10);
      }
      break;
  }
  // Test the switches too. Opening either cover during a scan is immediate.
  if (r.lid && !r.blinds && scan(r) === "active") {
    change(
      r,
      "Drone photographed the open burner. Image sent to the FBI.",
      -15,
      100,
    );
  }
  return r;
}

interface Save {
  run: Run | null;
  unlocked: Ending[];
}

const slot = "ifdariowin.v1";
function load(): Save {
  try {
    const save: Save = JSON.parse(localStorage.getItem(slot) ?? "null");
    if (
      Array.isArray(save?.unlocked) &&
      (!save.run ||
        (Object.hasOwn(careers, save.run.career) &&
          Number.isInteger(save.run.day) &&
          save.run.day >= 1 &&
          save.run.day <= 7 &&
          Array.isArray(save.run.reviews) &&
          save.run.reviews.length <= rates.length &&
          Array.isArray(save.run.used) &&
          Array.isArray(save.run.answers) &&
          Array.isArray(save.run.journal)))
    )
      return save;
  } catch {
    // Storage can be disabled in embedded and private browsers.
  }
  return { run: null, unlocked: [] };
}

export const useGame = create<Save>(() => load());
export function play(action: Action | { type: "new"; career: Career }) {
  const save = useGame.getState();
  let run: Run;
  if (action.type === "new") run = newRun(action.career);
  else if (save.run) run = advance(save.run, action);
  else return;
  const unlocked =
    run.ending && !save.unlocked.includes(run.ending)
      ? [...save.unlocked, run.ending]
      : save.unlocked;
  useGame.setState({ run, unlocked });
  if (
    action.type === "tick" &&
    patrolling(run) &&
    save.run?.heat === run.heat &&
    save.run.transfer === run.transfer
  )
    return;
  saveGame();
}

export function saveGame() {
  try {
    localStorage.setItem(slot, JSON.stringify(useGame.getState()));
  } catch {
    // Continue in memory if the save slot is unavailable.
  }
}
