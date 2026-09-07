/** @type {import('tailwindcss').Config} */
module.exports = {
  // Update this block exactly to catch all file variations
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  presets: [require("nativewind/preset")], // Ensure your preset is active
  theme: {
    extend: {},
  },
  plugins: [],
}
