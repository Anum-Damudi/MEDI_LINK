import { motion } from "framer-motion";
import { formatDistance, formatEta } from "../utils/geo.js";

export function LiveHospitalsSection({ rankedHospitals = [], userLocation, id = "hospitals" }) {
  const nearby = rankedHospitals.slice(0, 4);

  return (
    <section id={id} className="border-y border-white/5 bg-slate-950/40 py-16">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          className="flex flex-col justify-between gap-4 md:flex-row md:items-end"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-300">
              Live mesh
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-white md:text-4xl">
              {userLocation
                ? "Nearest hospitals — GPS optimized"
                : "Nearby hospitals — ranked by readiness"}
            </h2>
            <p className="mt-2 max-w-xl text-sm text-slate-400">
              {userLocation
                ? "Sorted by emergency route score combining your live position, drive time, beds, and specialist coverage."
                : "Enable location to rank by optimized driving routes from your position."}
            </p>
          </div>
          <div className="glass inline-flex items-center gap-2 self-start rounded-full px-3 py-1 text-[11px] font-medium text-emerald-200 md:self-auto">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            {userLocation ? "Geolocation active" : "Awaiting GPS"}
          </div>
        </motion.div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {nearby.map((h, i) => (
            <motion.div
              key={h.id}
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: 0.06 * i, duration: 0.45 }}
              className="glass relative overflow-hidden rounded-3xl p-5"
            >
              <motion.div
                className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-sky-500/20 blur-2xl"
                animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.85, 0.5] }}
                transition={{ duration: 3.2 + i * 0.2, repeat: Infinity }}
              />
              <div className="relative flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-semibold text-white">
                    {h.hospital_name}
                  </h3>
                  <p className="text-xs text-slate-400">{h.city}</p>
                </div>
                <span className="rounded-full bg-slate-900/80 px-2 py-1 text-[11px] font-semibold text-sky-200 ring-1 ring-sky-500/40">
                  {h.specialization}
                </span>
              </div>
              {h.distanceKm != null ? (
                <p className="relative mt-3 font-mono text-sm text-emerald-300">
                  {formatDistance(h.distanceKm)} · ETA {formatEta(h.etaMinutes)}
                </p>
              ) : null}
              <div className="relative mt-4 flex items-center gap-3">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-sky-400 to-rose-400"
                    animate={{ x: ["-30%", "120%"] }}
                    transition={{
                      duration: 3.5 + i * 0.3,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    style={{ width: "40%" }}
                  />
                </div>
                <span className="text-xs font-mono text-slate-300">
                  {h.routeScore != null
                    ? `Score ${h.routeScore.toFixed(1)}`
                    : `${(h.rating * 11 + i * 3).toFixed(0)}% load`}
                </span>
              </div>
              <p className="relative mt-3 text-xs text-slate-400">
                {h.available_beds} beds · {h.ambulances_available ?? 0} ALS units ·{" "}
                {h.specialists_on_call ?? 0} specialists on bridge
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
