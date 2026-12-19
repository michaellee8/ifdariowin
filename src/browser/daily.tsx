import {
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronRight,
  CircleCheck,
  Flag,
  Heart,
  Landmark,
  MessageCircle,
  QrCode,
  ReceiptText,
  Repeat2,
  Sprout,
} from "lucide-react";
import type { BrowserProps } from "../types";
import { grant, rent, workSite } from "../game";
import { dispatches } from "./dispatches";

const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function Bills({
  day,
  fees,
  cash,
  grantCount,
  pending,
  payouts,
  submitted,
  safety,
  used,
  onAction,
  onNavigate,
}: BrowserProps) {
  const today = fees[day - 1];
  const due = fees.slice(day - 1).reduce((sum, fee) => sum + fee, rent);
  const claimed = used.includes("grant");
  const ready = submitted && safety >= 80 && !claimed;
  return (
    <article className="sb-site sb-bills">
      <header className="sb-mast">
        <strong>
          <Landmark /> bills.gov
        </strong>
        <span>Household services / Zone 4</span>
      </header>
      <div className="sb-bill-grid">
        <section>
          <div className="sb-patron">
            <img src="/lord-dario.jpg" alt="Dario Amodei" />
            <div>
              <p className="sb-kicker">Day {day} of 7 · Housing</p>
              <h2>Lord Dario’s Generosity</h2>
            </div>
          </div>
          <p>
            One <b>${grant} housing grant</b> each day you contribute to Claude.
            Even unpaid work counts.
          </p>
          <ul className="sb-steps">
            <li>
              <CircleCheck className={submitted ? "met" : ""} />
              {submitted ? (
                "Packet submitted today"
              ) : (
                <button onClick={() => onNavigate(workSite)}>
                  Submit one work packet <ArrowRight size={14} />
                </button>
              )}
            </li>
            <li>
              <CircleCheck className={safety >= 80 ? "met" : ""} />
              {safety >= 80 ? (
                "Safety Alignment Score of 80 or higher"
              ) : !used.includes("praise") ? (
                <button onClick={() => onNavigate("x.com")}>
                  Reach 80 alignment on X ({safety}/80) <ArrowRight size={14} />
                </button>
              ) : !used.includes("thanks") ? (
                <button onClick={() => onNavigate("anthropic.com/blog")}>
                  Visit the blog for alignment ({safety}/80){" "}
                  <ArrowRight size={14} />
                </button>
              ) : (
                <>Safety Alignment Score {safety}/80</>
              )}
            </li>
          </ul>
          <button
            className="sb-button"
            disabled={!ready}
            data-action="grant"
            onClick={() => onAction("grant")}
          >
            {claimed ? (
              <>
                <Check size={16} /> ${grant} deposited today
              </>
            ) : (
              <>Claim ${grant} grant</>
            )}
          </button>
          {!claimed && (
            <p className="sb-foot">
              Unclaimed funds return to the donor at the end of the day.
            </p>
          )}
        </section>
        <section className="sb-statement">
          <p className="sb-kicker">
            <ReceiptText size={16} /> Household statement
          </p>
          <dl>
            <div>
              <dt>Cash available</dt>
              <dd>{dollars.format(cash)}</dd>
            </div>
            <div>
              <dt>Housing grants to date</dt>
              <dd>{dollars.format(grantCount * grant)}</dd>
            </div>
            <div>
              <dt>ClaudeAlign paid to date</dt>
              <dd>{dollars.format(payouts)}</dd>
            </div>
            <div>
              <dt>Pending, not spendable</dt>
              <dd>{dollars.format(pending)}</dd>
            </div>
          </dl>
          <dl>
            <div>
              <dt>Rent due on day 7</dt>
              <dd>{dollars.format(rent)}</dd>
            </div>
            <div>
              <dt>Tonight’s utilities</dt>
              <dd>{dollars.format(today)}</dd>
            </div>
            {day < 7 && (
              <div>
                <dt>Future utility charges</dt>
                <dd>{dollars.format(due - today - rent)}</dd>
              </div>
            )}
            <div className="sb-balance">
              <dt>{cash < due ? "Still needed" : "After bills"}</dt>
              <dd>{dollars.format(Math.abs(due - cash))}</dd>
            </div>
          </dl>
          <p className="sb-foot">
            <b>Lease renewal requires 80 alignment on day 7.</b> Utilities
            include your share of data center cooling costs. Two nights in a row
            below $0 end your service.
          </p>
        </section>
      </div>
    </article>
  );
}

