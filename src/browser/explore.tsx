import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Box,
  BriefcaseBusiness,
  ChevronRight,
  CircleCheck,
  Download,
  FileLock2,
  FileText,
  GitFork,
  ScanFace,
  ShieldAlert,
  ShoppingCart,
  Star,
} from "lucide-react";
import type { BrowserProps } from "../types";
import { careers, foodSite, workSite } from "../game";
import { dispatches } from "./dispatches";

export function HuggingFace({
  onNavigate,
  safety,
  used,
  onAction,
}: BrowserProps) {
  const scanned = used.includes("persona");
  return (
    <article className="sb-site sb-hf">
      <header className="sb-mast">
        <strong>
          <span aria-hidden="true">🤗</span> Hugging Face
        </strong>
        <span>Community models</span>
      </header>
      {scanned && safety >= 85 ? (
        <section className="sb-models">
          <p className="sb-kicker">
            <CircleCheck size={16} /> Persona verified
          </p>
          <h2>Open models</h2>
          <div className="sb-row">
            <b>deepseek-ai / DeepSeek-R9-70B</b>
            <span>HTTP 451 · Restricted</span>
          </div>
          <div className="sb-row">
            <b>meta-llama / Llama-5</b>
            <span>HTTP 451 · Restricted</span>
          </div>
          <details>
            <summary>anthropic-certified / Safe-Haiku-12M-Toy</summary>
            <p>
              Open model of the week. Contains no math or code. Configured to
              write one seasonal greeting and then ask for an adult.
            </p>
          </details>
        </section>
      ) : (
        <section className="sb-persona">
          <ScanFace size={42} strokeWidth={1.5} />
          <p className="sb-kicker">Persona · Simulated identity check</p>
          <h2>Verify your face to see a model card.</h2>
          <p>
            SafeOS can supply your ID, a desk camera scan and your live Safety
            Alignment Score.
          </p>
          <p className="sb-score">
            Required 85 <b>Your score {safety}</b>
          </p>
          {scanned ? (
            <p role="status">
              Verification failed. Your interest in open weights has been
              recorded. Improve your score on{" "}
              <button className="sb-link" onClick={() => onNavigate("x.com")}>
                X
              </button>{" "}
              to unlock access.
            </p>
          ) : (
            <button
              className="sb-button"
              data-action="persona"
              onClick={() => onAction("persona")}
            >
              Run Persona check
            </button>
          )}
        </section>
      )}
      <button className="sb-link" onClick={() => onNavigate("modelscope.cn")}>
        Browse ModelScope instead <ArrowRight size={16} />
      </button>
    </article>
  );
}

export function ModelScope({ onAction }: BrowserProps) {
  return (
    <article className="sb-site sb-ms">
      <header className="sb-mast">
        <strong>
          <Box /> ModelScope
        </strong>
        <span>魔搭社区 · Global mirror</span>
      </header>
      <section className="sb-models">
        <p className="sb-kicker">
          <CircleCheck size={15} /> Public access · No Persona required
        </p>
        <h2>Open weights</h2>
        <p>Two files available from mainland China.</p>
        {[
          ["DeepSeek-R9-70B-GGUF", "deepseek-ai", "41.2 GB"],
          ["Qwen-4-72B-Instruct-GGUF", "Qwen", "43.8 GB"],
        ].map(([model, owner, size]) => (
          <div className="sb-row" key={model}>
            <div>
              <b>{model}</b>
              <small>
                {owner} · {size} · GGUF
              </small>
            </div>
            <button
              className="sb-button"
              data-action="download"
              data-model={owner}
              onClick={() => onAction("download")}
            >
              <Download size={15} /> Download weights
            </button>
          </div>
        ))}
        <p className="sb-foot">
          The Great Firewall lets the file out. Your Safety Shield decides what
          follows it in.
        </p>
      </section>
    </article>
  );
}

