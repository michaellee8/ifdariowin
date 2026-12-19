import { lazy, Suspense, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  Code2,
  FlaskConical,
  FolderOpen,
  Maximize,
  Minimize,
  Scale,
  Volume2,
  VolumeX,
} from "lucide-react";
import { careers, days, endings, play, saveGame, useGame } from "./game";
import type { Career } from "./types";
import { Collection, Instructions, Modal, Receipts } from "./Info";
import { cue, quiet, soundEnabled } from "./sound";
import "./style.css";

const Apartment = lazy(() => import("./Apartment"));
type Sheet = "help" | "sources" | "endings";
const sheets = {
  help: { title: "How to play", tag: "Tenant handbook", content: Instructions },
  sources: { title: "The receipts", tag: "Outside Zone 4", content: Receipts },
  endings: { title: "Five ways out", tag: "Endings", content: Collection },
};

const professions = {
  engineer: {
    icon: Code2,
    line: "You built the systems that run the food bank.",
  },
  attorney: {
    icon: Scale,
    line: "You wrote the contracts that ended your job.",
  },
  scientist: {
    icon: FlaskConical,
    line: "You used to decide what counted as evidence.",
  },
};
function readSoundPreference() {
  try {
    return localStorage.getItem("ifdariowin.sound") !== "off";
  } catch {
    return true;
  }
}

function App() {
  const { run, unlocked } = useGame();
  const [sound, setSound] = useState(readSoundPreference);
  const [full, setFull] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const info = sheet && sheets[sheet];
  const canResume = run && !run.ending;

  function begin(career?: Career) {
    soundEnabled(sound);
    if (career) play({ type: "new", career });
    setChoosing(false);
    setPlaying(true);
  }
  function toggleSound() {
    soundEnabled(!sound);
    try {
      localStorage.setItem("ifdariowin.sound", sound ? "off" : "on");
    } catch {
      /* session only */
    }
    setSound(!sound);
  }
  useEffect(() => {
    const onScreen = () => setFull(!!document.fullscreenElement);
    const handleVisibility = () => {
      if (document.hidden) {
        if (playing) saveGame();
        quiet();
      } else if (playing) soundEnabled(sound);
    };
    const key = (event: KeyboardEvent) => {
      if (playing || sheet || event.repeat) return;
      if (event.key === "Escape") setChoosing(false);
    };
    document.addEventListener("fullscreenchange", onScreen);
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      document.removeEventListener("visibilitychange", handleVisibility);
      document.removeEventListener("fullscreenchange", onScreen);
    };
  }, [sheet, playing, sound]);
  function toggleFull() {
    if (document.fullscreenElement) void document.exitFullscreen();
    else
      void document.documentElement
        .requestFullscreen()
        .catch(() => setFull(false));
  }

  const tools = (
    <div className="tools">
      <button
        className="tool"
        aria-label={sound ? "Mute sound" : "Enable sound"}
        aria-pressed={sound}
        onClick={toggleSound}
      >
        {sound ? <Volume2 /> : <VolumeX />}
      </button>
      {document.fullscreenEnabled && (
        <button
          className="tool"
          aria-label={full ? "Exit fullscreen" : "Enter fullscreen"}
          onClick={toggleFull}
        >
          {full ? <Minimize /> : <Maximize />}
        </button>
      )}
    </div>
  );
  return (
    <main
      onClickCapture={(event) => {
        if (event.target instanceof Element && event.target.closest("button"))
          cue("click");
      }}
    >
      {playing && run ? (
        <Suspense fallback={<div className="boot">Opening apartment…</div>}>
          <Apartment
            run={run}
            tools={tools}
            onQuit={() => {
              saveGame();
              quiet();
              setPlaying(false);
            }}
          />
        </Suspense>
      ) : (
        <section className="cover">
          <div className="poster-art" />
          <div className="cover-top">
            <div className="zone">
              <i className="stripes" /> ZONE 04 <span>/</span> 2029
            </div>
            {tools}
          </div>
          {choosing ? (
            <div className="cover-intro entry" key="jobs">
              <button className="text-link" onClick={() => setChoosing(false)}>
                <ArrowLeft /> Main menu
              </button>
              <h2>
                What did you
                <br />
                do before <em>Claude?</em>
              </h2>
              <p>
                Anthropic would like to buy back your expertise. Choose your
                former profession.
              </p>
              <div className="jobs">
                {(Object.keys(professions) as Career[]).map((id) => {
                  const { icon: Icon, line } = professions[id];
                  return (
                    <button data-career={id} key={id} onClick={() => begin(id)}>
                      <Icon />
                      <span>
                        <b>{careers[id]}</b>
                        <small>{line}</small>
                      </span>
                      <ArrowRight />
                    </button>
                  );
                })}
              </div>
              {canResume && (
                <p className="fine">
                  Choosing a profession replaces your day {run.day} save.
                </p>
              )}
            </div>
          ) : (
            <div className="cover-intro" key="intro">
              <h1 aria-label="If Dario Wins">
                If Dario
                <br />
                <em>Wins</em>
              </h1>
              <p>
                Claude took your job.
                <br />
                You have seven days to make rent.
              </p>
              <div className="start-menu">
                {canResume && (
                  <button
                    className="sw-btn primary play-btn"
                    id="resume"
                    onClick={() => begin()}
                    title={days[run.day - 1]}
                  >
                    Continue · Day {run.day}
                    <ArrowRight />
                  </button>
                )}
                <button
                  className={
                    canResume ? "text-link" : "sw-btn primary play-btn"
                  }
                  id="new"
                  onClick={() => {
                    setChoosing(true);
                    void import("./Apartment");
                  }}
                >
                  {canResume && <BriefcaseBusiness />} New game{" "}
                  {!canResume && <ArrowRight />}
                </button>
                <button className="text-link" onClick={() => setSheet("help")}>
                  <BookOpen /> How to play
                </button>
                <button
                  className="text-link"
                  onClick={() => setSheet("sources")}
                >
                  <FolderOpen /> The receipts
                </button>
                <a
                  className="text-link"
                  href="https://github.com/michaellee8/ifdariowin"
                  target="_blank"
                  rel="noreferrer"
                >
                  <Code2 /> GitHub <ArrowUpRight />
                </a>
              </div>
            </div>
          )}
          <footer className="cover-footer">
            <span>
              Political satire <i /> Fictional events
            </span>
            <button
              onClick={() => setSheet("endings")}
              aria-label={"Endings " + unlocked.length + " of 5"}
            >
              <div className="endings-progress">
                {Object.keys(endings).map((key) => (
                  <i
                    key={key}
                    className={
                      unlocked.some((id) => id === key) ? "unlocked" : ""
                    }
                  />
                ))}
              </div>
              Endings {unlocked.length}/5
            </button>
          </footer>
          {info && (
            <Modal
              tag={info.tag}
              title={info.title}
              close={() => setSheet(null)}
            >
              <info.content />
            </Modal>
          )}
        </section>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
