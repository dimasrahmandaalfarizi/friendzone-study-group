import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '"Space Grotesk"',
          '"Plus Jakarta Sans"',
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
        hand: ['"Caveat"', '"Patrick Hand"', "cursive"],
        note: ['"Patrick Hand"', '"Caveat"', "cursive"],
        mono: ['"Space Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        primary: {
          DEFAULT: "#FF5D00",
          hover: "#E55300",
          light: "#FF8533",
          soft: "#FFF0E5",
        },
        paper: {
          DEFAULT: "#FAF6EC",
          card: "#FFFFFF",
          grid: "#E5DFCF",
          peach: "#FFF0E5",
          sticky: "#FEF9C3",
        },
        ink: {
          DEFAULT: "#111111",
          muted: "#3F3F46",
        },
        fun: {
          green: {
            DEFAULT: "#4ADE80",
            dark: "#16A34A",
            light: "#86EFAC",
            soft: "#DCFCE7",
          },
          amber: {
            DEFAULT: "#FF5D00",
            dark: "#E55300",
            light: "#FF8533",
            soft: "#FFF0E5",
          },
          coral: {
            DEFAULT: "#FF5D00",
            dark: "#E55300",
            light: "#FF8533",
            soft: "#FFF0E5",
          },
          violet: {
            DEFAULT: "#FF5D00",
            dark: "#E55300",
            light: "#FF8533",
            soft: "#FFF0E5",
          },
          sky: {
            DEFAULT: "#FF5D00",
            dark: "#E55300",
            light: "#FF8533",
            soft: "#FFF0E5",
          },
        },
      },
      borderRadius: {
        "4xl": "1.25rem",
        "5xl": "1.5rem",
      },
      boxShadow: {
        "brutal-xs": "2px 2px 0px 0px #111111",
        "brutal-sm": "3px 3px 0px 0px #111111",
        brutal: "4px 4px 0px 0px #111111",
        "brutal-lg": "6px 6px 0px 0px #111111",
        "brutal-xl": "8px 8px 0px 0px #111111",
        "chunky-green": "4px 4px 0px 0px #111111",
        "chunky-amber": "4px 4px 0px 0px #111111",
        "chunky-violet": "4px 4px 0px 0px #111111",
        "chunky-zinc": "3px 3px 0px 0px #111111",
        "chunky-dark": "4px 4px 0px 0px #111111",
      },
      animation: {
        "bounce-fun": "bounceFun 1.5s infinite",
        wiggle: "wiggle 1s ease-in-out infinite",
      },
      keyframes: {
        bounceFun: {
          "0%, 100%": { transform: "translateY(-6%)" },
          "50%": { transform: "translateY(0)" },
        },
        wiggle: {
          "0%, 100%": { transform: "rotate(-3deg)" },
          "50%": { transform: "rotate(3deg)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
