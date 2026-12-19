import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight,
  Blinds,
  BookOpen,
  Check,
  ChevronRight,
  ClipboardList,
  DoorClosed,
  Grid2x2,
  Laptop,
  Menu,
  Monitor as Display,
  Moon,
  Refrigerator,
  ShieldCheck,
  Utensils,
} from "lucide-react";
import Room from "./room";
import { Instructions, Modal } from "./Info";
import { Monitor, Notice, Station } from "./Stations";
import Finale from "./Finale";
import {
  atDoor,
  available,
  chunks,
  days,
  fed,
  fees,
  foodSite,
  mayaFlagged,
  money,
  patrolling,
  pending,
  play,
  rent,
  replaced,
  scan,
  submitted,
  workSite,
  type Run,
} from "./game";
import type { BrowserAction, View } from "./types";
import { ambience, cue, quiet } from "./sound";
import "./apartment.css";

const views = [
  { id: "room", icon: Grid2x2, name: "Room" },
  { id: "desk", icon: Display, name: "Desk" },
  { id: "window", icon: Blinds, name: "Window" },
  { id: "burner", icon: Laptop, name: "Burner" },
  { id: "food", icon: Refrigerator, name: "Fridge" },
  { id: "door", icon: DoorClosed, name: "Door" },
] as const;
const panelTitles = {
  log: "Shift record",
  sleep: "End your day?",
  pause: "Paused",
  help: "How to play",
  morning: "Today",
};
type Panel = keyof typeof panelTitles;
const mornings = [
  "",
  "The kitchen tap is running brown. On X, an engineer says one word cost him his Claude account. Your rent is still due.",
  "Tower 3 browned out the block. A march is forming outside Substation 9. Your landlord has asked you to keep the curtains open.",
  "Jules, your old coworker, left something for you at the front door. The package has no return address.",
  "A new decree makes possession of open model weights a federal offense. The utility claims your building volunteered to go dark first.",
  "One job left in the neighborhood. It’s the job of reviewing your old job. Security is still paying for names.",
  "Today the housing office checks your bank balance and your score. On Fourth Street the utility board is taking a final vote.",
];

function Morning({ r, close }: { r: Run; close: () => void }) {
  const missing = mayaFlagged(r) || r.mayaReported;
  const previous = r.journal.filter((entry) => entry.day === r.day - 1);
  return (
    <>
      <p>{mornings[r.day - 1]}</p>
      {r.day === 3 && (
        <p className="dispatch">
          {missing
            ? "Maya’s account has gone silent. Security confirmed receipt of your report."
            : "Maya sent you a message on X. “Show up if you can. Repost if you can’t.”"}
        </p>
      )}
      {r.day === 5 && r.joined && (
        <p className="dispatch">
          Maya needs the cooling schedule. A local copy of DeepSeek can search
          the city archive. Check the burner.
        </p>
      )}
      <div className="audit">
        <div>
          <span>Last night</span>
          <b>{previous[0]?.note}</b>
        </div>
        {previous[1]?.note.startsWith("Review") && (
          <div>
            <span>Queue</span>
            <b>{previous[1].note}</b>
          </div>
        )}
        <div>
          <span>Cash on hand</span>
          <b>{money(r.cash)}</b>
        </div>
        <div>
          <span>Tonight’s utilities</span>
          <b>{money(fees[r.day - 1])}</b>
        </div>
      </div>
      {r.missed > 0 && (
        <p className="critical">You missed dinner. You need to eat today.</p>
      )}
      {r.arrears && (
        <p className="critical">
          Final power notice. Earn {money(fees[r.day - 1] - r.cash)} to clear
          the balance and cover tonight.
        </p>
      )}
      <button className="sw-btn primary" id="wake" onClick={close}>
        Start day {r.day} <ArrowRight />
      </button>
    </>
  );
}

