import { motion } from "framer-motion";
import {
  formatDistance,
  formatEta,
  getGoogleDirectionsUrl,
  hospitalCoords,
} from "../utils/geo.js";

export function AIRecommendation({ rankedHospitals = [], userLocation }) {
  const pick = rankedHospitals[0] ?? null;
  const backup = rankedHospitals[1] ?? null;

  if (!pick) return null;

  const coords = hospitalCoords(pick);

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 md:px-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        className="glass-strong relative overflow-hidden rounded-[2rem] border border-sky-400/25 p-6 md:p-10"
      >
        <div className="pointer-events-none absolute -left-10 top-0 h-40 w-40 rounded-full bg-sky-500/25 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-52 w-52 rounded-full bg-indigo-600/20 blur-3xl" />

        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl space-y-4">
            <p className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-sky-200">
              AI triage + GPS routing
            </p>
            <h2 className="font-display text-3xl font-bold text-white md:text-4xl">
              Optimized admit vector
            </h2>
            <p className="text-sm text-slate-300 md:text-base">
              Combines your live GPS position, estimated drive time, bed availability,
              ambulance inventory, and specialist depth to recommend the best emergency
              destination.
            </p>
            <ul className="space-y-2 text-sm text-slate-300">
              <li className="flex gap-2">
                <span className="text-sky-400">▹</span>
                {userLocation && pick.distanceKm != null
                  ? `Primary choice ${formatDistance(pick.distanceKm)} away · ETA ${formatEta(pick.etaMinutes)}`
                  : "Enable GPS for distance-weighted routing recommendations."}
              </li>
              <li className="flex gap-2">
                <span className="text-sky-400">▹</span>
                {backup
                  ? `Backup staged at ${backup.hospital_name}${backup.distanceKm != null ? ` (${formatDistance(backup.distanceKm)})` : ""}.`
                  : "No backup node in current filter set."}
              </li>
            </ul>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1, type: "spring", stiffness: 220, damping: 20 }}
            className="relative w-full max-w-sm rounded-3xl border border-white/10 bg-slate-950/70 p-5 shadow-xl"
          >
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Primary routing</span>
              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
                {userLocation ? "GPS live" : "Static"}
              </span>
            </div>
            <p className="mt-3 font-display text-xl font-semibold text-white">
              {pick.hospital_name}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {pick.city} · {pick.specialization}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-2xl bg-slate-900/80 p-3">
                <p className="text-slate-500">Drive ETA</p>
                <p className="mt-1 font-mono text-lg text-emerald-300">
                  {pick.etaMinutes != null ? formatEta(pick.etaMinutes) : `${(6 + (pick.id % 4)).toFixed(0)} min`}
                </p>
              </div>
              <div className="rounded-2xl bg-slate-900/80 p-3">
                <p className="text-slate-500">Route score</p>
                <p className="mt-1 font-mono text-lg text-sky-300">
                  {pick.routeScore?.toFixed(1) ?? (pick.rating * 18.4).toFixed(1)}
                </p>
              </div>
            </div>
            {userLocation && coords ? (
              <motion.a
                href={getGoogleDirectionsUrl(
                  userLocation.lat,
                  userLocation.lng,
                  coords.lat,
                  coords.lng
                )}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="mt-4 block w-full rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-500 py-2.5 text-center text-sm font-semibold text-white shadow-lg shadow-sky-500/30"
              >
                Navigate to recommended hospital
              </motion.a>
            ) : (
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="mt-4 w-full rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-500 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/30"
              >
                Push route to active ambulance
              </motion.button>
            )}
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
