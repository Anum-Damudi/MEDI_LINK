import { motion } from "framer-motion";
import { AmbulanceLottie } from "./AmbulanceLottie.jsx";

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.08 * i, duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  }),
};

export function Hero({ onAuth, onSOS }) {
  return (
    <section className="relative overflow-hidden bg-hero-glow px-4 pb-20 pt-10 md:px-6 md:pb-28 md:pt-14">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center">
        <div>
          <motion.div
            custom={0}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-sky-200/90"
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            National triage mesh online
          </motion.div>

          <motion.h1
            custom={1}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="mt-5 font-display text-4xl font-extrabold leading-tight tracking-tight text-white md:text-5xl lg:text-6xl"
          >
            Smart Emergency{" "}
            <span className="text-gradient">Healthcare Platform</span>
          </motion.h1>

          <motion.p
            custom={2}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="mt-5 max-w-xl text-base text-slate-300 md:text-lg"
          >
            Coordinate ambulances, hospital beds, and specialist coverage in one
            glass cockpit — with AI-ranked routing, live telemetry, and
            one-tap crisis workflows.
          </motion.p>

          <motion.div
            custom={3}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <motion.button
              type="button"
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={onSOS}
              className="group relative flex items-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-rose-600 via-rose-500 to-rose-600 px-7 py-3.5 text-sm font-semibold text-white shadow-xl shadow-rose-600/35"
            >
              <span className="relative z-10 flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/70 opacity-60" />
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-white" />
                </span>
                Emergency dispatch
              </span>
              <motion.span
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                initial={{ x: "-120%" }}
                animate={{ x: "120%" }}
                transition={{
                  duration: 2.4,
                  repeat: Infinity,
                  ease: "linear",
                  repeatDelay: 0.2,
                }}
              />
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onAuth}
              className="rounded-2xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-semibold text-slate-100 backdrop-blur-md transition hover:border-sky-400/40 hover:bg-white/10"
            >
              Clinician login
            </motion.button>
          </motion.div>

          <motion.dl
            custom={4}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="mt-10 grid max-w-lg grid-cols-3 gap-3 text-center text-xs text-slate-400 md:text-sm"
          >
            <div className="glass rounded-2xl px-2 py-3">
              <dt className="font-display text-lg font-bold text-white md:text-xl">
                42ms
              </dt>
              <dd>signal latency</dd>
            </div>
            <div className="glass rounded-2xl px-2 py-3">
              <dt className="font-display text-lg font-bold text-white md:text-xl">
                120+
              </dt>
              <dd>hospital nodes</dd>
            </div>
            <div className="glass rounded-2xl px-2 py-3">
              <dt className="font-display text-lg font-bold text-white md:text-xl">
                AI+
              </dt>
              <dd>triage assist</dd>
            </div>
          </motion.dl>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-md"
        >
          <motion.div
            className="absolute -left-6 top-10 hidden h-24 w-24 rounded-3xl border border-white/10 bg-gradient-to-br from-sky-500/30 to-transparent md:block"
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute -right-4 bottom-6 hidden h-20 w-20 rounded-full border border-rose-400/30 bg-rose-500/10 blur-2xl md:block"
            animate={{ opacity: [0.4, 0.8, 0.4] }}
            transition={{ duration: 5, repeat: Infinity }}
          />

          <div className="glass-strong relative overflow-hidden rounded-[2rem] p-6 shadow-2xl">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-sky-500/10 via-transparent to-rose-500/10" />
            <div className="relative flex flex-col items-center gap-4">
              <AmbulanceLottie />
              <div className="w-full space-y-3 rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Ambulance Unit A-14</span>
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
                    En route
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400"
                    initial={{ width: "18%" }}
                    animate={{ width: ["18%", "82%", "40%", "95%", "55%"] }}
                    transition={{
                      duration: 10,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                </div>
                <p className="text-[11px] text-slate-400">
                  ETA dynamically recalculated from live traffic mesh + hospital
                  dock availability.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
