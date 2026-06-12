/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      // Single source of truth for the portal accent.
      // To switch to the NIC blue government theme, change "DEFAULT" to "#1a4480".
      colors: {
        maroon: {
          DEFAULT: "#7B1818",
          dark: "#5C1212",
          tint: "#7B181810",
        },
      },
    },
  },
  plugins: [],
};
