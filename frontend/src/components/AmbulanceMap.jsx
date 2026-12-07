import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  fetchDrivingRoute,
  formatDistance,
  formatEta,
  getGoogleDirectionsUrl,
  hospitalCoords,
} from "../utils/geo.js";

function createIcon(type) {
  const isUser = type === "user";
  const bg = isUser ? "#2563eb" : "#dc2626";
  const label = isUser ? "📍" : "+";
  const size = isUser ? 36 : 32;
  return L.divIcon({
    className: "",
    html: `<div style="display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${bg};border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.35)"><span style="transform:rotate(45deg);font-size:14px">${label}</span></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
  });
}

export function AmbulanceMap({
  id = "map",
  userLocation,
  rankedHospitals = [],
  geoStatus,
  onRequestLocation,
}) {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const routeLayer = useRef(null);
  const markersRef = useRef([]);
  const [selectedId, setSelectedId] = useState(null);
  const [routeInfo, setRouteInfo] = useState(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState(null);

  const routable = rankedHospitals.filter((h) => hospitalCoords(h));
  const selected =
    routable.find((h) => h.id === selectedId) ?? routable[0] ?? null;

  useEffect(() => {
    if (!selected && routable[0]) setSelectedId(routable[0].id);
  }, [routable, selected]);

  useEffect(() => {
    if (!mapRef.current || !userLocation) return undefined;

    if (mapInstance.current) {
      mapInstance.current.remove();
      mapInstance.current = null;
      markersRef.current = [];
    }

    const map = L.map(mapRef.current, {
      center: [userLocation.lat, userLocation.lng],
      zoom: 13,
      scrollWheelZoom: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>',
      maxZoom: 18,
    }).addTo(map);

    const userMarker = L.marker([userLocation.lat, userLocation.lng], {
      icon: createIcon("user"),
    })
      .addTo(map)
      .bindPopup("<strong>You are here</strong>");

    markersRef.current.push(userMarker);

    routable.slice(0, 8).forEach((h) => {
      const c = hospitalCoords(h);
      if (!c) return;
      const m = L.marker([c.lat, c.lng], { icon: createIcon("hospital") })
        .addTo(map)
        .bindPopup(
          `<strong>${h.hospital_name}</strong><br>${formatDistance(h.distanceKm)} · ETA ${formatEta(h.etaMinutes)}`
        );
      m.on("click", () => setSelectedId(h.id));
      markersRef.current.push(m);
    });

    mapInstance.current = map;
    setTimeout(() => map.invalidateSize(), 150);

    return () => {
      map.remove();
      mapInstance.current = null;
      markersRef.current = [];
    };
  }, [userLocation, rankedHospitals]);

  useEffect(() => {
    if (!mapInstance.current || !userLocation || !selected) return undefined;

    const coords = hospitalCoords(selected);
    if (!coords) return undefined;

    let cancelled = false;
    setRouteLoading(true);
    setRouteError(null);

    fetchDrivingRoute(userLocation.lat, userLocation.lng, coords.lat, coords.lng)
      .then((route) => {
        if (cancelled || !mapInstance.current) return;

        if (routeLayer.current) {
          mapInstance.current.removeLayer(routeLayer.current);
        }

        routeLayer.current = L.polyline(route.coordinates, {
          color: "#38bdf8",
          weight: 5,
          opacity: 0.85,
          dashArray: "8 10",
        }).addTo(mapInstance.current);

        mapInstance.current.fitBounds(routeLayer.current.getBounds(), {
          padding: [48, 48],
        });

        setRouteInfo({
          distanceKm: route.distanceKm,
          durationMinutes: route.durationMinutes,
          hospital: selected,
        });
      })
      .catch(() => {
        if (!cancelled) {
          setRouteError("Could not load optimized route — showing straight-line estimate.");
          setRouteInfo({
            distanceKm: selected.distanceKm,
            durationMinutes: selected.etaMinutes,
            hospital: selected,
          });
        }
      })
      .finally(() => {
        if (!cancelled) setRouteLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [userLocation, selected]);

  return (
    <section id={id} className="mx-auto max-w-6xl px-4 py-16 md:px-6">
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        className="mb-8 max-w-2xl"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-300">
          Route optimization
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold text-white md:text-4xl">
          Optimized hospital routing map
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          GPS position + OSRM driving geometry — select a hospital to preview the
          fastest emergency route from your location.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 26 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="glass overflow-hidden rounded-[2rem] border border-white/10"
      >
        {!userLocation ? (
          <div className="flex flex-col items-center justify-center gap-4 px-6 py-20 text-center">
            <p className="text-sm text-slate-300">
              {geoStatus === "loading"
                ? "Waiting for GPS fix…"
                : "Enable geolocation to display optimized routes to nearby hospitals."}
            </p>
            {geoStatus !== "loading" && (
              <button
                type="button"
                onClick={onRequestLocation}
                className="rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white"
              >
                Use my location
              </button>
            )}
          </div>
        ) : (
          <div className="grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.85fr)]">
            <div className="relative min-h-[320px] border-b border-white/10 lg:min-h-[440px] lg:border-b-0 lg:border-r">
              <div ref={mapRef} className="absolute inset-0 z-0 h-full w-full" />
              <div className="pointer-events-none absolute bottom-3 left-3 z-[500] rounded-lg bg-slate-950/80 px-3 py-2 text-[11px] text-slate-300">
                <span className="text-blue-400">●</span> You ·{" "}
                <span className="text-rose-400">●</span> Hospital
              </div>
            </div>

            <div className="space-y-4 p-5 md:p-6">
              <label className="block text-xs font-medium text-slate-400">
                Optimized destination
                <select
                  value={selected?.id ?? ""}
                  onChange={(e) => setSelectedId(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white outline-none focus:border-sky-400/60"
                >
                  {routable.map((h, idx) => (
                    <option key={h.id} value={h.id}>
                      #{idx + 1} · {h.hospital_name} ({formatDistance(h.distanceKm)})
                    </option>
                  ))}
                </select>
              </label>

              {routeLoading && (
                <p className="text-xs text-sky-300">Calculating optimized route…</p>
              )}
              {routeError && (
                <p className="text-xs text-amber-300">{routeError}</p>
              )}

              {routeInfo && (
                <>
                  <div>
                    <p className="text-sm font-medium text-white">Driving ETA</p>
                    <p className="mt-1 font-mono text-3xl text-sky-300">
                      {formatEta(routeInfo.durationMinutes)}
                      <span className="ml-2 text-xs font-normal text-slate-500">
                        · {formatDistance(routeInfo.distanceKm)}
                      </span>
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-3">
                      <p className="text-slate-500">Route score</p>
                      <p className="mt-1 font-mono text-base text-emerald-300">
                        {routeInfo.hospital.routeScore?.toFixed(1) ?? "—"}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-3">
                      <p className="text-slate-500">Open beds</p>
                      <p className="mt-1 font-mono text-base text-slate-100">
                        {routeInfo.hospital.available_beds}
                      </p>
                    </div>
                  </div>
                  {selected && (
                    <motion.a
                      href={getGoogleDirectionsUrl(
                        userLocation.lat,
                        userLocation.lng,
                        hospitalCoords(selected).lat,
                        hospitalCoords(selected).lng
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="block w-full rounded-2xl border border-sky-400/40 bg-sky-500/10 py-2.5 text-center text-sm font-semibold text-sky-100"
                    >
                      Launch turn-by-turn navigation
                    </motion.a>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </section>
  );
}
