import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#F7F7F7",
        card: "#FFFFFF",
        border: "#E8E8E8",
        "text-primary": "#1E1E1E",
        muted: "#7B7B7B",
        primary: "#4F46E5",
        accent: "#f4f4f5",
        "indigo-950": "#1e1b4b",
      },
      borderRadius: {
        card: "20px",
        phone: "42px",
        btn: "12px",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
