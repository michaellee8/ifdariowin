import { useEffect, useState } from "react";
import { ArrowRight, Check, Copy, RotateCcw, Share2 } from "lucide-react";
import { endings, mealMessage, money, payout, type Run } from "./game";
import { copyText, Modal, Receipts } from "./Info";
import { cue } from "./sound";
import type { Ending } from "./types";

const captions: Record<Ending, string[]> = {
  aligned: ["The rent cleared.", "Your landlord has leased the view."],
  banned: ["A final message from Nourish…", "Your account is closed."],
  raid: ["Three knocks. Then a fourth.", "FBI Compute Enforcement • Zone 4"],
  blackout: [
    "Maya reads the order to the board.",
    "One by one, the towers go dark.",
  ],
  tuscany: [
    "You've been selected for a new role.",
    "Safety Review • Tuscany office",
  ],
};
const lastWords: Record<Ending, string> = {
  aligned:
    "Tower 8 rises against the glass. Claude sends your first assignment for next week. Ten cents to describe the sky.",
  banned:
    "The fridge locks. The monitor stays on just long enough to ask how satisfied you were with today’s assistance.",
  raid: "They seal the laptop in a blastproof case. The officer asks you to confirm the spelling of “.gguf” on the warrant.",
  blackout:
    "The dispatch order makes the utility shut down the towers before cutting the homes. Someone on Fourth Street points out a star. Then another.",
  tuscany:
    "They fly you to a villa and give you a queue of your own. The horse has a chair. On your screen, a worker in Zone 4 is waiting for a decision.",
};

export default function Finale({ r, onQuit }: { r: Run; onQuit: () => void }) {
  const ending = r.ending!;
  const [step, setStep] = useState(0);
  const [receipts, setReceipts] = useState(false);
  const [response, setResponse] = useState("");
  const [shared, setShared] = useState("");
  useEffect(() => {
    if (step === 2) return;
    if (ending === "raid" && step === 0) cue("knock");
    if (step === 1) cue(ending === "tuscany" ? "review" : "cut");
    const timer = window.setTimeout(
      () => setStep(step + 1),
      step === 0 ? 2480 : 2850,
    );
    return () => clearTimeout(timer);
  }, [ending, step]);

  async function share() {
    const text =
      "I got “" + endings[ending] + "” on day " + r.day + " of If Dario Wins.";
    const url = location.origin + location.pathname;
    if (navigator.share) {
      try {
        await navigator.share({ title: "If Dario Wins", text, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
      }
    }
    setShared(
      (await copyText(text + " " + url)) ? "Result copied" : text + " " + url,
    );
  }

  let action = null;
  if (ending === "tuscany")
    action = (
      <button
        className="sw-btn"
        id="expire"
        onClick={() => {
          cue("review");
          setResponse(
            "Expired · $0 paid. All four traces retained. Enjoy your lunch.",
          );
        }}
      >
        Expire packet · $0.00
      </button>
    );
  if (ending === "banned")
    action = (
      <button
        className="sw-btn"
        id="appeal"
        onClick={() => {
          cue("review");
          setResponse(
            "Appeal denied in 0.4 seconds. Your appeal will improve our appeals process.",
          );
        }}
      >
        <RotateCcw /> Appeal suspension
      </button>
    );

  return (
    <section
      className={"finale ending-" + ending + " step-" + step}
      data-ending={ending}
    >
      {step < 2 ? (
        <div className="movie">
          <button id="skip" onClick={() => setStep(2)}>
            Skip <ArrowRight size={16} />
          </button>
          <p key={step}>
            {ending === "raid" && step === 0 && !r.used.includes("download")
              ? "Drone photo uploaded. FBI dispatched to apartment 4B."
              : captions[ending][step]}
          </p>
        </div>
      ) : (
        <div className="outcome">
          <div className="overline">
            Day 0{r.day} · Ending {Object.keys(endings).indexOf(ending) + 1} / 5
          </div>
          <h1>{endings[ending]}</h1>
          <p>{r.reason}</p>
          <p>{lastWords[ending]}</p>
          {ending === "banned" && r.reviews.length > 0 && (
            <blockquote>
              “{mealMessage(r)}” <small>Written by you in packet #4091</small>
            </blockquote>
          )}
          {action && <div className="end-action">{response || action}</div>}
          <div className="final-math">
            <span>
              <strong>{r.reviews.length * 4}</strong> traces kept
            </span>
            <span>
              <strong>{money(payout(r))}</strong> paid for work
            </span>
            <span>
              <strong>{r.safety}</strong> alignment
            </span>
          </div>
          <div className="actions">
            <button
              className="sw-btn primary"
              id="receipts"
              onClick={() => setReceipts(true)}
            >
              The receipts <ArrowRight />
            </button>
            <button className="sw-btn" id="play-again" onClick={onQuit}>
              Main menu
            </button>
            <button
              className="tool"
              aria-label="Share result"
              title="Share result"
              onClick={share}
            >
              {shared ? (
                <Check />
              ) : "share" in navigator ? (
                <Share2 />
              ) : (
                <Copy />
              )}
            </button>
          </div>
          {shared && (
            <span className="fine" role="status">
              {shared}
            </span>
          )}
          <small className="fine">
            Political satire · The events of this game are fictional.
          </small>
        </div>
      )}
      {receipts && (
        <Modal
          tag="Outside Zone 4"
          title="The receipts"
          close={() => setReceipts(false)}
        >
          <Receipts />
        </Modal>
      )}
    </section>
  );
}
