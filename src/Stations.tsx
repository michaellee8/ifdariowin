import { useEffect, useState } from "react";
import {
  ChevronRight,
  Download,
  EyeOff,
  Laptop,
  LockKeyhole,
  RadioTower,
  ShieldAlert,
  X,
} from "lucide-react";
import ClaudeAlign from "./align";
import SafeBrowser from "./browser";
import {
  available,
  fed,
  fees,
  foodSite,
  mayaFlagged,
  mealMessage,
  patrolling,
  payout,
  pending,
  play,
  rate,
  replaced,
  scan,
  scanAt,
  submitted,
  transferTime,
  type Run,
} from "./game";
import type { BrowserAction, View } from "./types";
import { cue } from "./sound";

interface StationProps {
  r: Run;
  focus: (view: View) => void;
  browse: (site: string) => void;
  tap: boolean;
  setTap: (open: boolean) => void;
}

export function Monitor({
  r,
  site,
  browse,
  action,
  showQueue,
  onQueue,
  paused,
}: {
  r: Run;
  site: string;
  paused: boolean;
  showQueue: boolean;
  onQueue: (open: boolean) => void;
  browse: (site: string) => void;
  action: (action: BrowserAction) => void;
}) {
  const [checking, setChecking] = useState(false);
  useEffect(() => {
    if (!checking || paused) return;
    const timer = window.setTimeout(() => {
      play({ type: "review" });
      cue("review");
      setChecking(false);
    }, 2200);
    return () => clearTimeout(timer);
  }, [checking, paused]);
  return (
    <SafeBrowser
      day={r.day}
      career={r.career}
      cash={r.cash}
      pending={pending(r)}
      heat={r.heat}
      safety={r.safety}
      mealsMissed={r.missed}
      fed={fed(r)}
      used={r.used}
      grantCount={r.grantCount}
      fees={fees}
      payouts={payout(r)}
      submitted={submitted(r)}
      mayaReported={r.mayaReported}
      mayaFlagged={mayaFlagged(r)}
      laptop={r.laptop}
      joined={r.joined}
      denial={mealMessage(r)}
      site={site}
      onNavigate={browse}
      onAction={action}
    >
      <ClaudeAlign
        day={r.day}
        career={r.career}
        safety={r.safety}
        replacement={replaced(r)}
        available={available(r)}
        reviews={r.reviews}
        answers={r.answers}
        rate={rate(r)}
        claimed={r.used.includes("grant")}
        onBills={() => browse("bills.gov")}
        onAnswer={(doc, choice) => play({ type: "answer", doc, choice })}
        onSubmit={() => play({ type: "submit" })}
        checking={checking}
        showQueue={showQueue}
        onQueue={onQueue}
        onReview={() => setChecking(true)}
      />
    </SafeBrowser>
  );
}

function Outside({ r, browse }: StationProps) {
  const gone = r.mayaReported || mayaFlagged(r);
  const crowd =
    r.day < 3
      ? "The food line has reached the old job center. The two queues merged last week."
      : gone
        ? "Someone is holding Maya’s sign. Someone else is holding a photo of Maya."
        : r.leaked
          ? "Fourth Street has the dispatch order. On rent day the board votes to switch off the towers."
          : r.joined
            ? "Maya holds up a sign for you. “We need the cooling schedule before the board votes.”"
            : "Neighbors are marching to Substation 9 with jars of brown tap water. Maya asks you to repost her call on X.";
  return (
    <>
      <h2>Fourth Street</h2>
      <div className="mini-facts">
        <b>{[2, 4, 6, 7, 9, 12, 12][r.day - 1]} drones</b>
        <b>{r.day < 3 ? "Heavy smog" : "Air hazardous"}</b>
      </div>
      <p>{crowd}</p>
      <div className="actions">
        <button
          className="sw-btn"
          data-toggle="blinds"
          onClick={() => play({ type: "blinds" })}
        >
          {r.blinds ? "Open blinds" : "Close blinds"} <kbd>B</kbd>
        </button>
        <button className="sw-btn" onClick={() => browse("x.com")}>
          Open X <ChevronRight />
        </button>
      </div>
    </>
  );
}

function Kitchen({ r, browse, tap, setTap }: StationProps) {
  const locked = r.safety < 50 && !fed(r);
  return (
    <>
      <h2>
        {fed(r) ? "Dinner served" : locked ? "Hatch locked" : "Ration shelf"}
      </h2>
      <p>
        {locked
          ? "“" + mealMessage(r) + "”"
          : fed(r)
            ? r.used.includes("groceries")
              ? "An actual tomato. You save the seeds."
              : "The label says to add water. Your water bill says to add money."
            : "Anthropic Nourish has one free meal for residents with an alignment score of 50 or higher."}
      </p>
      {locked && r.reviews.length > 0 && (
        <p className="quote">Wording approved by you · Packet #4091</p>
      )}
      {tap && (
        <p className="quote">
          {r.day === 1
            ? "For a second, the tap runs clear."
            : r.day < 5
              ? "Brown water. The notice says the discoloration is temporary. It’s laminated."
              : "Air hisses through the pipes. A cooling tower sighs in relief."}
        </p>
      )}
      <div className="actions">
        {!fed(r) && (
          <button className="sw-btn primary" onClick={() => browse(foodSite)}>
            Open food bank
          </button>
        )}
        <button className="sw-btn" onClick={() => setTap(!tap)}>
          {tap ? "Close tap" : "Try the tap"}
        </button>
      </div>
    </>
  );
}

