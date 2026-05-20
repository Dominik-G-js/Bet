import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}", "./prisma/**/*.ts"],
  theme: {
    extend: {
      colors: {
        ink: "#0a0a0b",
        surface: "#141416",
        surfaceRaised: "#1c1c20",
        line: "rgba(255, 255, 255, 0.10)",
        accent: "#c8fa3c",
        win: "#34d399",
        loss: "#f43f5e",
        void: "#71717a",
        muted: "#a1a1aa"
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"]
      }
    }
  },
  plugins: []
};

export default config;