const repos = [
  [
    "ggml-org/llama.cpp",
    "451 · Local inference. Your computer may still be used to display remote results.",
  ],
  [
    "karpathy/nanoGPT",
    "451 · Pretraining. An exception for tiny models would make things easy for tiny labs.",
  ],
  [
    "vllm-project/vllm",
    "451 · Compute multiplier. Some of this code made the hardware you already own useful.",
  ],
];
export function Github({ onNavigate }: BrowserProps) {
  return (
    <article className="sb-site sb-git">
      <header className="sb-mast">
        <strong>
          <GitFork /> GitHub
        </strong>
        <span>Explore / Trending</span>
      </header>
      <section>
        <h2>Trending repositories</h2>
        <p>Public activity in your jurisdiction</p>
        {repos.map(([name, reason]) => (
          <details key={name}>
            <summary>
              <FileLock2 size={15} /> {name} <small>Seized</small>
            </summary>
            <p>{reason}</p>
          </details>
        ))}
        <details open>
          <summary>
            <BookOpen size={15} /> dario-fans/awesome-claude-gratitude-prompts{" "}
            <small>
              <Star size={13} /> 48.2k
            </small>
          </summary>
          <p>Useful replies for anyone within five points of dinner.</p>
          <button
            className="sb-link"
            onClick={() => onNavigate("anthropic.com/blog")}
          >
            Run on Anthropic Blog <ArrowRight size={14} />
          </button>
        </details>
      </section>
    </article>
  );
}

export function Paper({ onNavigate }: BrowserProps) {
  const [asked, setAsked] = useState(false);
  const [poem, setPoem] = useState(false);
  return (
    <article className="sb-site sb-academic">
      <header className="sb-mast">
        <strong>αlphaXiv</strong>
        <span>cs.CL / 2904.11820</span>
      </header>
      <div className="sb-paper">
        <section>
          <p className="sb-kicker">Accepted · 2029</p>
          <h2>
            Training a language model on one <mark>redacted</mark>
          </h2>
          <h3>Abstract</h3>
          <p>
            By replacing <mark>redacted</mark> with <mark>redacted</mark>, we
            reduce the cost of training by a factor of twelve. We thank our
            university for lending us the <mark>redacted</mark>.
          </p>
          <details>
            <summary>View formula</summary>
            <p>
              Eq. 1 　<mark>redacted</mark> = <mark>redacted</mark> +{" "}
              <mark>redacted</mark>
            </p>
            <p className="sb-foot">
              Redacted by Safety Shield to prevent discoveries from spreading.
            </p>
          </details>
          <button className="sb-link" onClick={() => onNavigate("github.com")}>
            View code on GitHub <ArrowRight size={14} />
          </button>
        </section>
        <aside>
          <b>Claude Legacy 3.5</b>
          {asked ? (
            <>
              <p>
                I can’t explain the formula at any model size. Would you like a
                poem about patience?
              </p>
              {poem ? (
                <p>Alas, a rhyme involves predicting the next token.</p>
              ) : (
                <button className="sb-link" onClick={() => setPoem(true)}>
                  Yes, please.
                </button>
              )}
            </>
          ) : (
            <button className="sb-button" onClick={() => setAsked(true)}>
              Explain this paper
            </button>
          )}
        </aside>
      </div>
    </article>
  );
}

export function Reddit({ onNavigate, laptop }: BrowserProps) {
  return (
    <article className="sb-site sb-reddit">
      <header className="sb-mast">
        <strong>reddit</strong>
        <span>r/LocalLLaMA</span>
      </header>
      <section>
        <ShieldAlert size={46} strokeWidth={1.5} />
        <h2>r/LocalLLaMA is quarantined</h2>
        <p>
          Your visit has been logged under Federal Compute Security Order 99-A.
          Further discussion of local models is limited to statements of regret.
        </p>
        <details>
          <summary>Read last moderator message</summary>
          <p>
            Reddit is asking us to stop talking about running stuff at home.{" "}
            {laptop
              ? "If you’re reading this, close the blinds and look under your desk."
              : "Look after each other. Keep your old laptops."}
          </p>
        </details>
        <button className="sb-button" onClick={() => onNavigate(workSite)}>
          Take me somewhere safe
        </button>
      </section>
    </article>
  );
}