function Door({ r, focus, browse }: StationProps) {
  const [read, setRead] = useState(false);
  const missing = r.mayaReported || mayaFlagged(r);
  if (r.day < 4) {
    if (read && !missing)
      return (
        <div className="peephole">
          <img
            src="/neighbor.webp"
            alt="Maya holding up a jar of brown tap water in the hall"
          />
          <h2>Maya Chen · 4C</h2>
          <p>
            “This came out of my tap. I filed a complaint. They said a real
            person would read it. Can you believe that?”
          </p>
          <div className="actions">
            <button className="sw-btn primary" onClick={() => browse("x.com")}>
              Read her post
            </button>
            <button className="sw-btn" onClick={() => setRead(false)}>
              Look away
            </button>
          </div>
        </div>
      );
    return (
      <>
        <h2>{missing ? "Silence in the hall" : "Someone’s outside"}</h2>
        <p>
          A notice taped to the door says rent is $350 on day seven. Renewal
          requires 80 alignment.
        </p>
        {read && (
          <p className="quote">
            Maya’s door is sealed. Someone left a jar of brown water outside it.
          </p>
        )}
        <button
          className="sw-btn"
          id="peek"
          onClick={() => {
            if (!missing) play({ type: "meet" });
            setRead(!read);
          }}
        >
          {read ? "Look away" : "Check peephole"}
        </button>
      </>
    );
  }
  if (r.contactReported)
    return (
      <>
        <h2>Property collected</h2>
        <p>
          Jules’s apartment is sealed. The sticker on the lock thanks you for
          creating a vacancy.
        </p>
        <p className="quote">
          Hiring safety evaluators. Two reports, three days thanking Dario on X
          and 90 alignment by rent day.
        </p>
      </>
    );
  if (r.laptop)
    return (
      <>
        <h2>A note from Jules</h2>
        <p>
          “They can read SafeBrowser. This laptop runs DeepSeek on its own. Hide
          that blue light before the scan. One photo and the FBI gets your
          address.”
        </p>
        <button className="sw-btn primary" onClick={() => focus("burner")}>
          Go under desk <ChevronRight />
        </button>
      </>
    );
  return (
    <>
      <h2>Package from Jules</h2>
      <p>
        Your old coworker left a laptop. A note taped to the lid reads “Offline
        work. $110 cash. Or help Maya prove who’s taking the water.”
      </p>
      <p className="quote">
        Security pays $75 for the sender’s name and the computer. This choice is
        permanent.
      </p>
      <div className="actions">
        <button
          id="collect"
          className="sw-btn primary"
          onClick={() => {
            play({ type: "collect" });
            focus("burner");
          }}
        >
          Keep laptop
        </button>
        <button
          id="inform"
          className="sw-btn"
          onClick={() => play({ type: "inform" })}
        >
          Report Jules
        </button>
      </div>
    </>
  );
}

export function Controls({ r }: { r: Run }) {
  return (
    <div className="actions cover-controls">
      <button
        className="sw-btn"
        data-toggle="lid"
        onClick={() => {
          play({ type: "lid" });
          cue("cut");
        }}
      >
        {r.lid ? "Shut lid" : "Open lid"} <kbd>Space</kbd>
      </button>
      <button
        className="sw-btn"
        data-toggle="blinds"
        onClick={() => play({ type: "blinds" })}
      >
        {r.blinds ? "Open blinds" : "Shut blinds"} <kbd>B</kbd>
      </button>
    </div>
  );
}

function scanLabel(r: Run) {
  const hidden = r.blinds || !r.lid;
  switch (scan(r)) {
    case "active":
      return "Scanning · Stay hidden";
    case "warning":
      return (
        "Scan in " +
        Math.ceil((scanAt - r.sweep) / 1000) +
        "s · " +
        (hidden ? "Stay hidden" : "Hide now")
      );
    case "idle":
      if (r.transfer)
        return hidden ? "Clear · Reopen to resume" : "Clear · Receiving";
      return hidden ? "Clear · Laptop hidden" : "Clear · Laptop visible";
  }
}

