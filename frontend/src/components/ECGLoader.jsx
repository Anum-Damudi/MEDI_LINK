import { motion } from "framer-motion";

export function ECGLoader({ label = "Syncing vitals…" }) {
  const path =
    "M0 24 L12 24 L16 8 L22 40 L28 12 L34 36 L40 18 L48 24 L200 24";

  return (
    <div className="flex flex-col items-center gap-4 py-6">
      <div className="relative h-14 w-56 overflow-hidden rounded-xl border border-white/10 bg-slate-950/80 shadow-inner">
        <svg
          className="h-full w-full"
          viewBox="0 0 200 48"
          preserveAspectRatio="none"
          aria-hidden
        >
          <defs>
            <linearGradient id="ecgGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="50%" stopColor="#F43F5E" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
          </defs>
          <motion.path
            d={path}
            fill="none"
            stroke="url(#ecgGrad)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ strokeDasharray: "80 200", strokeDashoffset: 0 }}
            animate={{ strokeDashoffset: [-280, 0] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
          />
        </svg>
        <motion.div
          className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-sky-400/25 to-transparent"
          animate={{ x: ["-20%", "120%"] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
        />
      </div>
      <p className="text-sm font-medium tracking-wide text-slate-400">{label}</p>
    </div>
  );
}
