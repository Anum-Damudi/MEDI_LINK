import { useEffect, useRef, useMemo } from "react";
import { motion } from "framer-motion";
import "leaflet/dist/leaflet.css";
import "../medilink/locator.css";
import { mountMediLinkLocator } from "../medilink/locator.js";
import { toMediLinkHospital } from "../utils/geo.js";

/**
 * Embeds MediLink locator using the same hospital network + shared GPS from the platform.
 */
export function MediLinkLocator({ id = "medilink", hospitals = [], userLocation }) {
  const rootRef = useRef(null);

  const mediLinkHospitals = useMemo(
    () =>
      hospitals
        .filter((h) => (h.latitude ?? h.lat) != null && (h.longitude ?? h.lng) != null)
        .map(toMediLinkHospital),
    [hospitals]
  );

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    const api = mountMediLinkLocator(el, {
      hospitals: mediLinkHospitals,
      userPosition: userLocation,
    });
    return () => api.destroy();
  }, [mediLinkHospitals, userLocation]);

  return (
    <section id={id} className="mx-auto max-w-6xl px-4 py-12 md:px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        className="mb-6 max-w-2xl"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-300">
          MediLink module
        </p>
        <h2 className="mt-2 font-display text-2xl font-bold text-white md:text-3xl">
          Live nearby locator
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Your standalone MediLink experience (OpenStreetMap, filters, directions) is
          wired in below — same behavior as{" "}
          <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-sky-200">
            Documents/index.html
          </code>{" "}
          +{" "}
          <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-sky-200">
            script.js
          </code>{" "}
          +{" "}
          <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-sky-200">
            style.css
          </code>
          .
        </p>
      </motion.div>

      <div ref={rootRef} className="medilink-locator">
        <header className="app-header">
          <div className="brand">
            <span className="brand-icon" aria-hidden="true">
              +
            </span>
            <div className="brand-text">
              <h1>MediLink</h1>
              <p className="tagline">Nearby Emergency Services Locator</p>
            </div>
          </div>
        </header>

        <main className="app-main">
          <section
            data-ml-panel="loading"
            className="status-panel loading-panel"
            aria-live="polite"
          >
            <div className="spinner" aria-hidden="true" />
            <p>Requesting your location…</p>
            <p className="status-hint">Please allow location access when prompted.</p>
          </section>

          <section
            data-ml-panel="error"
            className="status-panel error-panel hidden"
            aria-live="assertive"
          >
            <div className="error-icon" aria-hidden="true">
              !
            </div>
            <h2 data-ml="error-title">Location unavailable</h2>
            <p data-ml="error-message">We could not access your location.</p>
            <button type="button" data-ml="retry" className="btn btn-primary">
              Try again
            </button>
          </section>

          <section data-ml-panel="locator" className="locator-app hidden">
            <aside className="sidebar" aria-label="Hospital list and filters">
              <div className="sidebar-header">
                <h2>Nearby Hospitals</h2>
                <p data-ml="user-location" className="location-summary" />
              </div>

              <div className="filters" role="group" aria-label="Filter hospitals by facility">
                <h3>Filter by facility</h3>
                <label className="filter-chip">
                  <input type="checkbox" data-filter="icu" />
                  <span>ICU Available</span>
                </label>
                <label className="filter-chip">
                  <input type="checkbox" data-filter="blood_bank" />
                  <span>Blood Bank</span>
                </label>
                <label className="filter-chip">
                  <input type="checkbox" data-filter="emergency_care" />
                  <span>Emergency Care</span>
                </label>
                <button type="button" data-ml="clear-filters" className="btn btn-ghost btn-sm">
                  Clear filters
                </button>
              </div>

              <p data-ml="results-count" className="results-count" aria-live="polite" />

              <ul data-ml="hospital-list" className="hospital-list" role="list" />
            </aside>

            <div className="map-wrapper">
              <div data-ml="map" className="map" role="application" aria-label="Hospital map" />
              <div className="map-legend" aria-hidden="true">
                <span className="legend-item legend-user">
                  <span className="dot dot-blue" /> You are here
                </span>
                <span className="legend-item legend-hospital">
                  <span className="dot dot-red" /> Emergency hospital
                </span>
              </div>
            </div>
          </section>
        </main>

        <footer className="app-footer">
          <p>MediLink Hackathon Demo — OpenStreetMap &amp; Leaflet.js</p>
        </footer>
      </div>
    </section>
  );
}
