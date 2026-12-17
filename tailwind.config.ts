import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["Archivo", "system-ui", "sans-serif"] },
      colors: {
        page: "var(--page)",
        panel: "var(--panel)",
        ink: "var(--ink)",
        dim: "var(--dim)",
        film: "var(--film)",
        sac: "var(--sac)",
        sacd: "var(--sacd)",
        hit: "var(--hit)",
      },
    },
  },
  plugins: [],
} satisfies Config;
