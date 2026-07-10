/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        base: {
          950: "#020303",
          900: "#070909",
          850: "#0A0D0C",
          800: "#0D1110",
          700: "#131817",
          600: "#1B211F",
        },
        border: {
          subtle: "rgba(0,255,156,0.09)",
          strong: "rgba(0,255,156,0.2)",
        },
        accent: {
          blue: "#FF3D1A",
          "blue-soft": "#FF6A3D",
          cyan: "#00FF9C",
          red: "#FF0A3F",
          amber: "#FFB300",
          teal: "#00E676",
        },
        text: {
          primary: "#E9FFF3",
          secondary: "#8FA79B",
          muted: "#5C726A",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        glass: "0 8px 32px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.03)",
        "glow-blue": "0 0 28px rgba(255,61,26,0.45)",
        "glow-cyan": "0 0 28px rgba(0,255,156,0.35)",
        "glow-red": "0 0 24px rgba(255,10,63,0.45)",
        "glow-teal": "0 0 24px rgba(0,230,118,0.35)",
        "glow-amber": "0 0 24px rgba(255,179,0,0.3)",
      },
      backdropBlur: {
        xs: "2px",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "ping-slow": "ping 2.5s cubic-bezier(0, 0, 0.2, 1) infinite",
        "spin-slow": "spin 12s linear infinite",
        "spin-reverse-slow": "spin-reverse 16s linear infinite",
        float: "float 6s ease-in-out infinite",
        shimmer: "shimmer 2.2s linear infinite",
      },
      keyframes: {
        "spin-reverse": {
          from: { transform: "rotate(360deg)" },
          to: { transform: "rotate(0deg)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-400px 0" },
          "100%": { backgroundPosition: "400px 0" },
        },
      },
    },
  },
  plugins: [],
};
