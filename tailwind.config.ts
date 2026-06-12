import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#f5efe5",
        dusk: "#0f1720",
        panel: "#14202d",
        accent: "#d97706",
        accentSoft: "#f59e0b",
        mist: "#8da1b9",
        line: "rgba(255,255,255,0.08)",
      },
      boxShadow: {
        glow: "0 24px 80px rgba(15, 23, 32, 0.28)",
      },
      backgroundImage: {
        grain:
          "radial-gradient(circle at 20% 20%, rgba(245, 158, 11, 0.16), transparent 30%), radial-gradient(circle at 80% 0%, rgba(96, 165, 250, 0.16), transparent 26%), linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0))",
      },
    },
  },
  plugins: [],
};

export default config;
