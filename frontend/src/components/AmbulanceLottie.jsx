import { useEffect, useState } from "react";
import Lottie from "lottie-react";

const AMBULANCE_LOTTIE =
  "https://assets2.lottiefiles.com/packages/lf20_jcikwtux.json";

export function AmbulanceLottie({ className = "h-44 w-44 md:h-52 md:w-52" }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetch(AMBULANCE_LOTTIE)
      .then((r) => r.json())
      .then((json) => {
        if (!cancelled) setData(json);
      })
      .catch(() => {
        if (!cancelled) setData(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!data) {
    return (
      <div
        className={`${className} flex items-center justify-center rounded-3xl border border-white/10 bg-white/5`}
        aria-hidden
      >
        <div className="h-12 w-12 animate-pulse rounded-2xl bg-gradient-to-br from-sky-400/50 to-rose-500/50" />
      </div>
    );
  }

  return (
    <Lottie
      animationData={data}
      loop
      className={className}
      aria-label="Animated ambulance"
    />
  );
}
