import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "Liberation Mono", "monospace"],
      },
      colors: {
        hud: {
          bg: "#111518",
          panel: "#191f24",
          panelAlt: "#20272e",
          border: "#323c46",
          text: "#e6edf3",
          muted: "#8b98a5",
          accent: "#e5a00d",
          ok: "#3fb950",
          warn: "#d29922",
          danger: "#f85149",
          water: "#38bdf8",
          elec: "#facc15",
        },
      },
    },
  },
  plugins: [],
};

export default config;
