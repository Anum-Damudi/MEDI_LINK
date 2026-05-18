/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Outfit'", "system-ui", "sans-serif"],
        body: ["'DM Sans'", "system-ui", "sans-serif"],
      },
      colors: {
        medical: {
          red: "#E11D48",
          blue: "#0EA5E9",
          navy: "#0F172A",
          ice: "#E0F2FE",
        },
      },
      backgroundImage: {
        "grid-fade":
          "linear-gradient(to bottom, transparent, rgb(15 23 42)), radial-gradient(circle at 1px 1px, rgba(148,163,184,0.12) 1px, transparent 0)",
        "hero-glow":
          "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(14,165,233,0.35), transparent), radial-gradient(ellipse 60% 40% at 100% 0%, rgba(225,29,72,0.2), transparent)",
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        "float-delayed": "float 7s ease-in-out infinite 1s",
        "pulse-ring": "pulse-ring 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        ecg: "ecg 1.2s ease-in-out infinite",
        "ambulance-road": "ambulance-road 8s linear infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0) rotate(0deg)" },
          "50%": { transform: "translateY(-12px) rotate(1deg)" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(1)", opacity: "0.6" },
          "100%": { transform: "scale(1.4)", opacity: "0" },
        },
        ecg: {
          "0%, 100%": { strokeDashoffset: "0" },
          "50%": { strokeDashoffset: "40" },
        },
        "ambulance-road": {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(400%)" },
        },
      },
      boxShadow: {
        glass: "0 8px 32px rgba(15, 23, 42, 0.12), inset 0 1px 0 rgba(255,255,255,0.15)",
        glow: "0 0 40px rgba(14, 165, 233, 0.35)",
      },
    },
  },
  plugins: [],
};
