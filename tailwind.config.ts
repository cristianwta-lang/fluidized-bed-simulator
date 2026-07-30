import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        // Studio ground — the only neutral in the system
        ground: {
          950: "#070a0e", // deepest shadow under the reactor
          900: "#0a0d12", // the page ground
          800: "#10141b", // panel ground
          700: "#161b24", // raised panel
          600: "#1f2630", // control rail
          500: "#2a323e"  // hairline rules, dividers
        },
        // Hairline rules, axis ticks, body type
        ink: {
          100: "#e6ecf2", // primary readout
          200: "#b8c2cc", // body
          300: "#7d8893", // secondary
          400: "#525c66", // tertiary, axis
          500: "#363e47"  // hairline
        },
        // Single accent: live value
        cyan: {
          400: "#3dd9eb",
          500: "#00bcd4",
          600: "#0093a8"
        },
        // Single accent: setpoint / target
        amber: {
          400: "#ffb84d",
          500: "#f59f0a"
        },
        // Reserved for operating limits and regime warnings
        red: {
          400: "#ff5b6e",
          500: "#ef3d52"
        }
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
        display: ["var(--font-display)", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      letterSpacing: {
        tightest: "-0.04em"
      }
    }
  },
  plugins: []
};

export default config;
