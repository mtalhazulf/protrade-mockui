/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef6ff",
          100: "#d9eaff",
          200: "#bcd9ff",
          300: "#8ec0ff",
          400: "#599cff",
          500: "#2f78ff",
          600: "#1a5af5",
          700: "#1647dc",
          800: "#173db1",
          900: "#19388c",
        },
        ink: {
          50: "#f7f8fa",
          100: "#eef0f4",
          200: "#dde2ea",
          300: "#c2cad6",
          400: "#8a95a6",
          500: "#5b6674",
          600: "#3f4856",
          700: "#2b3340",
          800: "#1a2230",
          900: "#0f1622",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(15,22,34,0.04), 0 4px 14px rgba(15,22,34,0.06)",
      },
    },
  },
  plugins: [],
};
