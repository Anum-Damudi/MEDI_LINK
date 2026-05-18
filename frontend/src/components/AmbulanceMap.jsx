import { motion } from "framer-motion";

export function AmbulanceMap({ id = "map" }) {
  return (
    <section id={id} className="mx-auto max-w-6xl px-4 py-16 md:px-6">
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        className="mb-8 max-w-2xl"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-300">
          Telemetry
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold text-white md:text-4xl">
          Real‑time ambulance tracking
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Vector tiles, incident geofences, and hospital dock ETA cones — fused into
          a single situational layer for command staff.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 26 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.55 }}
        className="glass relative overflow-hidden rounded-[2rem] border border-white/10"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(56,189,248,0.25),transparent_55%),radial-gradient(circle_at_90%_100%,rgba(244,63,94,0.22),transparent_55%)]" />
        <div className="relative grid gap-0 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.9fr)]">
          <div className="relative aspect-[16/11] w-full overflow-hidden border-b border-white/10 lg:border-b-0 lg:border-r">
            <svg
              className="h-full w-full"
              viewBox="0 0 800 520"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden
            >
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path
                    d="M 40 0 L 0 0 0 40"
                    fill="none"
                    stroke="rgba(148,163,184,0.12)"
                    strokeWidth="1"
                  />
                </pattern>
                <linearGradient id="route" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop stopColor="#38BDF8" />
                  <stop offset="1" stopColor="#FB7185" />
                </linearGradient>
              </defs>
              <rect width="800" height="520" fill="#020617" />
              <rect width="800" height="520" fill="url(#grid)" />

              <motion.path
                d="M 120 380 C 220 120, 360 80, 520 200 S 700 260, 640 420"
                fill="none"
                stroke="url(#route)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="12 14"
                initial={{ pathLength: 0, opacity: 0.3 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 2.4, ease: "easeInOut" }}
              />

              <circle r="14" fill="#F97316" stroke="#FEF3C7" strokeWidth="3">
                <animateMotion
                  dur="10s"
                  repeatCount="indefinite"
                  rotate="auto"
                  path="M 120 380 C 220 120, 360 80, 520 200 S 700 260, 640 420"
                />
              </circle>

              <circle cx="120" cy="380" r="10" fill="#22C55E" opacity="0.9" />
              <text x="135" y="385" fill="#E5E7EB" fontSize="14" fontFamily="system-ui">
                Scene
              </text>

              <rect
                x="600"
                y="390"
                width="120"
                height="64"
                rx="16"
                fill="rgba(15,23,42,0.85)"
                stroke="rgba(148,163,184,0.45)"
              />
              <text x="618" y="418" fill="#E5E7EB" fontSize="13" fontFamily="system-ui">
                Metro Trauma
              </text>
              <text x="618" y="440" fill="#94A3B8" fontSize="11" fontFamily="system-ui">
                Dock B · 3 bays free
              </text>
            </svg>
          </div>

          <div className="relative space-y-4 p-5 md:p-6">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Unit A‑14 · ALS</span>
              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
                GPS lock strong
              </span>
            </div>
            <div>
              <p className="text-sm font-medium text-white">ETA to receiving hospital</p>
              <p className="mt-1 font-mono text-3xl text-sky-300">
                07:24
                <span className="ml-2 text-xs font-normal text-slate-500">± 42s</span>
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-3">
                <p className="text-slate-500">Velocity</p>
                <p className="mt-1 font-mono text-base text-slate-100">68 km/h</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-3">
                <p className="text-slate-500">Crew vitals</p>
                <p className="mt-1 font-mono text-base text-emerald-300">Stable</p>
              </div>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-500">
              Open in native maps for turn‑by‑turn with hospital underground routing
              hints, including service elevator banks cleared for stretcher convoys.
            </p>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full rounded-2xl border border-sky-400/40 bg-sky-500/10 py-2.5 text-sm font-semibold text-sky-100"
            >
              Launch GPS navigation preview
            </motion.button>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
