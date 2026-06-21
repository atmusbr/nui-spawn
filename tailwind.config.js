/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Manrope",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
          '"Apple Color Emoji"',
          '"Segoe UI Emoji"',
          '"Segoe UI Symbol"',
          '"Noto Color Emoji"',
        ],
      },
      // Cores de tema como string `rgb(var(--x))` SEM <alpha-value>: o parseColor
      // do Tailwind não consegue ler o var(), então a utility base sai limpa
      // (`rgb(var(--main))`) sem a maquinaria --tw-*-opacity — idêntico aos bundles
      // originais. Modificadores (`bg-from/40`) ainda funcionam via parse "loose".
      colors: {
        main: "rgb(var(--main))",
        mainText: "rgb(var(--mainText))",
        mainHover: "rgb(var(--mainHover))",
        from: "rgb(var(--from))",
        to: "rgb(var(--to))",
        "accept-letter": "rgb(var(--accept-letter))",
        "accept-background": "rgb(var(--accept-background))",
        "accept-backgroundHover": "rgb(var(--accept-backgroundHover))",
        "reject-letter": "rgb(var(--reject-letter))",
        "reject-background": "rgb(var(--reject-background))",
        "reject-backgroundHover": "rgb(var(--reject-backgroundHover))",
      },
      backgroundImage: {
        // Gradientes laterais (borda esquerda/direita) — característicos do spawn.
        default:
          "linear-gradient(to right, rgb(var(--from) / var(--tw-bg-opacity, 0.9)), rgb(var(--to) / 0) 30%)",
        "default-full":
          "linear-gradient(to right, rgb(var(--from) / var(--tw-bg-opacity, 0.9)), rgb(var(--to) / 0.9))",
        "default-inverted":
          "linear-gradient(to left, rgb(var(--from) / var(--tw-bg-opacity, 0.9)), rgb(var(--to) / 0) 30%)",
        "shadow-circle":
          "radial-gradient(circle, rgb(var(--main)), rgb(var(--main) / 0) 75%)",
        "shadow-circle-grayscale":
          "radial-gradient(circle, rgb(200 200 200), rgb(200 200 200 / 0) 75%)",
      },
      keyframes: {
        dash: {
          "0%": { strokeDasharray: "1, 200", strokeDashoffset: "0" },
          "50%": { strokeDasharray: "89, 200", strokeDashoffset: "-35" },
          "100%": { strokeDasharray: "89, 200", strokeDashoffset: "-124" },
        },
        progress: {
          "0%": { width: "100%" },
          "100%": { width: "0%" },
        },
        rotate: {
          "100%": { transform: "rotate(360deg)" },
        },
      },
      animation: {
        dash: "dash 1.75s ease-in-out infinite",
        progress: "progress var(--timeout, 5s) linear",
        rotate: "rotate 1.5s linear infinite",
      },
    },
  },
  plugins: [],
};
