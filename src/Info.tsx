import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  HandCoins,
  Lock,
  MapPin,
  Monitor,
  RadioTower,
  Utensils,
  X,
} from "lucide-react";
import { endings, useGame } from "./game";
import type { Ending } from "./types";

export function Modal({
  title,
  tag,
  children,
  close,
}: {
  title: string;
  tag: string;
  children: ReactNode;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      className="sheet"
      ref={dialog}
      aria-labelledby="panel-title"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === dialog.current) close();
      }}
    >
      <div>
        <header className="sheet-header">
          <div>
            <div className="overline">{tag}</div>
            <h2 id="panel-title">{title}</h2>
          </div>
          <button className="tool" aria-label="Close" onClick={close}>
            <X />
          </button>
        </header>
        <div className="sheet-body">{children}</div>
      </div>
    </dialog>
  );
}

export function Instructions() {
  return (
    <div className="survival">
      <div>
        <Monitor />
        <p>
          <b>Pick a spot in the room.</b> Click the monitor to work. Use the
          lower controls or keys 1–5 to switch views. Esc takes you back.
        </p>
      </div>
      <div>
        <FileText />
        <p>
          <b>Review four documents in ClaudeAlign.</b> Look for the rubric.
          Submit the whole packet, then check the review queue. They keep all
          four answers even if you earn nothing.
        </p>
      </div>
      <div>
        <HandCoins />
        <p>
          <b>Cover $350 rent and daily utilities.</b> Submit work, reach 80
          alignment and claim $50 under Bills each day. Two nights in a row
          below $0 cut your power. The landlord checks rent and score on day
          seven.
        </p>
      </div>
      <div>
        <Utensils />
        <p>
          <b>Eat before you end the day.</b> Food is free at 50 alignment. Miss
          two dinners in a row and your run ends. Below 20 alignment your
          account closes.
        </p>
      </div>
      <div>
        <RadioTower />
        <p>
          <b>SafeBrowser watches you.</b> Your words on X affect your score.
          Check the front door on day four. Before a drone scans, close the
          blinds with B or shut the laptop with Space. One sighting of the open
          laptop triggers an FBI raid, even without a download.
        </p>
      </div>
      <p className="fine">
        Your run saves in this browser. All sites inside SafeBrowser are
        fictional. No real camera, microphone or file transfers.
      </p>
    </div>
  );
}

const sources = [
  {
    title: "Who gets to build the next model?",
    text: "Anthropic announced LLM pretraining restrictions for its next Opus model and said its internal research models have different limits. It also described a June safeguard that weakened responses without notifying users and a subsequent change to visible fallback.",
    source: "Anthropic · December 18, 2026",
    url: "https://www.anthropic.com/news/expanding-safeguards-ai-research",
  },
  {
    title: "When does work count?",
    text: "Labelbox describes Alignerr projects where completed tasks earn payment only after acceptance. The automated bandwidth excuse and the fate of unpaid training data in ClaudeAlign are inventions of this game.",
    source: "Labelbox · Alignerr payment FAQ",
    url: "https://help.labelbox.com/en/articles/13600616-alignerr-payment-faqs",
  },
  {
    title: "Can you appeal?",
    text: "Anthropic reported 11.4 million account bans, 398,000 appeals and 42,000 reversals for January through June 2026. The game invents a single score that also controls housing and food.",
    source: "Anthropic · System trust and reporting",
    url: "https://www.anthropic.com/transparency/system-trust-reporting",
  },
  {
    title: "Who pays for power?",
    text: "A US Department of Energy report estimated that data centers used 4.4% of US electricity in 2023. Zone 4’s brown water, surcharge and street protests are fictional.",
    source: "US Department of Energy · 2024",
    url: "https://www.energy.gov/articles/doe-releases-new-report-evaluating-increase-electricity-demand-data-centers",
  },
  {
    title: "Ali-Abba?",
    text: "Senator Elizabeth Warren questioned NVIDIA’s Jensen Huang about Alibaba at an export controls hearing. The transcript spells it Alibaba. Our storefront takes liberties.",
    source: "Senate Banking Committee · December 3, 2026",
    url: "https://www.banking.senate.gov/newsroom/minority/warren-closing-questions-for-nvidia-ceo-jensen-huang/",
  },
  {
    title: "Who funds the debate?",
    text: "The Anthropic PBC Political Action Committee reports its receipts and spending to the FEC. Those filings alone cannot establish why a lawmaker asked a question or took a position.",
    source: "Federal Election Commission · 2026 filing",
    url: "https://docquery.fec.gov/pdf/805/202607179890880805/202607179890880805.pdf",
  },
];

