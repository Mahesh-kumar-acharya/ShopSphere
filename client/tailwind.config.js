/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ['"Playfair Display"', "Georgia", "serif"],
      },
      colors: {
        brand: {
          50: "#f5f7fa",
          100: "#e9eef5",
          200: "#cdd9e8",
          300: "#a2bcd6",
          400: "#6f97bf",
          500: "#4d7cab",
          600: "#3a628d",
          700: "#304f72",
          800: "#2b435f",
          900: "#273a50",
          950: "#1a2634",
        },
        accent: { 400: "#d9a648", 500: "#c9922f", 600: "#a87722" },
      },
      boxShadow: {
        card: "0 1px 3px rgba(26,38,52,0.08), 0 4px 16px rgba(26,38,52,0.06)",
        hover: "0 4px 8px rgba(26,38,52,0.10), 0 8px 28px rgba(26,38,52,0.10)",
      },
    },
  },
  plugins: [],
};