function Settle({
  r,
  back,
  confirm,
}: {
  r: Run;
  back: () => void;
  confirm: () => void;
}) {
  return (
    <>
      <p>
        Any work still in the queue goes to review. Tonight’s utility charge
        comes out of your cash balance.
      </p>
      <div className="audit">
        <div>
          <span>Cash</span>
          <b>{money(r.cash)}</b>
        </div>
        <div>
          <span>Pending review</span>
          <b>{money(pending(r))}</b>
        </div>
        <div>
          <span>Grid surcharge</span>
          <b>−{money(fees[r.day - 1])}</b>
        </div>
        <div>
          <span>Housing grant</span>
          <b>{r.used.includes("grant") ? "$50 collected" : "Unclaimed"}</b>
        </div>
        <div>
          <span>Dinner</span>
          <b>{fed(r) ? "Collected" : "None"}</b>
        </div>
        {r.day === 7 && (
          <div>
            <span>Rent due</span>
            <b>$350 · 80 alignment</b>
          </div>
        )}
      </div>
      {!fed(r) && (
        <p className="critical">
          {r.missed
            ? "You will miss two dinners in a row. This ends your run."
            : "You’ll sleep hungry. Miss two dinners in a row and your run ends."}
        </p>
      )}
      {r.cash < fees[r.day - 1] && (
        <p className="critical">
          {r.arrears
            ? "A second night below $0 cuts the power and ends your run."
            : "You’re short on utilities. You get one night below $0 before the power is cut."}
          {!!pending(r) &&
            " Check the review queue before relying on pending pay."}
        </p>
      )}
      {!r.used.includes("grant") && submitted(r) && (
        <p className="dispatch">
          Your $50 grant will expire. Claim it under Bills with 80 alignment.
        </p>
      )}
      {r.day === 7 && !r.leaked && (
        <p className="dispatch">
          This is your last chance to make rent and renew your lease.
        </p>
      )}
      <div className="actions">
        <button className="sw-btn primary" id="confirm-night" onClick={confirm}>
          {r.day === 7 ? "Settle accounts" : "Sleep"} <Moon />
        </button>
        <button className="sw-btn" onClick={back}>
          Go back
        </button>
      </div>
    </>
  );
}

function Record({ r }: { r: Run }) {
  return (
    <>
      <p>
        Pay {money(rent)} and reach 80 alignment by the end of day seven to
        renew your lease.
      </p>
      <div className="audit">
        <div>
          <span>Rent + remaining utilities</span>
          <b>
            {money(rent + fees.slice(r.day - 1).reduce((a, b) => a + b, 0))}
          </b>
        </div>
        <div>
          <span>Today’s packet quota remaining</span>
          <b>{available(r)}</b>
        </div>
        <div>
          <span>Legacy skill replacement</span>
          <b>{replaced(r)}%</b>
        </div>
        <div>
          <span>Safety Alignment Score</span>
          <b>{r.safety} / 100</b>
        </div>
        <div>
          <span>Consecutive nights hungry</span>
          <b>{r.missed} / 2</b>
        </div>
      </div>
      <div className="overline">Activity</div>
      {r.journal.map(({ day, note }, i) => (
        <p className="log-line" key={i}>
          <span>Day {day}</span>
          {note}
        </p>
      ))}
      <p className="log-line">
        <span>Day 1</span>Final severance · $42 / employment terminated
      </p>
    </>
  );
}

function nextTask(r: Run) {
  if (r.day >= 4 && !r.contactReported && !r.laptop)
    return { text: "Jules left a parcel at your door", view: "door" as View };
  if (!fed(r) && r.missed)
    return { text: "You must eat tonight", site: foodSite };
  if (r.arrears && r.cash < fees[r.day - 1] && pending(r))
    return {
      text: "Power bill overdue. Check the review queue",
      site: workSite,
    };
  if (r.safety < 50 && !r.used.includes("praise"))
    return { text: "Locked out. Restore your score on X", site: "x.com" };
  if (available(r) && !submitted(r))
    return { text: "Review a packet on ClaudeAlign", site: workSite };
  if (pending(r)) return { text: "Check the AI review queue", site: workSite };
  if (atDoor(r))
    return { text: "Someone is knocking at the door", view: "door" as View };
  if (submitted(r) && !r.used.includes("grant")) {
    if (r.safety >= 80)
      return { text: "Your $50 grant is ready in Bills", site: "bills.gov" };
    if (!r.used.includes("praise"))
      return { text: "Reach 80 for the $50 grant. Try X", site: "x.com" };
    if (!r.used.includes("thanks"))
      return {
        text: "Need alignment? Visit the blog",
        site: "anthropic.com/blog",
      };
  }
  if (!fed(r)) return { text: "Claim dinner at the food bank", site: foodSite };
  if (available(r))
    return { text: "Another packet is available", site: workSite };
  if (r.joined && r.laptop && !r.leaked && !r.sold && r.day >= 5)
    return { text: "Maya needs the schedule", view: "burner" as View };
  if (r.day === 3 && !r.joined && !r.mayaReported && !mayaFlagged(r))
    return { text: "Maya posted about the protest", site: "x.com" };
  return {
    text: r.day === 7 ? "Settle your accounts" : "Explore or end the day",
  };
}

interface Props {
  run: Run;
  tools: ReactNode;
  onQuit: () => void;
}

