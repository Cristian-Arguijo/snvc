// tailwind.config.ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Sora", "sans-serif"],
        body: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      colors: {
        // Teal primario (#00B1DB) — color de marca del Figma
        primary: {
          50: "#E6FAFE",
          100: "#C2F2FC",
          200: "#85E5F8",
          300: "#47D8F5",
          400: "#1EC9EE",
          500: "#10B6DD",
          600: "#00B1DB",
          700: "#0090B6",
          800: "#007290",
          900: "#00546B",
          DEFAULT: "#00B1DB",
        },
        secondary: {
          50: "#E5FBEE",
          100: "#B7F4C7",
          200: "#7CE99B",
          300: "#41DD6F",
          400: "#1ACF50",
          500: "#00E545",
          600: "#00C73D",
          700: "#00A933",
          800: "#008B29",
          900: "#006D1F",
          DEFAULT: "#00E545",
        },
        accent: {
          50: "#FFF8E5",
          100: "#FFE9B3",
          200: "#FFD980",
          300: "#FFC94D",
          400: "#FFB81A",
          500: "#FFAE00",
          600: "#E69500",
          700: "#B37700",
          800: "#805900",
          900: "#4D3500",
          DEFAULT: "#FFAE00",
        },
        danger: {
          50: "#FFE5E5",
          100: "#FFB3B3",
          200: "#FF8080",
          300: "#FF4D4D",
          400: "#FF1A1A",
          500: "#FF0000",
          600: "#DB473C",
          700: "#B7382F",
          800: "#932922",
          900: "#6F1B15",
          DEFAULT: "#FF0000",
        },
        // Grises del Figma
        neutral: {
          50: "#FFFFFF",
          100: "#F7F7F7",
          200: "#EDEDED",
          300: "#D9D9D9",
          400: "#AEB0B2",
          500: "#949699",
          600: "#757575",
          700: "#404040",
          800: "#1E1E1E",
          900: "#1A1A1A",
        },
        // Tinte cyan para fondos de chips activos
        tint: {
          cyan: "#CDF5FF",
          red: "#FFC3C3",
          green: "#CDF5DC",
          amber: "#FFF4D6",
        },
        // Colores para KPIs multicolor
        kpi: {
          pending: "#FFAE00",
          verified: "#00E545",
          rejected: "#FF0000",
          brand: "#10B6DD",
        },
      },
      borderRadius: {
        none: "0",
        sm: "4px",
        DEFAULT: "6px",
        md: "8px",
        lg: "12px",
        xl: "16px",
        "2xl": "25px",
      },
      boxShadow: {
        none: "none",
        xs: "0 1px 0 0 rgb(0 0 0 / 0.04)",
        sm: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        DEFAULT: "0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.04)",
        md: "0 4px 6px -1px rgb(0 0 0 / 0.06), 0 2px 4px -2px rgb(0 0 0 / 0.04)",
        figma: "4px 4px 4px 0px rgba(148, 150, 153, 0.25)",
        focus: "0 0 0 3px rgb(0 177 219 / 0.2)",
      },
      fontSize: {
        xs: ["0.75rem", { lineHeight: "1rem" }],
        sm: ["0.875rem", { lineHeight: "1.25rem" }],
        base: ["1rem", { lineHeight: "1.5rem" }],
        lg: ["1.125rem", { lineHeight: "1.75rem" }],
        xl: ["1.25rem", { lineHeight: "1.75rem" }],
        "2xl": ["1.5rem", { lineHeight: "2rem" }],
        "3xl": ["1.875rem", { lineHeight: "2.25rem" }],
        "4xl": ["2.25rem", { lineHeight: "2.5rem" }],
        kpi: ["4rem", { lineHeight: "1" }],
      },
    },
  },
  plugins: [],
};

export default config;
