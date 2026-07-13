/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#10203A",       // primary deep navy
        slate: "#3E5872",     // secondary text
        canvas: "#F6F7FB",    // page background
        panel: "#FFFFFF",     // card background
        signal: "#2FBF9F",    // teal accent - success / AI signal
        amber: "#E8A73B",     // warning / attention accent
        coral: "#E1595F",     // risk / danger accent
        border: "#E3E7EF",
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(16, 32, 58, 0.06), 0 8px 24px -12px rgba(16, 32, 58, 0.12)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};
