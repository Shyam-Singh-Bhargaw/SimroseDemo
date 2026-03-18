/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: "#CB202D", dark: "#A0151F", light: "#E8404D" },
        gold: { DEFAULT: "#C9A84C", light: "#E2C97E" },
        navy: { DEFAULT: "#0F1117", card: "#1E2130", border: "#2D3148" },
        surface: { DEFAULT: "#252840", muted: "#353952" },
      },
      fontFamily: {
        sans: ["DM Sans", "system-ui", "sans-serif"],
        display: ["Playfair Display", "serif"],
      },
    },
  },
  plugins: [],
}
