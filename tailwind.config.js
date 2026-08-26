/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: "#E31E24",
        "primary-hover": "#c01a20",
        secondary: "#0066B3",
        accent: "#FFD100",
        sky: "#1BB3E8",
        navy: "#0d1a2e",
        background: "#f5f8ff",
        foreground: "#0d1a2e",
        card: "#ffffff",
        muted: "#e8edf5",
        "muted-foreground": "#5a6a80",
        border: "rgba(0, 102, 179, 0.15)",
        "input-background": "#eef3fb",
        pandai: "#1BB3E8",
        sehat: "#FFD100",
        xpress: "#0066B3",
        bunda: "#E31E24",
      },
      borderRadius: {
        DEFAULT: "1rem",
        sm: "0.5rem",
        md: "0.75rem",
        lg: "1rem",
        xl: "1.5rem",
        "2xl": "1.5rem",
        "3xl": "2rem",
        full: "9999px",
      },
      fontFamily: {
        display: ["Poppins", "sans-serif"],
        sans: ["Plus Jakarta Sans", "sans-serif"],
      },
      maxWidth: {
        "container-max": "1280px",
      },
      spacing: {
        md: "24px",
        xl: "80px",
        xs: "4px",
        lg: "48px",
        base: "8px",
        sm: "12px",
      },
    },
  },
  plugins: [],
};