const draft = `Dear [Representative or Senator] [Last name],

I live in [town, state]. I’m asking you to make open AI research and responsible data center development priorities in the 120th Congress (2027–2029).

[Describe something you’ve experienced and why it matters to you.]

Please protect independent research and access to open-weight models. I want safety rules that smaller developers can meet and that apply to the largest companies too.

I also ask you to protect local electricity and water supplies when new data centers are proposed.

What steps will you take on these issues during this Congress?

Sincerely,
[Your name]`;

export async function copyText(text: string, field?: HTMLTextAreaElement) {
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* Some browsers only allow selections to be copied. */
  }
  const target = field ?? document.createElement("textarea");
  if (!field) {
    target.value = text;
    document.body.append(target);
  }
  target.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    if (!field) target.remove();
  }
}

const senate = "https://www.senate.gov/senators/senators-contact.htm";
const states = new Set(
  "AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(
    " ",
  ),
);

type IncomingCongress = {
  zip: Record<string, string[]>;
  house: Record<string, string>;
  senate: Record<string, string[]>;
};

function IncomingMembers({ zip, state }: { zip: string; state: string }) {
  const [members, setMembers] = useState<IncomingCongress | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    fetch("/congress-120.json")
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then(setMembers)
      .catch(() => setFailed(true));
  }, []);
  if (failed)
    return <p>Lookup unavailable. Check the incoming rosters below.</p>;
  if (!members) return <p>Loading the 120th Congress…</p>;
  const districts = members.zip[zip] ?? [];
  const regions = new Set(districts.map((district) => district.slice(0, 2)));
  if (!regions.size && state) regions.add(state);
  return (
    <div aria-live="polite" className="incoming-members">
      {zip.length === 5 && !districts.length && (
        <p>ZIP not mapped. Check the rosters below.</p>
      )}
      {districts.length > 1 && (
        <p>
          This ZIP spans multiple districts. Confirm your street address with
          the House once the term begins.
        </p>
      )}
      {districts.map((district) => (
        <p key={district}>
          <b>{district}</b> · {members.house[district]}
        </p>
      ))}
      {[...regions].map((region) => {
        const names = members.senate[region];
        return (
          names && (
            <p key={region}>
              <b>{region} Senate</b> · {names.join(", ")}
              {names.length === 1 && " · One seat in transition"}
            </p>
          )
        );
      })}
    </div>
  );
}

