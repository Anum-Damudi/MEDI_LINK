import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export function AuthPage({ onBack, onSuccess }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [org, setOrg] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSuccess({ email, mode, org });
  };

  return (
    <motion.section
      layout
      initial={{ opacity: 0, y: 32 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto flex min-h-[calc(100vh-64px)] max-w-6xl flex-col justify-center px-4 py-10 md:px-6"
    >
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex w-max items-center gap-2 text-sm text-slate-400 transition hover:text-white"
      >
        <span aria-hidden>←</span> Back to mission overview
      </button>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-stretch">
        <motion.div
          initial={{ opacity: 0, x: -18 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-strong relative overflow-hidden rounded-3xl p-8 md:p-10"
        >
          <div className="pointer-events-none absolute -right-10 top-0 h-40 w-40 rounded-full bg-sky-500/25 blur-3xl" />
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-300">
            Secure access
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold text-white md:text-4xl">
            Enter the live emergency mesh.
          </h2>
          <p className="mt-4 text-sm text-slate-300 md:text-base">
            Role-aware dashboards for paramedics, incident commanders, and
            hospital operators — with full audit trails and encrypted telemetry.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-slate-300">
            {[
              "Hardware-backed session + step-up MFA for crisis rooms",
              "Granular ward visibility with live bed + ventilator telemetry",
              "Predictive surge modeling across your metro cluster",
            ].map((item) => (
              <li key={item} className="flex gap-3">
                <span className="mt-1 h-1.5 w-1.5 flex-none rounded-full bg-sky-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass relative overflow-hidden rounded-3xl p-7 md:p-9"
        >
          <div className="mb-6 flex rounded-2xl bg-slate-950/70 p-1 text-xs font-semibold md:text-sm">
            {["login", "signup"].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`relative flex-1 rounded-xl px-3 py-2 capitalize transition ${
                  mode === m ? "text-white" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {mode === m && (
                  <motion.span
                    layoutId="authTab"
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-sky-600/80 to-blue-600/80 shadow-md"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{m}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence mode="wait">
              {mode === "signup" && (
                <motion.div
                  key="org"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <label className="block text-xs font-medium text-slate-300">
                    Organization / hospital ID
                    <input
                      required={mode === "signup"}
                      value={org}
                      onChange={(e) => setOrg(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2.5 text-sm text-white outline-none ring-sky-500/40 transition focus:border-sky-400/60 focus:ring-2"
                      placeholder="e.g. Metro Trauma Consortium"
                    />
                  </label>
                </motion.div>
              )}
            </AnimatePresence>

            <label className="block text-xs font-medium text-slate-300">
              Work email
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2.5 text-sm text-white outline-none ring-sky-500/40 transition focus:border-sky-400/60 focus:ring-2"
                placeholder="commander@metro-health.org"
              />
            </label>

            <label className="block text-xs font-medium text-slate-300">
              Passphrase
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2.5 text-sm text-white outline-none ring-sky-500/40 transition focus:border-sky-400/60 focus:ring-2"
                placeholder="••••••••••••"
              />
            </label>

            <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400">
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" className="rounded border-white/20 bg-slate-900" />
                Remember secure terminal
              </label>
              <button type="button" className="text-sky-300 hover:text-sky-200">
                Forgot access?
              </button>
            </div>

            <motion.button
              type="submit"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className="mt-2 flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-500/25"
            >
              {mode === "login" ? "Authorize session" : "Create emergency workspace"}
            </motion.button>
          </form>

          <p className="mt-4 text-center text-[11px] text-slate-500">
            Demo UI — credentials are not stored or transmitted.
          </p>
        </motion.div>
      </div>
    </motion.section>
  );
}
