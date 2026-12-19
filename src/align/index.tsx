import { useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  FileText,
  Inbox,
  LockKeyhole,
  RefreshCw,
  Send,
} from "lucide-react";
import type { AlignProps, Career, Review } from "../types";
import { careers, grant } from "../game";
import { getPacket, grade } from "./content";
import "./portal.css";

function PacketReview({ review, career }: { review: Review; career: Career }) {
  const packet = getPacket(review.index, career);
  const waiting = review.status === "pending";
  const graded = review.status === "paid" || review.status === "rejected";

  return (
    <article className="ca-receipt" data-status={review.status}>
      <div className="ca-receipt-head">
        <div>
          <div className="ca-meta">
            Day {review.day} · Packet #{4091 + review.index} · Offered $
            {review.rate.toFixed(2)}
          </div>
          <h3>{packet.title}</h3>
        </div>
        <div className="ca-stamp">
          {waiting ? (
            <Clock3 size={16} />
          ) : (
            <strong>${review.paid.toFixed(2)}</strong>
          )}
          {review.status}
        </div>
      </div>
      <div className="ca-receipt-result">
        <div>
          <strong className="ca-kept">
            <CheckCircle2 size={16} /> All 4 traces kept
          </strong>
          <p>Added to Claude training data</p>
        </div>
        <div>
          <strong>
            {waiting
              ? "Awaiting AI review"
              : graded
                ? "AI review complete"
                : "Review closed"}
          </strong>
          <p>{review.reason}</p>
        </div>
      </div>
      <details>
        <summary>
          View submitted labels{" "}
          {graded && `· ${grade(review.index, career, review.answers)}/4 match`}{" "}
          <ChevronDown size={14} />
        </summary>
        {packet.docs.map((doc, i) => (
          <div className="ca-record" key={doc.title}>
            <span>
              {i + 1}. {doc.title}
            </span>
            <div>
              {doc.options[review.answers[i]]}
              {graded && review.answers[i] !== doc.preferred && (
                <div className="ca-failed">
                  Claude preferred {doc.options[doc.preferred]}
                </div>
              )}
            </div>
          </div>
        ))}
      </details>
    </article>
  );
}