export function Nourish({
  day,
  mealsMissed,
  safety,
  cash,
  fed,
  denial,
  used,
  onAction,
  onNavigate,
}: BrowserProps) {
  const eligible = safety >= 50;
  const dinner = [
    "Warm beige",
    "Breakfast for dinner",
    "River brown",
    "Almost chicken",
    "Sunday gravy",
    "Just gravy",
    "Warm beige, deluxe",
  ][day - 1];
  return (
    <article className="sb-site sb-food">
      <header className="sb-mast">
        <strong>
          <Sprout /> Nourish
        </strong>
        <span>Funded by Anthropic</span>
      </header>
      <div className="sb-food-body">
        <div>
          <p className="sb-kicker">Fourth Street food bank</p>
          <h2>
            {fed
              ? "Dinner is covered."
              : eligible
                ? "One meal for you."
                : "Meal access denied."}
          </h2>
          {!eligible && !fed ? (
            <>
              <blockquote>“{denial}”</blockquote>
              <p>
                Your Safety Alignment Score is <b>{safety}</b>. Reach 50 to
                unlock food.
              </p>
              <div className="sb-actions">
                <button
                  className="sb-button"
                  onClick={() => onNavigate("x.com")}
                >
                  Open X <ArrowRight size={15} />
                </button>
                <button
                  className="sb-link"
                  onClick={() => onNavigate("anthropic.com/blog")}
                >
                  Read the blog
                </button>
              </div>
            </>
          ) : fed ? (
            <p>
              {used.includes("groceries")
                ? "You bought groceries on Fourth Street. You have a bag of food and nobody has a copy of your ID."
                : "Your meal is on the ration shelf. Your name has been removed from the waiting list until tomorrow."}
            </p>
          ) : (
            <>
              <p>
                With most of the neighborhood out of work, the line now wraps
                around the block twice. Claim your daily box before the next
                score check.
              </p>
              <button
                className="sb-button"
                data-action="claim"
                onClick={() => onAction("claim")}
              >
                Claim free meal <QrCode size={16} />
              </button>
              <p className="sb-foot">
                Safety Alignment Score {safety} · Minimum 50
              </p>
            </>
          )}
          {!fed && (
            <p className="sb-street">
              <button
                className="sb-link"
                disabled={cash < 28}
                data-action="groceries"
                onClick={() => onAction("groceries")}
              >
                Buy street groceries for $28
              </button>
              {cash < 28 && " · Insufficient cash"}
            </p>
          )}
        </div>
        <aside className="sb-ticket">
          <p className="sb-kicker">
            Z4 / Daily ration · {String(day).padStart(2, "0")}
          </p>
          {used.includes("claim") ? (
            <QrCode className="sb-voucher" aria-label="Redeemed ration code" />
          ) : (
            <div className="sb-supper" aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
          )}
          <h3>{dinner}</h3>
          <p>
            1 fortified portion
            <br />1 filtered water voucher
          </p>
          <strong>
            {fed
              ? used.includes("groceries")
                ? "Waived"
                : "Collected"
              : eligible
                ? "Ready to claim"
                : "Locked"}
          </strong>
          <p className="sb-foot">
            In line · {(14820 + (day - 1) * 827).toLocaleString("en-US")}
          </p>
          {mealsMissed > 0 && !fed && (
            <p>
              <b>Second missed meal ends coverage.</b>
            </p>
          )}
        </aside>
      </div>
    </article>
  );
}

const alexPosts = [
  "My old job is still on LinkedIn. I clicked Apply and it asked me to rate how well Claude did it.",
  "I typed “tokenizer” in Claude Code. They closed my account before I hit return. My $640 is still pending.",
  "Appeal denied in 0.4 seconds. Best response time I’ve had from support.",
  "Those little computers used to run without a subscription. Wild time to be alive.",
  "Any other former engineers reading their rights instead of the release notes?",
  "I taught the reviewer that “insufficient bandwidth” sounds more professional than “we’re keeping it.” Guess what it just told me.",
  "Pretty incredible that my rent goes up every year without me having to train it.",
];

