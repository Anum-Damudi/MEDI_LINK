import { motion } from "framer-motion";

const pill = {
  initial: { opacity: 0, y: -12 },
  animate: { opacity: 1, y: 0 },
};

export function Navbar({
  onAuth,
  onHome,
  signedIn,
  onSOS,
  onDashboardScroll,
}) {
  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 120, damping: 18 }}
      className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/70 backdrop-blur-xl"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 md:px-6">
        <button
          type="button"
          onClick={onHome}
          className="group flex items-center gap-2 text-left"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-rose-500 text-sm font-bold text-white shadow-glow">
            SE
          </span>
          <div>
            <p className="font-display text-sm font-semibold tracking-tight text-white md:text-base">
              Smart Emergency
            </p>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-sky-300/80">
              Healthcare OS
            </p>
          </div>
        </button>

        <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
          {signedIn && (
            <>
              <button
                type="button"
                onClick={() => onDashboardScroll("dashboard")}
                className="transition hover:text-white"
              >
                Command
              </button>
              <button
                type="button"
                onClick={() => onDashboardScroll("hospitals")}
                className="transition hover:text-white"
              >
                Network
              </button>
              <button
                type="button"
                onClick={() => onDashboardScroll("facilities")}
                className="transition hover:text-white"
              >
                Facilities
              </button>
              <button
                type="button"
                onClick={() => onDashboardScroll("medilink")}
                className="transition hover:text-white"
              >
                MediLink
              </button>
              <button
                type="button"
                onClick={() => onDashboardScroll("map")}
                className="transition hover:text-white"
              >
                Live Map
              </button>
              <button
                type="button"
                onClick={() => onDashboardScroll("contacts")}
                className="transition hover:text-white"
              >
                Contacts
              </button>
            </>
          )}
        </nav>

        <div className="flex items-center gap-2">
          {!signedIn ? (
            <motion.button
              type="button"
              variants={pill}
              initial="initial"
              animate="animate"
              onClick={onAuth}
              className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white shadow-sm backdrop-blur-md transition hover:bg-white/10 md:text-sm"
            >
              Login / Sign up
            </motion.button>
          ) : (
            <span className="hidden rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300 md:inline">
              Live session
            </span>
          )}
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onSOS}
            className="relative overflow-hidden rounded-full bg-gradient-to-r from-rose-600 to-rose-500 px-4 py-2 text-xs font-bold uppercase tracking-wide text-white shadow-lg shadow-rose-500/30 md:text-sm"
          >
            <span className="relative z-10">SOS</span>
            <motion.span
              className="absolute inset-0 bg-white/20"
              initial={{ x: "-100%" }}
              animate={{ x: "120%" }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            />
          </motion.button>
        </div>
      </div>
    </motion.header>
  );
}
