import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        display: ['"Plus Jakarta Sans"', '"Manrope"', "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"]
      },
      colors: {
        ink: "#101713",
        forest: "#123B2A",
        "forest-dark": "#0D291D",
        emerald: {
          brand: "#16865A"
        },
        mint: "#B8E6C8",
        cream: "#F7F8F3",
        neutral: {
          soft: "#ECEFE9"
        },
        gold: "#D6B36A",
        dark: "#101713"
      },
      boxShadow: {
        soft: "0 16px 50px rgba(16, 23, 19, 0.06)",
        card: "0 1px 3px rgba(16, 23, 19, 0.04), 0 8px 24px rgba(18, 59, 42, 0.04)",
        elevated: "0 24px 64px rgba(16, 23, 19, 0.14)"
      }
    }
  },
  plugins: []
} satisfies Config;