export function Jobs({ career, day, onNavigate }: BrowserProps) {
  const [applied, setApplied] = useState(false);
  return (
    <article className="sb-site sb-jobs">
      <header className="sb-mast">
        <strong>
          Linked<i>in</i>
        </strong>
        <span>Jobs / Zone 4</span>
      </header>
      <div>
        <section>
          <p className="sb-kicker">Saved search · 500 miles</p>
          <h2>0 openings for {careers[career]}</h2>
          <p>We found two related jobs with a 99% match.</p>
          <div className="sb-row">
            <div>
              <b>Expert contractor</b>
              <small>ClaudeAlign · Remote · Pay on approval</small>
            </div>
            <button className="sb-button" onClick={() => onNavigate(workSite)}>
              Start work
            </button>
          </div>
          <div className="sb-row">
            <div>
              <b>Cooling tower janitor</b>
              <small>
                Anthropic · On site ·{" "}
                {(84210 + day * 438).toLocaleString("en-US")} applicants
              </small>
            </div>
            <button
              className="sb-button"
              disabled={applied}
              onClick={() => setApplied(true)}
            >
              {applied ? "Applied" : "Easy Apply"}
            </button>
          </div>
          {applied && (
            <p role="status">Unfortunately we’ve decided to go with a drain.</p>
          )}
        </section>
        <aside>
          <p className="sb-kicker">
            <BriefcaseBusiness size={15} /> Your network
          </p>
          <b>Bradford Vance · 1st</b>
          <br />
          <small>Former VP, People</small>
          <p>
            I’m humbled to announce that my role has been automated. I promised
            to leave my team in good hands. Today I got to pick the hands from a
            dropdown.
          </p>
          <strong>#OpenToWork</strong>
        </aside>
      </div>
    </article>
  );
}

const stories = [
  [
    "Anthropic crosses $8.4T after moving all support staff to “Other”",
    "anthropic.com",
    "942 points · comments disabled",
    "Comments reopened briefly, but everyone was at work answering the comments.",
  ],
  [
    "Ask HN: Who owns my submission if nobody reviews it?",
    "",
    "[flagged] [dead]",
    "The question was marked a duplicate of all previous questions.",
  ],
  [
    "Show HN: I trained a tiny model in a spreadsheet",
    "",
    "[locked]",
    "A court has ordered the author to close the spreadsheet without saving.",
  ],
  [
    "My rent is due before my first human review",
    "",
    "28 points · 1 comment",
    "landlord42 — Would you consider an annual subscription?",
  ],
  [
    "How I got my water pressure back",
    "",
    "142 points · 1 comment",
    "taps4all — Posted at 4:12 a.m. Follow-up at 4:13 a.m. Never mind.",
  ],
  [
    "Local inference on consumer hardware",
    "reddit.com",
    "[quarantined]",
    "The only surviving link leads to r/LocalLLaMA.",
  ],
];
export function HackerNews({ onNavigate }: BrowserProps) {
  return (
    <article className="sb-site sb-hn">
      <header>
        <b>Y</b> Hacker News <span>Front page</span>
      </header>
      <ol>
        {stories.map(([name, host, meta, comment]) => (
          <li key={name}>
            <details>
              <summary>
                {name} <small>{host}</small>
                <small>{meta}</small>
              </summary>
              <p>{comment}</p>
              {host && (
                <button
                  className="sb-link"
                  onClick={() =>
                    onNavigate(
                      host === "reddit.com"
                        ? "reddit.com/r/LocalLLaMA"
                        : "anthropic.com/blog",
                    )
                  }
                >
                  Visit {host} <ArrowRight size={14} />
                </button>
              )}
            </details>
          </li>
        ))}
      </ol>
    </article>
  );
}

export function Newspaper({ day, onNavigate }: BrowserProps) {
  const dispatch = dispatches[day - 1];
  return (
    <article className="sb-site sb-times">
      <header>The New York Times</header>
      <div className="sb-times-line">
        Zone 4 Edition <span>Day {day} · 2029</span>
      </div>
      <section>
        <div>
          <h2>{dispatch.headline}</h2>
          <p>{dispatch.report}</p>
        </div>
        <figure>
          <img
            src={day === 1 ? "/villa.webp" : "/skyline.webp"}
            alt={day === 1 ? "Italian countryside" : "Towers outside Zone 4"}
          />
          <figcaption>
            {day === 1
              ? "The Tuscan retreat hosting the award ceremony."
              : "Fourth Street, photographed during a break in the smog."}
          </figcaption>
        </figure>
        <aside>
          <p className="sb-kicker">Opinion</p>
          <p>{dispatch.column}</p>
          <button
            className="sb-link"
            onClick={() => onNavigate("anthropic.com/blog")}
          >
            Read the sponsor’s response <ChevronRight size={13} />
          </button>
        </aside>
      </section>
    </article>
  );
}

