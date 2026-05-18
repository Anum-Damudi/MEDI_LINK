import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export function EmergencyPopup({ open, onClose }) {
  const [seconds, setSeconds] = useState(5);

  useEffect(() => {
    if (!open) return undefined;
    setSeconds(5);
    let remaining = 5;
    const id = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        setSeconds(0);
        clearInterval(id);
        onClose();
        return;
      }
      setSeconds(remaining);
    }, 1000);
    return () => clearInterval(id);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 px-4 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            layout
            initial={{ scale: 0.9, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 16, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="glass-strong relative max-w-md overflow-hidden rounded-3xl border border-rose-400/40 p-6 shadow-2xl shadow-rose-500/30 md:p-8"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="emergency-title"
          >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(248,113,113,0.35),_transparent_55%)]" />
            <div className="relative flex items-start gap-4">
              <div className="relative flex h-12 w-12 flex-none items-center justify-center rounded-2xl bg-rose-600 text-lg font-black text-white shadow-lg shadow-rose-600/40">
                !
                <span className="absolute inset-0 animate-ping rounded-2xl bg-rose-400/40" />
              </div>
              <div className="flex-1 space-y-2">
                <h2
                  id="emergency-title"
                  className="font-display text-xl font-bold text-white md:text-2xl"
                >
                  Crisis channel primed
                </h2>
                <p className="text-sm text-rose-50/90">
                  Incident bridges are opening to the three nearest Level‑I trauma
                  nodes. Paramedic audio, ward charge nurses, and blood bank leads
                  are being paged in parallel.
                </p>
              </div>
            </div>

            <div className="relative mt-6 flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Auto‑stand down
                </p>
                <p className="text-xs text-slate-300">
                  Or dismiss now if this activation was accidental.
                </p>
              </div>
              <div className="relative flex h-16 w-16 items-center justify-center">
                <svg className="absolute inset-0 -rotate-90" viewBox="0 0 36 36">
                  <path
                    d="M18 2.0845
                      a 15.9155 15.9155 0 0 1 0 31.831
                      a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="rgba(148,163,184,0.35)"
                    strokeWidth="3"
                  />
                  <motion.path
                    d="M18 2.0845
                      a 15.9155 15.9155 0 0 1 0 31.831
                      a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="url(#gradCount)"
                    strokeWidth="3"
                    strokeDasharray="100"
                    strokeDashoffset={100 - (seconds / 5) * 100}
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient id="gradCount" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop stopColor="#38BDF8" />
                      <stop offset="1" stopColor="#FB7185" />
                    </linearGradient>
                  </defs>
                </svg>
                <span className="relative text-lg font-bold text-white">{seconds}s</span>
              </div>
            </div>

            <div className="relative mt-5 flex flex-wrap gap-3">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={onClose}
                className="flex-1 rounded-2xl border border-white/15 bg-slate-950/70 px-4 py-2.5 text-sm font-semibold text-slate-100"
              >
                Stand down
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="flex-1 rounded-2xl bg-gradient-to-r from-rose-600 to-rose-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-600/40"
              >
                Confirm crisis bridge
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
