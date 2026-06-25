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
        // Semantic tokens (mapped onto the palette below).
        // Accent identity: periwinkle (primary) + apricot-cream (warm highlight).
        canvas: "#f3f1f2", // taupe-grey-50
        ink: "#1c1718", // taupe-grey-900
        muted: "#6f5d61", // taupe-grey-600
        line: "#d1c7c9", // taupe-grey-200
        lime: "#fbce9d", // apricot-cream-200 — light warm accent fill
        "lime-strong": "#f89c3a", // apricot-cream-400 — stronger highlight
        moss: "#484686", // periwinkle-600 — primary accent
        "taupe-grey": {
          50: "#f3f1f2",
          100: "#e8e3e4",
          200: "#d1c7c9",
          300: "#b9acaf",
          400: "#a29094",
          500: "#8b7479",
          600: "#6f5d61",
          700: "#534649",
          800: "#382e30",
          900: "#1c1718",
          950: "#131011",
        },
        periwinkle: {
          50: "#efeef6",
          100: "#dedeed",
          200: "#bdbcdc",
          300: "#9c9bca",
          400: "#7b79b9",
          500: "#5b58a7",
          600: "#484686",
          700: "#363564",
          800: "#242343",
          900: "#121221",
          950: "#0d0c17",
        },
        glaucous: {
          50: "#eef0f7",
          100: "#dde1ee",
          200: "#bbc3dd",
          300: "#98a5cd",
          400: "#7688bc",
          500: "#546aab",
          600: "#435589",
          700: "#323f67",
          800: "#222a44",
          900: "#111522",
          950: "#0c0f18",
        },
        salmon: {
          50: "#fcede9",
          100: "#f8dad3",
          200: "#f1b6a7",
          300: "#ea917b",
          400: "#e36c4f",
          500: "#dd4822",
          600: "#b0391c",
          700: "#842b15",
          800: "#581d0e",
          900: "#2c0e07",
          950: "#1f0a05",
        },
        "apricot-cream": {
          50: "#fef3e6",
          100: "#fde6ce",
          200: "#fbce9d",
          300: "#fab56b",
          400: "#f89c3a",
          500: "#f68309",
          600: "#c56907",
          700: "#944f05",
          800: "#623504",
          900: "#311a02",
          950: "#221201",
        },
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
        sans: ["var(--font-grotesk)", "Space Grotesk", "ui-sans-serif", "system-ui"],
        accent: ["var(--font-serif)", "Instrument Serif", "ui-serif", "Georgia", "serif"],
        serif: ["var(--font-serif)", "Instrument Serif", "ui-serif", "Georgia", "serif"],
        grotesk: ["var(--font-grotesk)", "Space Grotesk", "ui-sans-serif", "system-ui"],
      },
    },
  },
  plugins: [forms],
};

export default config;
