import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["Archivo", "system-ui", "sans-serif"] },
      colors: {
        page: "var(--page)",
        paper: "var(--paper)",
        mist: "var(--mist)",
        ink: "var(--ink)",
        dim: "var(--dim)",
        disc: "var(--disc)",
        sac: "var(--sac)",
        root: "var(--root)",
        bone: "var(--bone)",
      },
    },
  },
  plugins: [],
} satisfies Config;
