import { useMemo } from "react";
import { motion } from "framer-motion";
import { facilities, FACILITY_LABELS } from "../data/facilities.js";
import {
  formatDistance,
  formatEta,
  getGoogleDirectionsUrl,
  rankFacilitiesByDistance,
} from "../utils/geo.js";

export function NearbyFacilities({ userLocation, hospitals, id = "facilities" }) {
  const ranked = useMemo(() => {
    if (!userLocation) return facilities.slice(0, 6);
    return rankFacilitiesByDistance(
      facilities,
      userLocation.lat,
      userLocation.lng
    ).slice(0, 6);
  }, [userLocation]);

  const hospitalName = (id) =>
    hospitals.find((h) => h.id === id)?.hospital_name ?? "Network hospital";

  return (
    <section id={id} className="mx-auto max-w-6xl px-4 py-16 md:px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        className="mb-8 max-w-2xl"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-300">
          Nearby mesh
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold text-white md:text-4xl">
          Emergency facilities near you
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Pharmacies, blood banks, and diagnostics ranked by distance from your GPS
          position and linked to the nearest hospital node.
        </p>
      </motion.div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {ranked.map((f, i) => (
          <motion.article
            key={f.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
            className="glass rounded-2xl p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-sky-200">
                  {FACILITY_LABELS[f.type] ?? f.type}
                </span>
                <h3 className="mt-2 font-display text-base font-semibold text-white">
                  {f.name}
                </h3>
                <p className="mt-1 text-xs text-slate-400">{f.city}</p>
              </div>
              {f.distanceKm != null && (
                <span className="rounded-full bg-emerald-500/15 px-2 py-1 text-xs font-semibold text-emerald-300">
                  {formatDistance(f.distanceKm)}
                </span>
              )}
            </div>
            <p className="mt-3 text-[11px] text-slate-500">
              Linked · {hospitalName(f.linked_hospital_id)}
            </p>
            <p className="mt-1 text-xs text-slate-400">{f.hours}</p>
            {userLocation && f.distanceKm != null && (
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="text-[11px] text-slate-400">
                  ETA {formatEta(f.etaMinutes)}
                </span>
                <a
                  href={getGoogleDirectionsUrl(
                    userLocation.lat,
                    userLocation.lng,
                    f.latitude,
                    f.longitude
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-semibold text-sky-300 hover:text-sky-200"
                >
                  Get directions →
                </a>
              </div>
            )}
          </motion.article>
        ))}
      </div>
    </section>
  );
}
