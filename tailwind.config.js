/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        base: {
          950: "#0a0d0c",
          900: "#111513",
          800: "#181d1b",
          700: "#222826",
          600: "#2e3533",
          500: "#3d4441",
        },
        tactical: {
          900: "#1c2a1f",
          700: "#2f4a32",
          500: "#4b6b4d",
          300: "#7ea07f",
        },
        accent: {
          DEFAULT: "#ff7a1a",
          hover: "#ff9246",
          dim: "#c85d0d",
        },
        ink: {
          DEFAULT: "#e6e6e3",
          muted: "#9aa09d",
          faint: "#5e6461",
        },
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "PingFang SC",
          "Microsoft YaHei",
          "sans-serif",
        ],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(255,122,26,0.35), 0 10px 30px -10px rgba(255,122,26,0.35)",
        panel: "0 1px 0 rgba(255,255,255,0.04) inset, 0 20px 40px -20px rgba(0,0,0,0.6)",
      },
      backgroundImage: {
        "grid-fade":
          "linear-gradient(to bottom, rgba(17,21,19,0) 0%, #0a0d0c 70%)",
      },
    },
  },
  plugins: [],
};
