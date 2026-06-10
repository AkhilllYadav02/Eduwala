import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      spacing: {
        "800px": "800px",
      },
      borderRadius: {
        "32px": "32px",
      },
      colors: {
        "ed-green-growth": "var(--color-ed-green-growth)",
        "ed-accent-vibrant": "var(--color-ed-accent-vibrant)",
        "ed-blue-primary": "var(--color-ed-blue-primary)",
      },
      fontFamily: {
        sans: ["var(--fonta_inter)", "ui-sans-serif", "system-ui"],
        heading: ["var(--font-jakarta)", "ui-sans-serif", "system-ui"],
        accent: ["var(--font-sora)", "ui-sans-serif", "system-ui"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular"],
        queens: ["Queens", "serif"],
        "helvetica-now": ["HelveticaNowDisplay", "sans-serif"],
        "bricolage-grotesque": ["Bricolage Grotesque", "sans-serif"],
        "bricolage-grotesque": ["Bricolage Grotesque", "sans-serif"],
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
        "gradient-primary":
          "linear-gradient(to right, var(--color-ed-green-growth), var(--color-ed-accent-vibrant))",
        "gradient-secondary":
          "linear-gradient(to bottom right, var(--color-ed-blue-primary), via(rgba(70,53,177,0.9)), to(var(--color-ed-accent-vibrant)))",
      },
      keyframes: {
        scroll: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        scroll: "scroll 30s linear infinite",
      },
    },
  },
  plugins: [],
};
export default config;