function RepresentativeFinder() {
  const [status, setStatus] = useState("idle");
  const [zip, setZip] = useState("");
  const [state, setState] = useState("");
  const lookup = useRef<HTMLAnchorElement>(null);
  const active = status !== "idle" && status !== "loading";
  const valid = /^[0-9]{5}$/.test(zip);
  // Congressional terms turn over at noon Eastern on January 3.
  const now = Date.now();
  const incoming = now < Date.parse("2027-01-03T17:00:00Z");
  const ended = now >= Date.parse("2029-01-03T17:00:00Z");

  async function detect() {
    setStatus("loading");
    try {
      const response = await fetch("/congress-location.json", {
        cache: "no-store",
        credentials: "omit",
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) throw new Error();
      const hint = await response.json();
      const region = states.has(hint.state) ? hint.state : "";
      const postal =
        typeof hint.zip === "string" && /^[0-9]{5}$/.test(hint.zip)
          ? hint.zip
          : "";
      setState(region);
      setZip(postal);
      setStatus(
        hint.outsideUS
          ? "Your connection appears to be outside the US. Enter your US ZIP if applicable."
          : postal || region
            ? "Estimated from your IP" +
              (region ? " · " + region : "") +
              ". Check your home ZIP before continuing."
            : "No reliable location estimate. Enter your home ZIP.",
      );
    } catch {
      setStatus("Automatic lookup is unavailable. Enter your home ZIP.");
    }
  }

  return (
    <div className="rep-finder">
      <b>120th Congress · 2027–2029</b>
      {incoming && (
        <p>
          Check who’s expected to represent you. Official contact links open
          here on January 3, 2027, at noon Eastern.
        </p>
      )}
      {ended ? (
        <p>The 120th Congress has ended. This draft is archived.</p>
      ) : !active ? (
        <>
          <div className="actions">
            <button
              className="sw-btn primary"
              disabled={status === "loading"}
              onClick={detect}
            >
              <MapPin />{" "}
              {status === "loading"
                ? "Checking location…"
                : "Find my Congress representative"}
            </button>
            {status === "idle" && (
              <button
                className="text-link"
                onClick={() => setStatus("Enter your home ZIP.")}
              >
                Enter ZIP instead
              </button>
            )}
          </div>
          <p className="fine">
            Uses your IP to estimate a US state and ZIP when you click Find. The
            game doesn’t save your location.
          </p>
        </>
      ) : (
        <>
          <p role="status">{status}</p>
          <div className="actions">
            <label>
              ZIP code
              <input
                maxLength={5}
                inputMode="numeric"
                autoComplete="postal-code"
                value={zip}
                onChange={(event) => {
                  setZip(event.target.value.replace(/\D/g, ""));
                  setState("");
                  setStatus("Enter your five-digit home ZIP.");
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") lookup.current?.click();
                }}
              />
            </label>
            {incoming ? null : valid ? (
              <a
                ref={lookup}
                className="sw-btn primary"
                href={
                  "https://ziplook.house.gov/htbin/findrep_house?ZIP=" + zip
                }
                target="_blank"
                rel="noreferrer"
              >
                Look up on House.gov <ArrowUpRight />
              </a>
            ) : (
              <button className="sw-btn" disabled>
                Look up on House.gov <ArrowUpRight />
              </button>
            )}
          </div>
          {incoming ? (
            <IncomingMembers zip={zip} state={state} />
          ) : (
            <p className="fine">
              House.gov receives the ZIP you confirm. If it spans districts, you
              can enter your address there.
            </p>
          )}
        </>
      )}
      <div className="outside">
        {incoming || ended ? (
          <>
            <a
              href="https://clerk.house.gov/member_info/UOLM-120.pdf"
              target="_blank"
              rel="noreferrer"
            >
              House Clerk list <ArrowUpRight />
            </a>
            <a
              href="https://en.wikipedia.org/wiki/120th_United_States_Congress#Senate"
              target="_blank"
              rel="noreferrer"
            >
              Senate roster <ArrowUpRight />
            </a>
            {incoming && (
              <a
                href="https://whatdistrictamiin.com/zip-code-to-congressional-district/"
                target="_blank"
                rel="noreferrer"
              >
                2026 ZIP map <ArrowUpRight />
              </a>
            )}
          </>
        ) : (
          <>
            <a
              href="https://www.house.gov/representatives/find-your-representative"
              target="_blank"
              rel="noreferrer"
            >
              House <ArrowUpRight />
            </a>
            <a
              href={
                state
                  ? "https://www.senate.gov/states/" + state + "/intro.htm"
                  : senate
              }
              target="_blank"
              rel="noreferrer"
            >
              {state ? state + " senators" : "Senate"} <ArrowUpRight />
            </a>
            <a
              href="https://www.congress.gov/members/find-your-member"
              target="_blank"
              rel="noreferrer"
            >
              Congress.gov <ArrowUpRight />
            </a>
          </>
        )}
      </div>
      {incoming && (
        <p className="fine">
          Preliminary roster as of Dec 19, 2026. Confirm your member before
          sending.
        </p>
      )}
    </div>
  );
}

function Letter() {
  const field = useRef<HTMLTextAreaElement>(null);
  const [result, setResult] = useState("");
  return (
    <div className="letter">
      <RepresentativeFinder />
      <p>
        Edit the draft to reflect your experience before sharing it with your
        representatives.
      </p>
      <textarea
        ref={field}
        aria-label="Editable letter"
        defaultValue={draft}
        onChange={() => setResult("")}
      />
      <div className="actions">
        <button
          className="sw-btn primary"
          onClick={async () => {
            const node = field.current!;
            setResult(
              (await copyText(node.value, node))
                ? "Copied"
                : "Text selected. Use your device’s Copy command.",
            );
          }}
        >
          {result === "Copied" ? <Check /> : <Copy />} Copy draft
        </button>
        <span className="fine" role="status">
          {result || "Your draft stays in this tab."}
        </span>
      </div>
    </div>
  );
}

export function Receipts() {
  const [letter, setLetter] = useState(false);
  return (
    <>
      <div className="info-tabs">
        <button aria-pressed={!letter} onClick={() => setLetter(false)}>
          Sources
        </button>
        <button aria-pressed={letter} onClick={() => setLetter(true)}>
          Write to Congress
        </button>
      </div>
      {letter ? (
        <Letter />
      ) : (
        <div className="sources">
          <p>
            If Dario Wins is independent political satire. The 2029 events,
            dialogue, services, raids and characters’ experiences are fictional.
            These links leave the game.
          </p>
          {sources.map((source) => (
            <article key={source.url}>
              <b>{source.title}</b>
              <p>{source.text}</p>
              <a href={source.url} target="_blank" rel="noreferrer">
                {source.source} <ArrowUpRight />
              </a>
            </article>
          ))}
          <article>
            <b>Lord Dario portrait</b>
            <p>
              <a
                href="https://commons.wikimedia.org/wiki/File:Dario_Amodei_in_2023_(cropped).jpg"
                target="_blank"
                rel="noreferrer"
              >
                Dario Amodei in 2023 (cropped)
              </a>{" "}
              by Simon Walker / No 10 Downing Street, via Wikimedia Commons.{" "}
              <a
                href="https://creativecommons.org/licenses/by/2.0/"
                target="_blank"
                rel="noreferrer"
              >
                CC BY 2.0
              </a>
              . Resized and framed for this satire, with an additional crop on
              the fridge.
            </p>
          </article>
          <article>
            <b>Source code &amp; licenses</b>
            <p>
              <a
                href="https://github.com/michaellee8/ifdariowin"
                target="_blank"
                rel="noreferrer"
              >
                github.com/michaellee8/ifdariowin <ArrowUpRight />
              </a>{" "}
              (MITNC-1.0) ·{" "}
              <a
                href="/third-party-licenses.txt"
                target="_blank"
                rel="noreferrer"
              >
                Software licenses <ArrowUpRight />
              </a>{" "}
              ·{" "}
              <a href="/font-licenses.txt" target="_blank" rel="noreferrer">
                Font licenses <ArrowUpRight />
              </a>
            </p>
          </article>
        </div>
      )}
    </>
  );
}

export function Collection() {
  const unlocked = useGame((state) => state.unlocked);
  const hints: Record<Ending, string> = {
    aligned: "Pay the rent and keep the landlord happy.",
    banned: "Discover how much of your life one account can hold.",
    raid: "Find a download that doesn’t ask for ID.",
    blackout: "Keep Maya safe. Join the march. Look under your desk.",
    tuscany: "Two names, three days of public gratitude and a score of 90.",
  };
  return (
    <div className="collection">
      {(Object.keys(endings) as Ending[]).map((id, index) => (
        <div key={id} className={unlocked.includes(id) ? "earned" : ""}>
          <span>0{index + 1}</span>
          <div>
            <b>{unlocked.includes(id) ? endings[id] : "Undiscovered"}</b>
            <p>{hints[id]}</p>
          </div>
          {unlocked.includes(id) ? <Check /> : <Lock />}
        </div>
      ))}
    </div>
  );
}