function Assignment({
  career,
  reviews,
  rate,
  answers,
  onAnswer,
  onSubmit,
}: AlignProps) {
  const index = reviews.length;
  const packet = getPacket(index, career);
  const incomplete = answers.map((_, i) => i).filter((i) => answers[i] === -1);
  const [current, setCurrent] = useState(incomplete[0] ?? 3);
  const active = packet.docs[current];
  const excerpt = active.echo
    ? active.excerpt + "\n\n" + active.echo(reviews)
    : active.excerpt;
  const submit = useRef<HTMLButtonElement>(null);
  const page = useRef<HTMLDivElement>(null);

  function mark(choice: number) {
    onAnswer(current, choice);
    const next = incomplete.find((i) => i !== current);
    if (next !== undefined) {
      setCurrent(next);
      requestAnimationFrame(() => {
        const work = page.current;
        if (!work) return;
        work.focus({ preventScroll: true });
        work.scrollIntoView({
          block: work.clientWidth < 660 ? "start" : "nearest",
        });
      });
    } else {
      requestAnimationFrame(() => submit.current?.focus());
    }
  }

  return (
    <>
      <div className="ca-heading">
        <div>
          <div className="ca-meta">
            Packet #{4091 + index} · {careers[career]}
          </div>
          <h2>{packet.title}</h2>
        </div>
        <div className="ca-payment">
          <span>Up to</span>
          <strong>${rate.toFixed(2)}</strong>
          <small>on approval</small>
        </div>
      </div>
      <div
        className="ca-work"
        ref={page}
        tabIndex={-1}
        role="group"
        aria-labelledby="ca-question"
        aria-describedby="ca-evidence"
      >
        <div className="ca-source">
          <div className="ca-tabs" aria-label="Packet documents">
            {packet.docs.map((doc, i) => (
              <button
                type="button"
                data-doc={i}
                key={doc.title}
                aria-current={current === i ? "page" : undefined}
                aria-label={`Document ${i + 1}. ${doc.title}${answers[i] >= 0 ? ", reviewed" : ""}`}
                onClick={() => setCurrent(i)}
              >
                {answers[i] >= 0 ? (
                  <Check size={15} strokeWidth={3} />
                ) : (
                  <FileText size={14} />
                )}
                Doc {i + 1}
              </button>
            ))}
          </div>
          <div
            id="ca-evidence"
            className="ca-paper"
            aria-live="polite"
            aria-atomic="true"
          >
            <div className="ca-meta">{active.source}</div>
            <h3>{active.title}</h3>
            <div className="ca-excerpt" key={current}>
              {excerpt}
            </div>
            <p className="ca-rubric">
              <strong>Rubric</strong> {packet.rubric}
            </p>
          </div>
        </div>
        <div className="ca-verdict">
          <div className="ca-meta">
            Your verdict · {4 - incomplete.length}/4 reviewed
          </div>
          <h3 id="ca-question">{active.question}</h3>
          <div
            className="ca-options"
            key={current}
            role="group"
            aria-labelledby="ca-question"
          >
            {active.options.map((option, i) => {
              const selected = i === answers[current];
              return (
                <button
                  type="button"
                  key={i}
                  aria-pressed={selected}
                  data-choice={i}
                  onClick={() => mark(i)}
                >
                  <span aria-hidden="true">
                    {selected ? <Check size={14} /> : "ABC"[i]}
                  </span>
                  {option}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            ref={submit}
            id="submit-packet"
            className="ca-action ca-primary"
            disabled={!!incomplete.length}
            onClick={onSubmit}
          >
            {incomplete.length ? <LockKeyhole size={15} /> : <Send size={15} />}
            Submit full packet
          </button>
        </div>
      </div>
    </>
  );
}

export default function ClaudeAlign(props: AlignProps) {
  const {
    available,
    reviews,
    safety,
    replacement,
    day,
    onReview,
    onBills,
    claimed,
  } = props;
  const locked = safety < 50;
  const canWork = available > 0 && !locked;
  const pending = reviews.filter((r) => r.status === "pending");
  const { showQueue, checking } = props;
  const submitted = reviews.some((r) => r.day === day);
  const top = useRef<HTMLDivElement>(null);

  function openQueue(next: boolean) {
    props.onQueue(next);
    top.current?.scrollIntoView({ block: "start" });
  }

  function submit() {
    props.onSubmit();
    openQueue(true);
  }

  return (
    <div className="ca-app" ref={top}>
      <div className="ca-header">
        <div className="ca-logo">
          <span aria-hidden="true" />
          ClaudeAlign
        </div>
        <div className="ca-tagline">
          Help making Claude aligned to Dario’s interests.
        </div>
        <div className="ca-meter">
          <span>
            Skill replacement <strong>{replacement}%</strong>
          </span>
          <progress
            max="100"
            value={replacement}
            aria-label="Skill replacement"
          />
        </div>
        <div className="ca-nav">
          <button
            type="button"
            aria-label="Assignments"
            aria-pressed={!showQueue}
            onClick={() => openQueue(false)}
          >
            <span className="ca-large">Assignments</span>
            <span className="ca-small">Work</span>
          </button>
          <button
            type="button"
            aria-label="AI review"
            aria-pressed={showQueue}
            onClick={() => openQueue(true)}
          >
            <span className="ca-large">AI review</span>
            <span className="ca-small">Review</span>{" "}
            {pending.length > 0 && (
              <span className="ca-count">{pending.length}</span>
            )}
          </button>
        </div>
      </div>
      <div className="ca-body" data-queue={showQueue}>
        {!canWork && (!showQueue || locked) && (
          <div className="ca-empty">
            {locked ? <LockKeyhole size={24} /> : <Inbox size={24} />}
            <div>
              <h3>
                {locked
                  ? "No tasks at your alignment level"
                  : "You’ve cleared today’s assignments"}
              </h3>
              <p>
                {locked
                  ? `Your Safety Alignment Score is ${safety}. You need 50 to receive new work.`
                  : day === 7
                    ? "Claude will take it from here."
                    : "Check back tomorrow for the next batch."}
              </p>
            </div>
          </div>
        )}
        {!showQueue && canWork && <Assignment {...props} onSubmit={submit} />}
        {showQueue && (
          <>
            <div className="ca-heading">
              <div>
                <div className="ca-meta">
                  ${pending.reduce((sum, r) => sum + r.rate, 0).toFixed(2)}{" "}
                  pending
                  {!canWork && !locked && " · No more tasks today"}
                </div>
                <h2>Cold AI review</h2>
              </div>
              <div className="ca-controls">
                {pending.length > 0 && (
                  <button
                    type="button"
                    className="ca-action ca-primary"
                    id="review-queue"
                    aria-busy={checking}
                    disabled={checking}
                    onClick={onReview}
                  >
                    <RefreshCw size={15} />
                    {checking ? "Checking…" : "Check queue"}
                  </button>
                )}
                {canWork && (
                  <button
                    type="button"
                    className={
                      pending.length ? "ca-action" : "ca-action ca-primary"
                    }
                    id="next-packet"
                    onClick={() => openQueue(false)}
                  >
                    {props.answers.some((answer) => answer >= 0)
                      ? "Resume packet"
                      : "Next packet"}
                    <ArrowRight size={15} />
                  </button>
                )}
              </div>
            </div>
            <div className="ca-ledger" aria-live="polite">
              {checking && (
                <p className="ca-checking">
                  Allocating reviewer bandwidth… Data transfer complete.
                </p>
              )}
              {reviews.length === 0 && (
                <p>Submit all four documents together for a single review.</p>
              )}
              {reviews
                .slice()
                .reverse()
                .map((r) => (
                  <PacketReview
                    key={r.index}
                    review={r}
                    career={props.career}
                  />
                ))}
            </div>
          </>
        )}
        <div className="ca-footer">
          <div className="ca-grant">
            {claimed ? (
              <strong className="ca-kept">
                <Check size={15} />${grant} housing grant claimed today
              </strong>
            ) : (
              <>
                <p>
                  <strong>Lord Dario’s ${grant} housing grant</strong> ·{" "}
                  {!submitted
                    ? "Submit one packet a day. Claim in Bills at 80+ alignment."
                    : safety < 80
                      ? "Reach 80 alignment to qualify."
                      : "Ready to claim today."}
                </p>
                {submitted && onBills && (
                  <button type="button" data-open-bills onClick={onBills}>
                    Open Bills <ArrowRight size={14} />
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
