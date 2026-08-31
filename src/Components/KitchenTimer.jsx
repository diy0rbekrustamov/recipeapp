import { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, Bell, X } from "lucide-react";
import confetti from "canvas-confetti";


const KitchenTimer = ({ initialMinutes = 5, onClose, title = "Kitchen Timer" }) => {
  const [secondsLeft, setSecondsLeft] = useState(initialMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [customInput, setCustomInput] = useState(initialMinutes);
  const [isFinished, setIsFinished] = useState(false);
  const audioContextRef = useRef(null);

  useEffect(() => {
    setSecondsLeft(initialMinutes * 60);
    setCustomInput(initialMinutes);
    setIsRunning(false);
    setIsFinished(false);
  }, [initialMinutes]);

  useEffect(() => {
    let interval = null;
    if (isRunning && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0 && isRunning) {
      setIsRunning(false);
      setIsFinished(true);
      playChime();
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.7 },
          colors: ["#d85f43", "#c59a63", "#10b981", "#f59e0b"],
        });
      } catch (err) {
        console.warn("Confetti error", err);
      }
    }
    return () => clearInterval(interval);
  }, [isRunning, secondsLeft]);

  const playChime = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContext();
      }
      const ctx = audioContextRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }
      
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.15);
        gain.gain.setValueAtTime(0.15, now + idx * 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.15 + 0.6);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.15);
        osc.stop(now + idx * 0.15 + 0.6);
      });
    } catch (e) {
      console.warn("Audio chime error", e);
    }
  };

  const toggleStart = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(customInput * 60);
      setIsFinished(false);
    }
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setIsFinished(false);
    setSecondsLeft(customInput * 60);
  };

  const setPreset = (mins) => {
    setIsRunning(false);
    setIsFinished(false);
    setCustomInput(mins);
    setSecondsLeft(mins * 60);
  };

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  const totalSeconds = (customInput || 1) * 60;
  const progressPercent = Math.min(100, Math.max(0, ((totalSeconds - secondsLeft) / totalSeconds) * 100));

  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-4 shadow-soft border border-amber-100/80 mb-6 transition-all duration-300">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-amber-900 font-semibold">
          <Bell className="w-5 h-5 text-terracotta-500 animate-bounce" />
          <span className="font-serif text-lg">{title}</span>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-amber-50"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        {/* Digital display */}
        <div className="relative flex-1 w-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-amber-50/80 to-orange-50/40 rounded-xl border border-amber-200/60">
          <div
            className={`font-display text-4xl font-extrabold tracking-wider ${
              isFinished
                ? "text-terracotta-600 animate-pulse"
                : isRunning
                ? "text-amber-900"
                : "text-slate-700"
            }`}
          >
            {formattedTime}
          </div>
          {isFinished && (
            <span className="text-xs font-semibold text-terracotta-600 uppercase tracking-widest mt-1">
              Time is up! Ready to enjoy! 🎉
            </span>
          )}

          {/* Progress bar */}
          <div className="w-full bg-amber-200/50 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-amber-500 to-terracotta-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col gap-2 w-full sm:w-auto">
          <div className="flex items-center gap-2 justify-center">
            <button
              onClick={toggleStart}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-medium text-sm transition-all shadow-sm ${
                isRunning
                  ? "bg-amber-100 text-amber-900 hover:bg-amber-200"
                  : "bg-terracotta-500 text-white hover:bg-terracotta-600 active:scale-95"
              }`}
            >
              {isRunning ? (
                <>
                  <Pause className="w-4 h-4" /> Pause
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" /> Start
                </>
              )}
            </button>
            <button
              onClick={resetTimer}
              className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 text-sm transition-all"
              title="Reset Timer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Quick preset pills */}
          <div className="flex items-center gap-1.5 justify-center flex-wrap">
            {[1, 3, 5, 10, 15, 25].map((mins) => (
              <button
                key={mins}
                onClick={() => setPreset(mins)}
                className={`px-2 py-1 text-xs rounded-lg font-medium transition-colors ${
                  customInput === mins
                    ? "bg-amber-200/80 text-amber-950 font-bold"
                    : "bg-amber-50/80 text-amber-800 hover:bg-amber-100"
                }`}
              >
                {mins}m
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default KitchenTimer;
