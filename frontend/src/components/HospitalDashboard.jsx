import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { cities, specs } from "../data/hospitals.js";
import {
  formatDistance,
  formatEta,
  getGoogleDirectionsUrl,
  rankHospitalsByRoute,
} from "../utils/geo.js";

export function HospitalDashboard({
  hospitals,
  userLocation,
  id = "dashboard",
}) {
  const [city, setCity] = useState("All");
  const [spec, setSpec] = useState("All");
  const [minBeds, setMinBeds] = useState(0);
  const [ambulanceOnly, setAmbulanceOnly] = useState(false);
  const [emergencyOnly, setEmergencyOnly] = useState(true);
  const [sortByRoute, setSortByRoute] = useState(true);

  const filtered = useMemo(() => {
    let list = hospitals.filter((h) => {
      if (city !== "All" && h.city !== city) return false;
      if (spec !== "All" && h.specialization !== spec) return false;
      if (h.available_beds < minBeds) return false;
      if (ambulanceOnly && (h.ambulances_available ?? 0) < 1) return false;
      if (emergencyOnly && !h.emergency_service) return false;
      return true;
    });

    if (userLocation && sortByRoute) {
      list = rankHospitalsByRoute(list, userLocation.lat, userLocation.lng);
    }

    return list;
  }, [
    hospitals,
    city,
    spec,
    minBeds,
    ambulanceOnly,
    emergencyOnly,
    userLocation,
    sortByRoute,
  ]);

  const totals = useMemo(() => {
    return filtered.reduce(
      (acc, h) => {
        acc.beds += h.available_beds;
        acc.amb += h.ambulances_available ?? 0;
        acc.spec += h.specialists_on_call ?? 0;
        return acc;
      },
      { beds: 0, amb: 0, spec: 0 }
    );
  }, [filtered]);

  return (
    <section id={id} className="mx-auto max-w-6xl px-4 py-16 md:px-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.5 }}
        className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-300">
            Command surface
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-white md:text-4xl">
            Hospital operations radar
          </h2>
          <p className="mt-2 max-w-xl text-sm text-slate-400">
            Filter the live mesh — when GPS is active, hospitals are ranked by optimized
            emergency routing score (distance + readiness).
          </p>
        </div>
        <div className="glass flex flex-wrap gap-3 rounded-2xl px-4 py-3 text-xs text-slate-300 md:text-sm">
          <div>
            <p className="text-[10px] uppercase tracking-wide text-slate-500">Open beds</p>
            <p className="font-display text-xl font-bold text-emerald-300">{totals.beds}</p>
          </div>
          <div className="w-px bg-white/10" />
          <div>
            <p className="text-[10px] uppercase tracking-wide text-slate-500">Ambulances</p>
            <p className="font-display text-xl font-bold text-sky-300">{totals.amb}</p>
          </div>
          <div className="w-px bg-white/10" />
          <div>
            <p className="text-[10px] uppercase tracking-wide text-slate-500">Specialists</p>
            <p className="font-display text-xl font-bold text-indigo-300">{totals.spec}</p>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ delay: 0.08, duration: 0.45 }}
        className="mt-8 grid gap-4 rounded-3xl border border-white/10 bg-slate-950/40 p-4 backdrop-blur-xl md:grid-cols-4 md:p-5"
      >
        <label className="text-xs font-medium text-slate-300">
          City
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white outline-none focus:border-sky-400/60"
          >
            <option>All</option>
            {cities.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="text-xs font-medium text-slate-300">
          Specialty
          <select
            value={spec}
            onChange={(e) => setSpec(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white outline-none focus:border-sky-400/60"
          >
            <option>All</option>
            {specs.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="text-xs font-medium text-slate-300">
          Min. beds
          <input
            type="range"
            min={0}
            max={60}
            step={5}
            value={minBeds}
            onChange={(e) => setMinBeds(Number(e.target.value))}
            className="mt-3 w-full accent-sky-500"
          />
          <p className="mt-1 text-[11px] text-slate-500">{minBeds}+ beds</p>
        </label>
        <div className="flex flex-col justify-end gap-3 text-xs text-slate-300">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={ambulanceOnly}
              onChange={(e) => setAmbulanceOnly(e.target.checked)}
              className="rounded border-white/30 bg-slate-900 text-sky-500"
            />
            Ambulance available
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={emergencyOnly}
              onChange={(e) => setEmergencyOnly(e.target.checked)}
              className="rounded border-white/30 bg-slate-900 text-rose-500"
            />
            ER accepting
          </label>
          {userLocation && (
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={sortByRoute}
                onChange={(e) => setSortByRoute(e.target.checked)}
                className="rounded border-white/30 bg-slate-900 text-emerald-500"
              />
              Sort by optimized route
            </label>
          )}
        </div>
      </motion.div>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {filtered.map((h, idx) => (
          <motion.article
            key={h.id}
            layout
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            whileHover={{
              scale: 1.02,
              y: -4,
              transition: { type: "spring", stiffness: 320, damping: 22 },
            }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ delay: idx * 0.05, duration: 0.45 }}
            className="glass group relative overflow-hidden rounded-3xl p-5 md:p-6"
          >
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-sky-500/10 via-transparent to-rose-500/10 opacity-0 transition group-hover:opacity-100" />
            <div className="relative flex items-start justify-between gap-3">
              <div>
                {userLocation && sortByRoute && idx < 3 && (
                  <span className="mb-1 inline-block rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-300">
                    Route #{idx + 1}
                  </span>
                )}
                <h3 className="font-display text-lg font-semibold text-white md:text-xl">
                  {h.hospital_name}
                </h3>
                <p className="mt-1 text-xs font-medium uppercase tracking-wide text-slate-400">
                  {h.city} · {h.specialization}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="rounded-full bg-amber-400/15 px-2.5 py-1 text-xs font-semibold text-amber-200">
                  ★ {h.rating.toFixed(1)}
                </span>
                {h.distanceKm != null && (
                  <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-200">
                    {formatDistance(h.distanceKm)} · {formatEta(h.etaMinutes)}
                  </span>
                )}
              </div>
            </div>
            <dl className="relative mt-4 grid grid-cols-3 gap-3 text-center text-[11px] text-slate-400 md:text-xs">
              <div className="rounded-2xl border border-white/10 bg-slate-950/50 py-2">
                <dt className="text-[10px] uppercase tracking-wide text-slate-500">Beds</dt>
                <dd className="mt-1 font-display text-base font-bold text-emerald-300">
                  {h.available_beds}
                </dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-950/50 py-2">
                <dt className="text-[10px] uppercase tracking-wide text-slate-500">Ambulances</dt>
                <dd className="mt-1 font-display text-base font-bold text-sky-300">
                  {h.ambulances_available ?? "—"}
                </dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-950/50 py-2">
                <dt className="text-[10px] uppercase tracking-wide text-slate-500">Specialists</dt>
                <dd className="mt-1 font-display text-base font-bold text-indigo-300">
                  {h.specialists_on_call ?? "—"}
                </dd>
              </div>
            </dl>
            <div className="relative mt-4 flex flex-wrap gap-2 text-[11px]">
              <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2 py-1 font-medium text-emerald-200">
                {userLocation ? "GPS route active" : "GPS routing ready"}
              </span>
              <span className="rounded-full border border-sky-400/30 bg-sky-500/10 px-2 py-1 font-medium text-sky-100">
                {h.timings}
              </span>
              {h.routeScore != null && (
                <span className="rounded-full border border-indigo-400/30 bg-indigo-500/10 px-2 py-1 font-medium text-indigo-200">
                  Score {h.routeScore.toFixed(1)}
                </span>
              )}
            </div>
            {userLocation && h.latitude != null && (
              <a
                href={getGoogleDirectionsUrl(
                  userLocation.lat,
                  userLocation.lng,
                  h.latitude,
                  h.longitude
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="relative mt-4 block w-full rounded-xl bg-gradient-to-r from-rose-600 to-rose-500 py-2 text-center text-xs font-semibold text-white"
              >
                Get optimized directions
              </a>
            )}
          </motion.article>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="mt-6 text-center text-sm text-slate-400">
          No facilities match these filters — widen bed threshold or clear ambulance
          requirement.
        </p>
      )}
    </section>
  );
}
