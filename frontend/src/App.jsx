import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Navbar } from "./components/Navbar.jsx";
import { Hero } from "./components/Hero.jsx";
import { AuthPage } from "./components/AuthPage.jsx";
import { EmergencyPopup } from "./components/EmergencyPopup.jsx";
import { LocationBanner } from "./components/LocationBanner.jsx";
import { HospitalDashboard } from "./components/HospitalDashboard.jsx";
import { LiveHospitalsSection } from "./components/LiveHospitalsSection.jsx";
import { AIRecommendation } from "./components/AIRecommendation.jsx";
import { AmbulanceMap } from "./components/AmbulanceMap.jsx";
import { MediLinkLocator } from "./components/MediLinkLocator.jsx";
import { NearbyFacilities } from "./components/NearbyFacilities.jsx";
import { EmergencyContacts } from "./components/EmergencyContacts.jsx";
import { Footer } from "./components/Footer.jsx";
import { FloatingOrbs } from "./components/FloatingOrbs.jsx";
import { ECGLoader } from "./components/ECGLoader.jsx";
import { useGeolocation } from "./hooks/useGeolocation.js";
import { rankHospitalsByRoute } from "./utils/geo.js";
import { hospitals as seedHospitals } from "./data/hospitals.js";

const pageVariants = {
  initial: { opacity: 0, y: 16, filter: "blur(8px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  exit: { opacity: 0, y: -12, filter: "blur(6px)" },
};

export default function App() {
  const [view, setView] = useState("landing");
  const [signedIn, setSignedIn] = useState(false);
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [booting, setBooting] = useState(true);
  const [hospitals, setHospitals] = useState(seedHospitals);

  const geo = useGeolocation({ autoRequest: false });

  useEffect(() => {
    const t = setTimeout(() => setBooting(false), 1600);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (view === "platform" && geo.status === "idle") {
      geo.requestLocation();
    }
  }, [view, geo.status, geo.requestLocation]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/hospitals")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((json) => {
        const data = Array.isArray(json) ? json : json?.data;
        if (cancelled || !Array.isArray(data) || !data.length) return;
        const normalized = data.map((h) => ({
          ...h,
          hospital_name: h.hospital_name ?? h.name,
          available_beds: h.available_beds ?? h.beds ?? 0,
          specialization: h.specialization ?? h.specialty ?? "Multi-Specialty",
          ambulances_available: h.ambulances_available ?? 3,
          specialists_on_call: h.specialists_on_call ?? 6,
        }));
        setHospitals(normalized);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const rankedHospitals = useMemo(() => {
    if (!geo.position) return hospitals;
    return rankHospitalsByRoute(hospitals, geo.position.lat, geo.position.lng);
  }, [hospitals, geo.position]);

  const openEmergency = useCallback(() => setEmergencyOpen(true), []);
  const closeEmergency = useCallback(() => setEmergencyOpen(false), []);

  const scrollTo = useCallback((id) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const handleAuthSuccess = useCallback(() => {
    setSignedIn(true);
    setView("platform");
    requestAnimationFrame(() => scrollTo("dashboard"));
  }, [scrollTo]);

  const handleHome = useCallback(() => {
    if (!signedIn) {
      setView("landing");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [signedIn]);

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <FloatingOrbs />

      <AnimatePresence>
        {booting && (
          <motion.div
            key="boot"
            className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-slate-950/95 backdrop-blur-xl"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
          >
            <ECGLoader label="Calibrating emergency mesh…" />
          </motion.div>
        )}
      </AnimatePresence>

      <Navbar
        onAuth={() => setView("auth")}
        onHome={handleHome}
        signedIn={signedIn}
        onSOS={openEmergency}
        onDashboardScroll={scrollTo}
      />

      <EmergencyPopup open={emergencyOpen} onClose={closeEmergency} />

      <AnimatePresence mode="wait">
        {view === "landing" && (
          <motion.div
            key="landing"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <Hero onAuth={() => setView("auth")} onSOS={openEmergency} />
            <Footer />
          </motion.div>
        )}

        {view === "auth" && (
          <motion.div
            key="auth"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <AuthPage onBack={() => setView("landing")} onSuccess={handleAuthSuccess} />
          </motion.div>
        )}

        {view === "platform" && (
          <motion.main
            key="platform"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="pb-10"
          >
            <section className="border-b border-white/10 bg-gradient-to-b from-slate-950/40 to-transparent px-4 py-10 md:px-6">
              <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 md:flex-row md:items-center">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-300">
                    Active mission
                  </p>
                  <h1 className="mt-2 font-display text-3xl font-bold text-white md:text-4xl">
                    Smart Emergency Healthcare Platform
                  </h1>
                  <p className="mt-2 max-w-xl text-sm text-slate-400">
                    GPS-powered route optimization ranks hospitals and emergency facilities
                    from your live position.
                  </p>
                </div>
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                  className="glass max-w-xs rounded-3xl p-4 text-xs text-slate-300"
                >
                  Floating status deck · incident{" "}
                  <span className="font-mono text-sky-300">#EM‑2048</span> linked to your
                  session with full audit trail.
                </motion.div>
              </div>
            </section>

            <div className="py-6">
              <LocationBanner
                status={geo.status}
                position={geo.position}
                error={geo.error}
                onRequestLocation={geo.requestLocation}
                rankedCount={rankedHospitals.length}
              />
            </div>

            <HospitalDashboard hospitals={hospitals} userLocation={geo.position} />
            <LiveHospitalsSection
              rankedHospitals={rankedHospitals}
              userLocation={geo.position}
            />
            <AIRecommendation
              rankedHospitals={rankedHospitals}
              userLocation={geo.position}
            />
            <AmbulanceMap
              userLocation={geo.position}
              rankedHospitals={rankedHospitals}
              geoStatus={geo.status}
              onRequestLocation={geo.requestLocation}
            />
            <NearbyFacilities userLocation={geo.position} hospitals={hospitals} />
            <MediLinkLocator hospitals={hospitals} userLocation={geo.position} />
            <EmergencyContacts />
            <Footer />
          </motion.main>
        )}
      </AnimatePresence>
    </div>
  );
}