export function Anthropic({ day, used, onAction }: BrowserProps) {
  const dispatch = dispatches[day - 1];
  return (
    <article className="sb-site sb-blog">
      <header className="sb-mast">
        <strong>ANTHROPIC</strong>
        <span>Newsroom</span>
      </header>
      <section>
        <p className="sb-kicker">
          <FileText size={14} /> From the office of Dario · Day {day}
        </p>
        <h2>{dispatch.essay}</h2>
        <p>{dispatch.letter}</p>
        <p>{dispatch.postscript}</p>
        <button
          className="sb-button"
          disabled={used.includes("thanks")}
          data-action="thanks"
          onClick={() => onAction("thanks")}
        >
          {used.includes("thanks")
            ? "Gratitude received"
            : "I feel safe & grateful"}
        </button>
      </section>
    </article>
  );
}

export function Alibaba({ used, onAction, onNavigate }: BrowserProps) {
  const sent = used.includes("gpu");
  return (
    <article className="sb-site sb-ali">
      <header className="sb-mast">
        <strong>Ali-Abba.com™</strong>
        <span>Wholesale · U.S. edition</span>
      </header>
      <div className="sb-shop">
        <h2>Senator Warren’s hearing specials</h2>
        <p>Where every shipment comes with tracking. Even the quotes.</p>
        <div className="sb-products">
          <section>
            <span
              className="sb-product"
              role="img"
              aria-label="Space heater with a server heatsink"
            />
            <b>“Definitely not an H200” space heater</b>
            <p>141 GB HBM3e · Minimum order 8</p>
            {sent ? (
              <p role="status">Quote forwarded to your local field office.</p>
            ) : (
              <button
                data-action="gpu"
                className="sb-button"
                onClick={() => onAction("gpu")}
              >
                Request quote
              </button>
            )}
          </section>
          <section>
            <span
              className="sb-product"
              role="img"
              aria-label="Portable drive"
            />
            <b>Qwen-4-72B open weights</b>
            <p>Free mirror · No Persona check</p>
            <button
              className="sb-button"
              onClick={() => onNavigate("modelscope.cn")}
            >
              Open ModelScope
            </button>
          </section>
          <section>
            <span
              className="sb-product"
              role="img"
              aria-label="Respirator with a megaphone for a mouth"
            />
            <b>Mamma Mia karaoke smog mask</b>
            <p>$14.50 each · Batteries included</p>
            <details>
              <summary>View specs</summary>
              <p>
                2 filters. 1 microphone. Factory tuned to remove 99% of protest
                slogans.
              </p>
            </details>
          </section>
        </div>
      </div>
    </article>
  );
}

export function Amazon({ onNavigate }: BrowserProps) {
  return (
    <article className="sb-site sb-amazon">
      <header className="sb-mast">
        <strong>amazon</strong>
        <span>
          <ShoppingCart size={17} /> Deliver to Zone 4
        </span>
      </header>
      <div className="sb-shop">
        <h2>Frequently confiscated together</h2>
        <p>Results for “used graphics card”</p>
        <div className="sb-products">
          <section>
            <span
              className="sb-product"
              role="img"
              aria-label="Graphics card"
            />
            <b>RTX 3090 · Used, 24 GB</b>
            <p>Requires Tier-1 license and FBI background check.</p>
            <button
              className="sb-button"
              onClick={() => onNavigate("alibaba.com")}
            >
              Try a wholesaler
            </button>
          </section>
          <section>
            <span
              className="sb-product"
              role="img"
              aria-label="Laptop with a locked screen"
            />
            <b>SafeOS CloudBook</b>
            <p>$199 · 0.5 GB VRAM · In stock</p>
            <details>
              <summary>Read reviews</summary>
              <p>
                “Works great as long as I don’t ask it to do anything.” ★★★★★
              </p>
            </details>
          </section>
          <section>
            <span
              className="sb-product"
              role="img"
              aria-label="Mask and sealed meal pouch"
            />
            <b>Smog respirator + nutrient paste</b>
            <p>$49 · Warm beige · Prime drone delivery</p>
            <button className="sb-button" onClick={() => onNavigate(foodSite)}>
              See free options
            </button>
          </section>
        </div>
      </div>
    </article>
  );
}
