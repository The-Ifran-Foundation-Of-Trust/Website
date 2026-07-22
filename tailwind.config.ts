import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        primary: {
          DEFAULT: "#059669",
          50: "#ecfdf5",
          100: "#d1fae5",
          200: "#a7f3d0",
          300: "#6ee7b7",
          400: "#34d399",
          500: "#10b981",
          600: "#059669",
          700: "#047857",
          800: "#065f46",
          900: "#064e3b",
          foreground: "#ffffff",
        },
        accent: {
          DEFAULT: "#84cc16",
          50: "#f7fee7",
          100: "#ecfccb",
          200: "#d9f99d",
          300: "#bef264",
          400: "#a3e635",
          500: "#84cc16",
          600: "#65a30d",
        },
        card: {
          DEFAULT: "#ffffff",
          foreground: "#1a1a1a",
        },
        muted: {
          DEFAULT: "#f5f5f5",
          foreground: "#737373",
        },
        border: "#e5e5e5",
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
        "4xl": "2rem",
      },
      boxShadow: {
        glass: "0 8px 32px -8px rgba(0, 0, 0, 0.05)",
        "glass-lg": "0 16px 48px -12px rgba(0, 0, 0, 0.08)",
        "btn-hover": "0 4px 16px -2px rgba(5, 150, 105, 0.3)",
      },
      animation: {
        "blob-float": "blobFloat 20s ease-in-out infinite",
        "blob-float-slow": "blobFloat 30s ease-in-out infinite",
        "fade-in": "fadeIn 0.5s ease-out forwards",
        "gradient": "gradient 4s ease infinite",
      },
      keyframes: {
        blobFloat: {
          "0%, 100%": {
            transform: "translate(0, 0) scale(1) rotate(0deg)",
            opacity: "0.3",
          },
          "33%": {
            transform: "translate(30px, -30px) scale(1.05) rotate(5deg)",
            opacity: "0.4",
          },
          "66%": {
            transform: "translate(-20px, 20px) scale(0.95) rotate(-3deg)",
            opacity: "0.25",
          },
        },
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        gradient: {
          "0%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
          "100%": { backgroundPosition: "0% 50%" },
        }
      },
    },
  },
  plugins: [],
};
export default config;