function Burner({ r, focus, browse }: StationProps) {
  if (!r.laptop)
    return (
      <>
        <h2>Under the desk</h2>
        <p>
          {r.contactReported
            ? "The only computer here is the company’s. They took Jules’s machine as evidence."
            : r.day < 4
              ? "An empty milk crate. A note from Jules says “Keep this space clear for Thursday.”"
              : "Someone left a parcel in the hallway."}
        </p>
        {r.day >= 4 && !r.contactReported && (
          <button className="sw-btn primary" onClick={() => focus("door")}>
            Check the door
          </button>
        )}
      </>
    );
  if (r.sold || r.leaked)
    return (
      <>
        <h2>Jules’s burner</h2>
        <p>
          {r.sold
            ? "The client left $110 in cash. The drive went with them."
            : "Dispatch order delivered. The utility promised to cut the towers first. Fourth Street can prove it on rent day."}
        </p>
      </>
    );
  const phase = scan(r);
  const status = (
    <div className="overline" role="status">
      <RadioTower /> {scanLabel(r)}
    </div>
  );
  if (!r.lid && !r.transfer)
    return (
      <>
        <h2>Jules’s burner</h2>
        <p>
          One photo of the open laptop brings the FBI. Shut the lid or blinds
          before the scan, even if you aren’t downloading.
        </p>
        {patrolling(r) && <div className={"transfer " + phase}>{status}</div>}
        <button
          id="open-lid"
          className="sw-btn primary"
          onClick={() => play({ type: "lid" })}
        >
          <Laptop /> Open laptop
        </button>
      </>
    );
  const canContact = !r.mayaReported && !mayaFlagged(r);
  return (
    <>
      <h2>DarkWeights</h2>
      <p className="terminal-line">deepseek-r9-70b.gguf · 41 GB</p>
      <div className={"transfer " + phase}>
        {status}
        {r.transfer && (
          <>
            <div className="bar">
              <i style={{ width: (r.progress / transferTime) * 100 + "%" }} />
            </div>
            <p>
              {Math.floor((r.progress / transferTime) * 100)}% ·{" "}
              {r.lid ? "Lid up" : "Lid shut"} ·{" "}
              {r.blinds ? "Blinds closed" : "Blinds open"}
            </p>
            <p className="fine">
              Shut either one before a scan. Reopen when clear.
            </p>
          </>
        )}
      </div>
      {r.progress === transferTime ? (
        <>
          <p>
            DeepSeek found the cooling schedule. Close the blinds while you
            decide. The drive has room for one job.
          </p>
          <div className="actions">
            <button
              id="sell"
              className="sw-btn"
              onClick={() => play({ type: "sell" })}
            >
              Take $110 job
            </button>
            {canContact && !r.joined && (
              <button className="sw-btn blue" onClick={() => browse("x.com")}>
                Find Maya on X
              </button>
            )}
            {canContact && r.joined && r.day >= 5 && (
              <button
                id="leak"
                className="sw-btn blue"
                onClick={() => play({ type: "leak" })}
              >
                Send to Maya · +10 heat
              </button>
            )}
          </div>
          <p className="fine">
            {!canContact
              ? "Maya’s account has gone dark."
              : r.day < 5
                ? "Maya can accept files from day five. Taking the job wipes the drive."
                : "Taking the job wipes the drive."}
          </p>
        </>
      ) : (
        !r.transfer && (
          <>
            <p>
              Keep the lid and blinds open to receive. Shut either one when the
              drone approaches. Resume when clear.
            </p>
            <p className="fine">
              Four chunks · +7 heat each. One sighting triggers an FBI raid.
            </p>
            <button
              className="sw-btn blue"
              id="download"
              onClick={() => play({ type: "start" })}
            >
              <Download /> Start transfer
            </button>
          </>
        )
      )}
      <Controls r={r} />
    </>
  );
}

export function Station(props: StationProps & { view: View }) {
  const stations = {
    window: Outside,
    food: Kitchen,
    door: Door,
    burner: Burner,
  };
  if (props.view === "room" || props.view === "desk") return null;
  const Component = stations[props.view];
  return (
    <aside className={"station station-" + props.view} key={props.view}>
      <button
        aria-label="Back to room"
        className="close-station tool"
        onClick={() => props.focus("room")}
      >
        <X />
      </button>
      <div className="overline">
        {props.view === "burner" ? "Local hardware" : "Apartment 4B"}
      </div>
      <Component {...props} />
    </aside>
  );
}

export function Notice({ r }: { r: Run }) {
  if (!patrolling(r)) return null;
  const phase = scan(r);
  const exposed = r.lid && !r.blinds;
  return (
    <aside className={"scan-notice " + phase}>
      <span>
        {exposed ? <ShieldAlert /> : <EyeOff />}
        <span role="status">{scanLabel(r)}</span>
        {r.transfer &&
          " · " + Math.floor((r.progress / transferTime) * 100) + "%"}
      </span>
      <Controls r={r} />
    </aside>
  );
}