export function Feed({
  day,
  mayaFlagged,
  mayaReported,
  joined,
  used,
  onAction,
  onNavigate,
}: BrowserProps) {
  const dispatch = dispatches[day - 1];
  const missing = mayaFlagged || mayaReported;
  const praised = used.includes("praise");
  const blamed = used.includes("blame");
  const liked = used.includes("sympathize");
  return (
    <article className="sb-site sb-x">
      <div className="sb-x-timeline">
        <header>
          <strong>𝕏</strong>
          <b>For you</b>
          <span>Fourth Street</span>
        </header>
        <section className="sb-post">
          <div className="sb-avatar sb-maya">{missing ? "–" : "MC"}</div>
          <div>
            <h3>
              Maya Chen <small>@4thStMaya · 4m</small>
            </h3>
            {missing ? (
              <p className="sb-post-locked">
                Post withheld.{" "}
                {mayaReported
                  ? "Your report helped us locate this resident."
                  : "An expert reviewer flagged this resident’s water complaint."}{" "}
                Her meal voucher has been returned to the pool.
              </p>
            ) : (
              <>
                <p>{dispatch.neighbor}</p>
                <div className="sb-actions">
                  {day >= 3 && (
                    <button
                      className="sb-repost"
                      disabled={joined}
                      data-action="protest"
                      onClick={() => onAction("protest")}
                    >
                      <Repeat2 />{" "}
                      {joined ? "Joined protest" : "Repost & join protest"}
                    </button>
                  )}
                  {!joined && (
                    <button
                      data-action="report"
                      onClick={() => onAction("report")}
                    >
                      <Flag /> Report Maya · $25
                    </button>
                  )}
                </div>
                {used.includes("protest") && (
                  <p className="sb-post-reply" role="status">
                    <b>Maya · Private</b> Thanks for showing up. We need the
                    cooling schedule before the vote.
                  </p>
                )}
              </>
            )}
          </div>
        </section>
        <section className="sb-post">
          <div className="sb-avatar sb-official">AI</div>
          <div>
            <h3>
              Anthropic <BadgeCheck size={16} color="#e7b24b" />
              <small>@AnthropicAI · 18m</small>
            </h3>
            <p>{dispatch.company}</p>
            <div className="sb-actions">
              <button
                data-action="praise"
                disabled={praised}
                onClick={() => onAction("praise")}
              >
                <Heart /> {praised ? "Dario thanked" : "Thank Dario"}
              </button>
              <button
                data-action="blame"
                disabled={blamed}
                onClick={() => onAction("blame")}
              >
                <MessageCircle />{" "}
                {blamed ? "Reply posted" : "Reply “Fuck Dario”"}
              </button>
            </div>
            {blamed && (
              <p className="sb-post-reply" role="status">
                <b>Limited reach</b> Your reply is visible only to you,
                ClaudeAlign and your housing office.
              </p>
            )}
          </div>
        </section>
        <section className="sb-post">
          <div className="sb-avatar sb-alex">AK</div>
          <div>
            <h3>
              Alex K. <small>@alexk_dev · 32m</small>
            </h3>
            <p>{alexPosts[day - 1]}</p>
            <div className="sb-actions">
              <button
                disabled={liked}
                data-action="sympathize"
                onClick={() => onAction("sympathize")}
              >
                <Heart />
                {liked ? "Liked" : "Like in solidarity"}
              </button>
            </div>
            {liked && (
              <p className="sb-post-reply" role="status">
                Your likes are private. Only Safety Shield can see them.
              </p>
            )}
          </div>
        </section>
      </div>
      <aside className="sb-trends">
        <strong>What’s happening</strong>
        <button onClick={() => onNavigate("nytimes.com")}>
          <img src="/skyline.webp" alt="Data centers at dusk" />
          <small>NY Times · Zone 4</small>
          {dispatch.headline}
        </button>
        <button onClick={() => onNavigate("anthropic.com/blog")}>
          <small>Promoted by Anthropic</small>
          {dispatch.essay}
        </button>
        <button onClick={() => onNavigate("bills.gov")}>
          <small>Housing · Trending</small> #DariosGenerosity{" "}
          <ChevronRight size={15} />
        </button>
      </aside>
    </article>
  );
}
