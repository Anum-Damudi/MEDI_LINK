import { motion } from "framer-motion";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-slate-950/80 py-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 md:flex-row md:items-center md:justify-between md:px-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-rose-500 text-xs font-bold text-white">
              SE
            </span>
            <div>
              <p className="font-display text-sm font-semibold text-white">
                Smart Emergency Healthcare Platform
              </p>
              <p className="text-xs text-slate-500">
                Designed for crisis interoperability demos · not a medical device.
              </p>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-6 text-xs text-slate-400">
          {["Clinical safety", "Data residency", "Status", "Press"].map((item) => (
            <motion.a
              key={item}
              href="#"
              whileHover={{ y: -2, color: "#e2e8f0" }}
              className="transition"
            >
              {item}
            </motion.a>
          ))}
        </div>
        <p className="text-[11px] text-slate-600 md:text-right">
          © {new Date().getFullYear()} MediMesh Labs. Red · blue · white emergency identity.
        </p>
      </div>
    </footer>
  );
}
