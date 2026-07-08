import { useEffect, useRef, useState } from "react";
import { POMODORO_MODES } from "../constants.js";

const SESSIONS_PER_CYCLE = 4;
const STICKERS = ["🍅", "🚀", "⭐", "🎯", "🌈", "☕"];
const CIRCUMFERENCE = 2 * Math.PI * 54; // matches the r=54 circle below

/* Self-contained focus-session widget. It owns the ticking clock and mode
   switching itself; the only thing it reports upward is "a focus session
   just finished", via onFocusComplete — App.jsx uses that to bump the
   Pomodoros stat and persist the count, the same one-way-data-flow pattern
   the rest of the board uses for task mutations. */
export default function PomodoroTimer({ completedToday, onFocusComplete }) {
  const [modeId, setModeId] = useState("focus");
  const mode = POMODORO_MODES.find((m) => m.id === modeId);

  const [secondsLeft, setSecondsLeft] = useState(mode.minutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionIndex, setSessionIndex] = useState(1);
  const [stickerIndex, setStickerIndex] = useState(0);

  const intervalRef = useRef(null);

  // Reset the clock whenever the mode changes (but not on every render).
  useEffect(() => {
    setSecondsLeft(mode.minutes * 60);
    setIsRunning(false);
  }, [modeId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!isRunning) return;
    intervalRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(intervalRef.current);
          handleSessionEnd();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning]);

  function handleSessionEnd() {
    setIsRunning(false);
    if (modeId === "focus") {
      onFocusComplete();
      const next = sessionIndex >= SESSIONS_PER_CYCLE ? 1 : sessionIndex + 1;
      setSessionIndex(next);
      setModeId(next === 1 ? "long" : "short");
    } else {
      setModeId("focus");
    }
  }

  function handleStart() {
    if (secondsLeft === 0) setSecondsLeft(mode.minutes * 60);
    setIsRunning((r) => !r);
  }

  function handleReset() {
    setIsRunning(false);
    setSecondsLeft(mode.minutes * 60);
  }

  function handleSkip() {
    clearInterval(intervalRef.current);
    handleSessionEnd();
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");
  const progress = 1 - secondsLeft / (mode.minutes * 60);
  const dashOffset = CIRCUMFERENCE * (1 - progress);

  return (
    <div className="pomodoro">
      <div className="pomodoro-ring-wrap">
        <svg className="pomodoro-ring" viewBox="0 0 120 120">
          <circle className="ring-track" cx="60" cy="60" r="54" />
          <circle
            className="ring-progress"
            cx="60"
            cy="60"
            r="54"
            style={{
              strokeDasharray: CIRCUMFERENCE,
              strokeDashoffset: dashOffset,
            }}
          />
        </svg>
        <span className="pomodoro-time">
          {mm}:{ss}
        </span>
      </div>

      <div className="pomodoro-body">
        <h3>Focus session</h3>
        <p className="pomodoro-meta">
          Session {sessionIndex} of {SESSIONS_PER_CYCLE} · {completedToday} completed today
        </p>

        <div className="pomodoro-controls">
          <button className="pill-btn" onClick={handleStart}>
            {isRunning ? "Pause" : "Start"}
          </button>
          <button className="pill-btn" onClick={handleReset}>
            Reset
          </button>
          <button className="pill-btn" onClick={handleSkip}>
            Skip
          </button>
        </div>

        <div className="pomodoro-modes">
          {POMODORO_MODES.map((m) => (
            <button
              key={m.id}
              className={`pill-btn mode-btn${m.id === modeId ? " active" : ""}`}
              onClick={() => setModeId(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <button
        className="sticker-btn"
        onClick={() => setStickerIndex((i) => (i + 1) % STICKERS.length)}
        aria-label="Change sticker"
        title="Change sticker"
      >
        {STICKERS[stickerIndex]} sticker
      </button>
    </div>
  );
}
