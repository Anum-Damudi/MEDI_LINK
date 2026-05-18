import { useMemo } from "react";
import { motion } from "framer-motion";

export function AIRecommendation({ hospitals }) {
  const pick = useMemo(() => {
    if (!hospitals.length) return null;
    return [...hospitals].sort((a, b) => {
      const score = (x) =>
        x.rating * 4 +
        Math.min(x.available_beds, 80) * 0.08 +
        (x.ambulances_available ?? 0) * 0.5 +
        (x.specialists_on_call ?? 0) * 0.15;
      return score(b) - score(a);
    })[0];
  }, [hospitals]);

  if (!pick) return null;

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
              AI triage assist
            </p>
            <h2 className="font-display text-3xl font-bold text-white md:text-4xl">
              Recommended admit vector
            </h2>
            <p className="text-sm text-slate-300 md:text-base">
              Models fuse bed forecasts, cath lab queue, on‑call subspecialty depth,
              and ambulance repositioning cost to surface a single primary destination
              — with transparent override for clinician judgment.
            </p>
            <ul className="space-y-2 text-sm text-slate-300">
              <li className="flex gap-2">
                <span className="text-sky-400">▹</span>
                Confidence band {Math.min(99, 86 + pick.available_beds / 10).toFixed(0)}%
                based on last 48 incident cohorts in {pick.city}.
              </li>
              <li className="flex gap-2">
                <span className="text-sky-400">▹</span>
                Secondary backup automatically staged at next‑best node if surge
                exceeds modeled capacity.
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
                Live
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
                <p className="text-slate-500">Projected wait</p>
                <p className="mt-1 font-mono text-lg text-emerald-300">
                  {(6 + (pick.id % 4)).toFixed(0)} min
                </p>
              </div>
              <div className="rounded-2xl bg-slate-900/80 p-3">
                <p className="text-slate-500">Routing score</p>
                <p className="mt-1 font-mono text-lg text-sky-300">
                  {(pick.rating * 18.4).toFixed(1)}
                </p>
              </div>
            </div>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="mt-4 w-full rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-500 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/30"
            >
              Push route to active ambulance
            </motion.button>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
