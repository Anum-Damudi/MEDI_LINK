import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const contacts = [
  { role: "National EMS hotline", value: "112 / 911", tone: "rose" },
  { role: "Poison control", value: "1‑800‑222‑1222", tone: "sky" },
  { role: "Crisis mental health", value: "988", tone: "indigo" },
  { role: "Burn center routing", value: "+1‑415‑555‑0199", tone: "amber" },
];

const toneClass = {
  rose: "bg-rose-500/15 text-rose-100 ring-rose-400/40",
  sky: "bg-sky-500/15 text-sky-100 ring-sky-400/40",
  indigo: "bg-indigo-500/15 text-indigo-100 ring-indigo-400/40",
  amber: "bg-amber-500/15 text-amber-100 ring-amber-400/40",
};

export function EmergencyContacts({ id = "contacts" }) {
  const [sent, setSent] = useState(null);

  return (
    <section id={id} className="mx-auto max-w-6xl px-4 py-16 md:px-6">
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        className="mb-8 max-w-2xl"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-rose-300">
          Always‑on safety net
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold text-white md:text-4xl">
          Emergency contacts & alert fan‑out
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          One tap can ripple structured alerts to personal emergency circles, on‑call
          chiefs, and hospital operators — with delivery receipts and escalation
          timers.
        </p>
      </motion.div>

      <div className="grid gap-5 md:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          className="glass space-y-3 rounded-3xl p-5 md:p-6"
        >
          {contacts.map((c, i) => (
            <motion.div
              key={c.role}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.05 * i }}
              className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3"
            >
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  {c.role}
                </p>
                <p className="mt-1 font-mono text-sm text-white md:text-base">{c.value}</p>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setSent(c.role)}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold ring-1 ${toneClass[c.tone]}`}
              >
                Ping circle
              </motion.button>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          className="glass-strong flex flex-col justify-between rounded-3xl p-6"
        >
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              Personal emergency mesh
            </h3>
            <p className="mt-2 text-sm text-slate-300">
              Configure concentric rings of contacts — family, care team, and
              specialty anchors — with per‑channel escalation delays and quiet hours
              awareness.
            </p>
          </div>
          <div className="mt-6 space-y-3 text-xs text-slate-400">
            <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/70 px-3 py-2">
              <span>SMS + rich push</span>
              <span className="text-emerald-300">armed</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/70 px-3 py-2">
              <span>Automated voice bridge</span>
              <span className="text-emerald-300">armed</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/70 px-3 py-2">
              <span>Hospital SOC webhook</span>
              <span className="text-amber-300">standby</span>
            </div>
          </div>
        </motion.div>
      </div>

      <AnimatePresence>
        {sent && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="mt-4 rounded-2xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-50"
          >
            Test alert staged for <span className="font-semibold">{sent}</span> — in
            production this would open the multi‑channel fan‑out composer.
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
