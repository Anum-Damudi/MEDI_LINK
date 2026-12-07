import { motion } from "framer-motion";
import { formatCoords } from "../utils/geo.js";

export function LocationBanner({
  status,
  position,
  error,
  onRequestLocation,
  rankedCount = 0,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-6xl px-4 md:px-6"
    >
      <div className="glass flex flex-col gap-4 rounded-2xl border border-sky-400/20 p-4 md:flex-row md:items-center md:justify-between md:p-5">
        <div className="flex items-start gap-3">
          <span
            className={`mt-0.5 flex h-10 w-10 flex-none items-center justify-center rounded-xl text-lg ${
              status === "success"
                ? "bg-emerald-500/15 text-emerald-300"
                : status === "loading"
                  ? "bg-sky-500/15 text-sky-300"
                  : status === "error"
                    ? "bg-rose-500/15 text-rose-300"
                    : "bg-slate-500/15 text-slate-300"
            }`}
            aria-hidden
          >
            {status === "loading" ? "◎" : status === "success" ? "📍" : status === "error" ? "!" : "○"}
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">
              Geolocation API
            </p>
            {status === "idle" && (
              <p className="mt-1 text-sm text-slate-300">
                Enable your location to rank hospitals and facilities by optimized driving
                routes.
              </p>
            )}
            {status === "loading" && (
              <p className="mt-1 text-sm text-slate-300">Acquiring GPS fix…</p>
            )}
            {status === "success" && position && (
              <>
                <p className="mt-1 text-sm font-medium text-white">
                  Live position · {formatCoords(position.lat, position.lng)}
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  {rankedCount} hospitals ranked for route optimization · accuracy ±
                  {Math.round(position.accuracy ?? 0)} m
                </p>
              </>
            )}
            {status === "error" && error && (
              <>
                <p className="mt-1 text-sm font-medium text-rose-200">{error.title}</p>
                <p className="mt-0.5 text-xs text-slate-400">{error.message}</p>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {status !== "success" && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={onRequestLocation}
              disabled={status === "loading"}
              className="rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 disabled:opacity-60"
            >
              {status === "loading" ? "Locating…" : "Use my location"}
            </motion.button>
          )}
          {status === "success" && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={onRequestLocation}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200"
            >
              Refresh GPS
            </motion.button>
          )}
          {status === "error" && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={onRequestLocation}
              className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-100"
            >
              Try again
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
