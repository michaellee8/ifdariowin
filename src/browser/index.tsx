import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Globe,
  House,
  LayoutGrid,
  LockKeyhole,
  ShieldCheck,
  X,
} from "lucide-react";
import { foodSite, workSite } from "../game";
import type { BrowserProps } from "../types";
import { Bills, Feed, Nourish } from "./daily";
import {
  Alibaba,
  Amazon,
  Anthropic,
  Github,
  HackerNews,
  HuggingFace,
  Jobs,
  ModelScope,
  Newspaper,
  Paper,
  Reddit,
} from "./explore";
import "./browser.css";

const directory = [
  {
    host: workSite,
    name: "ClaudeAlign",
    shortcut: "Work",
    icon: "✳",
    color: "#dd7955",
  },
  {
    host: foodSite,
    name: "Food bank",
    shortcut: "Food",
    icon: "N",
    color: "#4c9572",
    page: Nourish,
  },
  {
    host: "x.com",
    name: "X",
    shortcut: "X",
    icon: "X",
    color: "#111318",
    page: Feed,
  },
  {
    host: "bills.gov",
    name: "Bills & grants",
    shortcut: "Bills",
    icon: "$",
    color: "#356ecd",
    page: Bills,
  },
  {
    host: "anthropic.com/blog",
    name: "Anthropic Blog",
    shortcut: "Blog",
    icon: "AI",
    color: "#955e48",
    page: Anthropic,
  },
  {
    host: "huggingface.co",
    name: "Hugging Face",
    icon: "HF",
    color: "#dc8c07",
    page: HuggingFace,
  },
  {
    host: "modelscope.cn",
    name: "ModelScope",
    icon: "M",
    color: "#5460ec",
    page: ModelScope,
  },
  {
    host: "alibaba.com",
    name: "Ali-Abba",
    icon: "A",
    color: "#ec5605",
    page: Alibaba,
  },
  {
    host: "github.com",
    name: "GitHub",
    icon: "<>",
    color: "#12151d",
    page: Github,
  },
  {
    host: "alphaxiv.org",
    name: "alphaXiv",
    icon: "α",
    color: "#be303c",
    page: Paper,
  },
  {
    host: "linkedin.com",
    name: "LinkedIn",
    icon: "in",
    color: "#146aba",
    page: Jobs,
  },
  {
    host: "news.ycombinator.com",
    name: "Hacker News",
    icon: "Y",
    color: "#e66818",
    page: HackerNews,
  },
  {
    host: "reddit.com/r/LocalLLaMA",
    name: "r/LocalLLaMA",
    icon: "r/",
    color: "#f24e0d",
    page: Reddit,
  },
  {
    host: "amazon.com",
    name: "Amazon",
    icon: "a",
    color: "#243040",
    page: Amazon,
  },
  {
    host: "nytimes.com",
    name: "NY Times",
    icon: "T",
    color: "#131718",
    page: Newspaper,
  },
];

const hosts = new Map(directory.map(({ host }) => [host.split("/")[0], host]));
const aliases: Record<string, string> = {
  "aliabba.com": "alibaba.com",
  "ali-abba.com": "alibaba.com",
  "hf.co": "huggingface.co",
  "twitter.com": "x.com",
  "arxiv.org": "alphaxiv.org",
  "newegg.com": "amazon.com",
  "time.com": "nytimes.com",
  "old.reddit.com": "reddit.com",
  hn: "news.ycombinator.com",
};

// SafeBrowser never follows a link out to the web. Discard paths, search strings and credentials.
function localSite(raw: string) {
  const input = raw.trim();
  if (!input) return workSite;
  try {
    const url = new URL(
      /^https?:\/\//i.test(input) ? input : "https://" + input,
    );
    const name = url.hostname.replace(/^www\./, "");
    const host = Object.hasOwn(aliases, name) ? aliases[name] : name;
    return hosts.get(host) ?? host;
  } catch {
    return "unverified";
  }
}

const actions = {
  sites: "All sites",
  shield: "Safety Shield",
};

type Panel = keyof typeof actions;

