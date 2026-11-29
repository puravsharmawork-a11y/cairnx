import type { Config } from "tailwindcss";
const v = (n: string) => `var(--${n})`;
const config: Config = {
  darkMode: ["selector", "[data-theme=\"dark\"]"],
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: v("bg"), surface: v("surface"), soft: v("soft"), line: v("line"),
        ink: v("ink"), dim: v("dim"), lime: v("lime"), forest: v("forest"),
        leaf: v("leaf"), coral: v("coral"), sky: v("sky"), amber: v("amber"),
      },
      fontFamily: {
        display: ["'Fraunces Variable'", "system-ui", "sans-serif"],
        sans: ["'Figtree Variable'", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