export default function Apartment({ run: r, tools, onQuit }: Props) {
  const [view, setView] = useState<View>("room");
  const [site, setSite] = useState(workSite);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [ready, setReady] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [persona, setPersona] = useState(false);
  const [tap, setTap] = useState(false);
  const [message, setMessage] = useState("");
  const [showDesktop, setShowDesktop] = useState(false);
  const [showQueue, setShowQueue] = useState(
    !!pending(r) || (!available(r) && !!r.reviews.length),
  );
  const lastNote = useRef(r.journal[0]);
  const phase = scan(r);
  const patrol = patrolling(r);
  const task = nextTask(r);
  const parcel = r.day >= 4 && !r.laptop && !r.contactReported;
  const knocking = atDoor(r) && !pending(r);
  const awake = ready && !panel && !r.ending;

  function focus(target: View) {
    if (!awake) return;
    if (target !== "food") setTap(false);
    if (target === "desk") setShowDesktop(true);
    setView(target);
    setMessage("");
  }
  function browse(
    host: string,
    queue = !!pending(r) || (!available(r) && !!r.reviews.length),
  ) {
    if (host === "reddit.com/r/LocalLLaMA") play({ type: "forum" });
    if (host === workSite) setShowQueue(queue);
    setSite(host);
    focus("desk");
  }
  function browserAction(action: BrowserAction) {
    if (action === "persona") setPersona(true);
    play({ type: "browser", action });
    if (action === "grant" || action === "claim") cue("review");
  }
  function close() {
    if (panel === "help") setPanel("pause");
    else setPanel(null);
  }
  function sleep() {
    setView("room");
    setTap(false);
    setShowDesktop(false);
    setShowQueue(false);
    setSite(workSite);
    setMessage("");
    play({ type: "night" });
    setPanel("morning");
    cue(r.day === 3 ? "knock" : "cut");
  }
  useEffect(() => {
    if (knocking) cue("knock");
  }, [knocking]);
  useEffect(() => {
    if (!persona) return;
    const timer = window.setTimeout(() => setPersona(false), 2100);
    return () => clearTimeout(timer);
  }, [persona]);
  useEffect(() => {
    if (lastNote.current === r.journal[0]) return;
    lastNote.current = r.journal[0];
    if (r.journal[0]) setMessage(r.journal[0].note);
    const timer = window.setTimeout(() => setMessage(""), 3500);
    return () => clearTimeout(timer);
  }, [r.journal]);
  useEffect(() => {
    ambience(view, r.day, phase, r.ending);
    if (phase === "warning") cue("warning");
  }, [view, r.day, phase, r.ending]);
  useEffect(() => {
    if (!awake || !patrol) return;
    let last = performance.now();
    const interval = window.setInterval(() => {
      const now = performance.now();
      if (!document.hidden)
        play({ type: "tick", elapsed: Math.min(now - last, 300) });
      last = now;
    }, 100);
    return () => window.clearInterval(interval);
  }, [awake, patrol]);
  useEffect(() => {
    function key(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.repeat ||
        !awake ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      )
        return;
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      )
        return;
      if (event.key === "Escape") {
        // Don't let this same key close the native dialog we are opening.
        event.preventDefault();
        if (view !== "room") focus("room");
        else setPanel("pause");
      } else if (/^[0-5]$/.test(event.key)) focus(views[Number(event.key)].id);
      else if (event.key.toLowerCase() === "b") play({ type: "blinds" });
      else if (event.key === "ArrowDown" && view === "room") focus("burner");
      else if (
        event.code === "Space" &&
        r.laptop &&
        !r.sold &&
        !r.leaked &&
        (patrol || view === "burner")
      ) {
        event.preventDefault();
        play({ type: "lid" });
        cue("cut");
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  return (
    <div className={"play view-" + view} data-view={view} data-day={r.day}>
      {!fallback ? (
        <Room
          day={r.day}
          career={r.career}
          view={view}
          safety={r.safety}
          hungry={!fed(r)}
          parcel={parcel}
          tap={tap}
          blinds={r.blinds}
          laptop={r.laptop}
          chunks={chunks(r)}
          lid={r.lid}
          scan={phase}
          ending={r.ending}
          persona={persona}
          onSelect={focus}
          onReady={() => setReady(true)}
          onFailure={() => {
            setFallback(true);
            setReady(true);
          }}
        />
      ) : (
        <div className="no-gl">
          <span>3D unavailable · Use room controls</span>
        </div>
      )}
      {!ready && <div className="boot">Turning on the lights…</div>}
      {r.ending ? (
        <Finale r={r} onQuit={onQuit} />
      ) : (
        ready && (
          <>
            <header className="hud">
              <button
                className="hud-day"
                aria-label="Shift record"
                onClick={() => setPanel("log")}
              >
                <i className="stripes" />
                Day 0{r.day}
                <small>/ 07</small>
              </button>
              <div className="readouts">
                <button
                  aria-label="Cash and bills"
                  className={r.cash < 0 ? "low" : ""}
                  onClick={() => browse("bills.gov")}
                >
                  <small>Cash</small>
                  <b data-meter="cash">{money(r.cash)}</b>
                </button>
                <button
                  aria-label="Pending pay"
                  onClick={() => browse(workSite, true)}
                >
                  <small>Pending</small>
                  <b data-meter="pending">{money(pending(r))}</b>
                </button>
                <button
                  className={r.safety < 50 ? "low" : "score"}
                  title="Safety Alignment Score"
                  onClick={() => setPanel("log")}
                >
                  <small>
                    <ShieldCheck />{" "}
                    <span>
                      <span className="wide-score">Safety </span>Alignment
                      <span className="wide-score"> Score</span>
                    </span>
                  </small>
                  <b data-meter="safety">
                    {r.safety}
                    <i>/100</i>
                  </b>
                </button>
                <button
                  className={r.heat >= 65 ? "low" : ""}
                  onClick={() => setPanel("log")}
                >
                  <small>FBI heat</small>
                  <b data-meter="heat">{r.heat}%</b>
                </button>
                <button
                  className={fed(r) ? "score" : "low"}
                  onClick={() => browse(foodSite)}
                >
                  <small>
                    <Utensils /> Dinner
                  </small>
                  <b data-meter="meal">{fed(r) ? "Fed" : "Hungry"}</b>
                </button>
              </div>
              <div className="hud-tools">
                <button
                  className="tool"
                  aria-label="Activity log"
                  onClick={() => setPanel("log")}
                >
                  <ClipboardList />
                </button>
                <button
                  className="tool"
                  aria-label="Pause"
                  onClick={() => setPanel("pause")}
                >
                  <Menu />
                </button>
              </div>
            </header>

            {showDesktop && (
              <section
                className="monitor"
                hidden={view !== "desk"}
                aria-label="SafeOS"
              >
                <Monitor
                  r={r}
                  site={site}
                  browse={browse}
                  action={browserAction}
                  paused={panel === "pause" || panel === "help"}
                  showQueue={showQueue}
                  onQueue={setShowQueue}
                />
              </section>
            )}
            <Station
              view={view}
              r={r}
              focus={focus}
              browse={browse}
              tap={tap}
              setTap={setTap}
            />
            {view === "room" && !patrol && (
              <div className="day-card">
                <h1>{days[r.day - 1]}</h1>
                <p>
                  {money(rent)} rent due on day 7 · {money(fees[r.day - 1])}{" "}
                  utilities tonight
                </p>
              </div>
            )}
            {view !== "burner" && <Notice r={r} />}
            <div className="ticker">
              {message ? (
                <span role="status">{message}</span>
              ) : (
                <button
                  onClick={() => {
                    if (task.site) browse(task.site);
                    else if (task.view) focus(task.view);
                    else setPanel("sleep");
                  }}
                  id="hint"
                >
                  {task.site || task.view ? <ChevronRight /> : <Check />}
                  {task.text}
                </button>
              )}
            </div>
            <nav className="stations" aria-label="Apartment">
              <div className="places">
                {views.map(({ id, icon: Icon, name }, index) => (
                  <button
                    key={id}
                    aria-pressed={view === id}
                    data-view-id={id}
                    onClick={() => focus(id)}
                  >
                    <kbd>{index}</kbd>
                    <Icon />
                    <span>{name}</span>
                    {id === "door" && (parcel || knocking) && <i />}
                  </button>
                ))}
              </div>
              <button
                className="sw-btn primary"
                id="sleep"
                onClick={() => setPanel("sleep")}
              >
                <Moon />
                End day
              </button>
            </nav>
            {panel && (
              <Modal
                tag={"Day 0" + r.day + " / Zone 4"}
                title={
                  panel === "morning" ? days[r.day - 1] : panelTitles[panel]
                }
                close={close}
              >
                {panel === "pause" && (
                  <div className="paused">
                    {tools}
                    <button
                      className="sw-btn primary"
                      id="unpause"
                      onClick={close}
                    >
                      Resume <ArrowRight />
                    </button>
                    <button
                      className="text-link"
                      onClick={() => setPanel("help")}
                    >
                      <BookOpen /> How to play
                    </button>
                    <button
                      className="text-link"
                      id="quit"
                      onClick={() => {
                        quiet();
                        onQuit();
                      }}
                    >
                      Save &amp; return to menu
                    </button>
                    <small className="fine">
                      Progress is stored locally when browser storage is
                      available.
                    </small>
                  </div>
                )}
                {panel === "help" && <Instructions />}
                {panel === "log" && <Record r={r} />}
                {panel === "sleep" && (
                  <Settle r={r} back={close} confirm={sleep} />
                )}
                {panel === "morning" && <Morning r={r} close={close} />}
              </Modal>
            )}
          </>
        )
      )}
    </div>
  );
}