export default function SafeBrowser(props: BrowserProps) {
  const { site, onNavigate } = props;
  const [panel, setPanel] = useState<Panel | null>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const [pages, setPages] = useState([site]);
  const [position, setPosition] = useState(0);
  const [locked, setLocked] = useState(false);
  const content = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const current = directory.find((entry) => entry.host === site);
  const Page = current?.page;

  useEffect(() => {
    setDraft(null);
    setPanel(null);
    content.current?.scrollTo(0, 0);
    if (pages[position] !== site) {
      setPages([...pages.slice(0, position + 1), site]);
      setPosition(position + 1);
    }
  }, [site, pages, position]);

  function close() {
    setPanel(null);
    trigger.current?.focus();
  }

  function open(kind: Panel, button: HTMLButtonElement) {
    trigger.current = button;
    setLocked(false);
    setPanel(panel === kind ? null : kind);
  }

  function visit(target: string) {
    setPanel(null);
    setDraft(null);
    if (target === site) {
      content.current?.scrollTo(0, 0);
    } else {
      onNavigate(target);
    }
  }

  function move(index: number) {
    if (panel) return close();
    setPosition(index);
    visit(pages[index]);
  }

  const grantReady =
    props.submitted && props.safety >= 80 && !props.used.includes("grant");

  return (
    <div
      className="safe-browser"
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        if (panel) {
          event.stopPropagation();
          close();
        } else if (event.target instanceof HTMLInputElement) {
          event.stopPropagation();
          setDraft(null);
          event.target.blur();
        }
      }}
    >
      <div className="sb-chrome">
        <div className="sb-address">
          <b className="sb-brand">
            <Globe size={16} />
            SafeBrowser
          </b>
          <button
            aria-label="Back"
            title="Back"
            disabled={!panel && position === 0}
            onClick={() => move(position - 1)}
          >
            <ArrowLeft />
          </button>
          <button
            className="sb-forward"
            aria-label="Forward"
            title="Forward"
            disabled={!!panel || position === pages.length - 1}
            onClick={() => move(position + 1)}
          >
            <ArrowRight />
          </button>
          <button
            aria-label="Home"
            title="ClaudeAlign home"
            onClick={() => visit(workSite)}
          >
            <House />
          </button>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              visit(localSite(draft ?? site));
              event.currentTarget.querySelector("input")?.blur();
            }}
          >
            <LockKeyhole size={13} />
            <input
              aria-label="SafeBrowser address"
              type="text"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              autoCapitalize="off"
              enterKeyHint="go"
              maxLength={240}
              data-canonical={draft === null}
              value={draft ?? "https://" + site}
              onFocus={(event) => event.currentTarget.select()}
              onChange={(event) => setDraft(event.target.value)}
            />
            <button type="submit" aria-label="Go">
              <ArrowRight />
            </button>
          </form>
          <button
            className="sb-shield"
            data-shield
            aria-label="Safety Shield"
            title="Safety Shield"
            aria-expanded={panel === "shield"}
            onClick={(event) => open("shield", event.currentTarget)}
          >
            <ShieldCheck /> <span>Shield locked</span>
          </button>
        </div>
        <nav className="sb-pins" aria-label="SafeBrowser bookmarks">
          <button
            className="sb-directory"
            data-directory
            aria-expanded={panel === "sites"}
            aria-label="All sites"
            onClick={(event) => open("sites", event.currentTarget)}
          >
            <LayoutGrid /> <span>All sites</span> <ChevronDown size={13} />
          </button>
          {directory
            .slice(0, 9)
            .map(({ host, color, icon, name, shortcut }) => (
              <button
                key={host}
                data-bookmark={host}
                aria-label={name}
                title={name}
                aria-current={site === host && !panel ? "page" : undefined}
                onClick={() => visit(host)}
              >
                <span className="sb-mark" style={{ backgroundColor: color }}>
                  {icon}
                </span>
                <span className="sb-wide">{name}</span>
                <span className="sb-short">{shortcut ?? name}</span>
                {host === "bills.gov" && grantReady && (
                  <i className="sb-grant-ready" title="Housing grant ready" />
                )}
              </button>
            ))}
        </nav>
      </div>
      {panel && (
        <section className="sb-panel" aria-label={actions[panel]}>
          <div className="sb-panel-head">
            <b>{actions[panel]}</b>
            <button autoFocus aria-label="Close panel" onClick={close}>
              <X size={17} />
            </button>
          </div>
          {panel === "sites" ? (
            <div className="sb-links">
              {directory.map(({ host, name, icon, color }) => (
                <button
                  key={host}
                  data-site={host}
                  aria-current={site === host ? "page" : undefined}
                  onClick={() => visit(host)}
                >
                  <span className="sb-mark" style={{ backgroundColor: color }}>
                    {icon}
                  </span>
                  <span>
                    <b>{name}</b>
                    <small>{host}</small>
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="sb-lock">
              <ShieldCheck size={34} />
              <h2>Managed by Anthropic</h2>
              <p>
                Your safety plan includes full browsing history, social
                activity, and download inspection. Activity may affect Claude
                access and meal eligibility.
              </p>
              <p className="sb-kicker">
                Safety Alignment Score {props.safety} · FBI heat {props.heat}%
              </p>
              <button
                className="sb-button"
                disabled={locked}
                onClick={() => setLocked(true)}
              >
                Disable Safety Shield
              </button>
              {locked && (
                <p role="status">
                  Requires the approval of all 14,820 people ahead of you at the
                  food bank.
                </p>
              )}
            </div>
          )}
        </section>
      )}
      <div className="sb-content" ref={content} hidden={!!panel}>
        {site === workSite ? (
          props.children
        ) : Page ? (
          <Page {...props} onNavigate={visit} />
        ) : (
          <div className="sb-site sb-denied">
            <LockKeyhole size={30} />
            <strong>HTTP 451 · Unverified domain</strong>
            <h2>{site}</h2>
            <p>
              The visitor’s safety matters more than the visitor’s destination.
            </p>
            <button className="sb-button" onClick={() => visit(workSite)}>
              Return to ClaudeAlign
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
