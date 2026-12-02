import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#26352D",
        forest: "#245B45",
        "forest-dark": "#173D30",
        mint: "#EAF3EC",
        cream: "#FAF8F1"
      },
      boxShadow: {
        soft: "0 16px 50px rgba(23, 61, 48, 0.08)"
      }
    }
  },
  plugins: []
} satisfies Config;
