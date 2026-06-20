import type { Config } from "tailwindcss";
import forms from "@tailwindcss/forms";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#f7f4ee",
        ink: "#181916",
        muted: "#69685f",
        line: "#dfddd6",
        lime: "#dcf7aa",
        "lime-strong": "#b6df67",
        moss: "#35471f",
      },
      boxShadow: {
        card: "0 1px 2px rgba(24,25,22,0.025), 0 8px 24px rgba(24,25,22,0.045)",
        lift: "0 2px 4px rgba(24,25,22,0.035), 0 16px 40px rgba(24,25,22,0.08)",
      },
      borderRadius: {
        "2xl": "1.25rem",
        "3xl": "1.75rem",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "ui-sans-serif", "system-ui"],
        accent: ["var(--font-caveat)", "Caveat", "cursive"],
      },
    },
  },
  plugins: [forms],
};

export default config;
