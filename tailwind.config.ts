import forms from "@tailwindcss/forms";
import containerQueries from "@tailwindcss/container-queries";
import plugin from "tailwindcss/plugin";

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "primary": {
          DEFAULT: "#004ac6",
          "10": "rgba(0, 74, 198, 0.1)", // For hover:bg-primary/10
        },
        "primary-container": "#2563eb",
        "on-primary": "#ffffff",
        "on-primary-container": "#eeefff",
        "primary-fixed": "#dbe1ff",
        "primary-fixed-dim": "#b4c5ff",
        "on-primary-fixed": "#00174b",
        "on-primary-fixed-variant": "#003ea8",
        "inverse-primary": "#b4c5ff",

        "secondary": "#006c49",
        "secondary-container": "#6cf8bb",
        "on-secondary": "#ffffff",
        "on-secondary-container": "#00714d",
        "secondary-fixed": "#6ffbbe",
        "secondary-fixed-dim": "#4edea3",
        "on-secondary-fixed": "#002113",
        "on-secondary-fixed-variant": "#005236",

        "tertiary": "#784b00",
        "tertiary-container": "#996100",
        "on-tertiary": "#ffffff",
        "on-tertiary-container": "#ffeedd",
        "tertiary-fixed": "#ffddb8",
        "tertiary-fixed-dim": "#ffb95f",
        "on-tertiary-fixed": "#2a1700",
        "on-tertiary-fixed-variant": "#653e00",

        "surface": "#f7f9fb",
        "surface-bright": "#f7f9fb",
        "surface-dim": "#d8dadc",
        "surface-tint": "#0053db",
        "surface-variant": "#e0e3e5",
        "surface-dark": "#1E293B",
        "on-surface": "#191c1e",
        "on-surface-variant": "#434655",
        "inverse-surface": "#2d3133",
        "inverse-on-surface": "#eff1f3",

        "surface-container": "#eceef0",
        "surface-container-low": "#f2f4f6",
        "surface-container-lowest": "#ffffff",
        "surface-container-high": "#e6e8ea",
        "surface-container-highest": "#e0e3e5",

        "background": "#f7f9fb",
        "background-dark": "#0F172A",
        "on-background": "#191c1e",

        "outline": "#737686",
        "outline-variant": "#c3c6d7",

        "error": "#EF4444",
        "error-container": "#ffdad6",
        "on-error": "#ffffff",
        "on-error-container": "#93000a",

        "info": "#3B82F6",
        "heading-gray": "#111827",
        "body-gray": "#374151",
      },
      borderRadius: {
        DEFAULT: "0.25rem",
        lg: "0.5rem",
        xl: "0.75rem",
        "2xl": "1rem",
        full: "9999px",
        input: "10px",
        card: "16px",
      },
      spacing: {
        base: "8px",
        "gutter-mobile": "16px",
        "gutter-desktop": "24px",
        "section-gap": "48px",
        "sidebar-width": "280px",
        "safe-bottom": "env(safe-area-inset-bottom)",
        "container-max": "1280px",
      },
      fontFamily: {
        // The sans-serif fallback is already handled by Tailwind's default
        // config, so we can simplify these definitions.
        hero: ["Inter", "sans-serif"],
        body: ["Inter", "sans-serif"],
        "body-sm": ["Inter", "sans-serif"],
        "body-lg": ["Inter", "sans-serif"],
        "headline-h1": ["Inter", "sans-serif"],
        "headline-h2": ["Inter", "sans-serif"],
        "headline-h3": ["Inter", "sans-serif"],
        "label-caps": ["Inter", "sans-serif"],
        // The monospace fallback is also handled by default.
        code: ["JetBrains Mono", "monospace"],
      },
      fontSize: {
        hero: [
          "32px",
          {
            lineHeight: "1.2",
            letterSpacing: "-0.02em",
            fontWeight: "700",
          },
        ],
        body: [
          "16px",
          {
            lineHeight: "1.5",
            fontWeight: "400",
          },
        ],
        "body-sm": [
          "14px",
          {
            lineHeight: "1.5",
            fontWeight: "400",
          },
        ],
        "body-lg": [
          "18px",
          {
            lineHeight: "1.5",
            fontWeight: "400",
          },
        ],
        "headline-h1": [
          "36px",
          {
            lineHeight: "1.2",
            fontWeight: "700",
          },
        ],
        "headline-h2": [
          "30px",
          {
            lineHeight: "1.2",
            fontWeight: "600",
          },
        ],
        "headline-h3": [
          "24px",
          {
            lineHeight: "1.2",
            fontWeight: "600",
          },
        ],
        "headline-h4": [
          "18px",
          {
            lineHeight: "1.2",
            fontWeight: "600",
          },
        ],
        "label-caps": [
          "12px",
          {
            lineHeight: "1.2",
            letterSpacing: "0.05em",
            fontWeight: "600",
          },
        ],
        code: [
          "14px",
          {
            lineHeight: "1.6",
            fontWeight: "400",
          },
        ],
      },
      height: {
        "input-sm": "44px",
        "input-md": "48px",
        "11": "2.75rem",
      },
      keyframes: {
        pulse: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '.5' },
        },
      },
      animation: {
        pulse: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [
    forms,
    containerQueries,
    plugin(function ({ addBase, addUtilities }) {
      addBase({
        // Base styles for Material Symbols
        ".material-symbols-outlined": {
          fontVariationSettings: "'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24",
        },
        // Scrollbar hiding for Webkit browsers
        "::-webkit-scrollbar": {
          display: "none",
        },
        // Scrollbar hiding for Firefox
        "html": {
          scrollbarWidth: "none",
        },
      });
      addUtilities({
        ".icon-fill": {
          fontVariationSettings: "'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24",
        },
      });
    }),
  ],
};