/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        void: "#050505",
        charcoal: {
          DEFAULT: "#111111",
          800: "#161616",
          700: "#1E1E1E",
          600: "#2A2A2A",
        },
        bone: "#EDE9E3",
        ember: {
          DEFAULT: "#E52525",
          dim: "#7A1212",
        },
      },
      fontFamily: {
        display: ['"Bebas Neue"', "Oswald", "Impact", "sans-serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      letterSpacing: {
        tech: "0.22em",
      },
      keyframes: {
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.2" },
        },
        flow: {
          to: { strokeDashoffset: "-36" },
        },
      },
      animation: {
        blink: "blink 1.6s steps(2, start) infinite",
        flow: "flow 2.4s linear infinite",
      },
    },
  },
  plugins: [],
};
