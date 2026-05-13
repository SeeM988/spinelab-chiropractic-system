export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        pine: {
          50: "#effaf5",
          100: "#d8f3e6",
          500: "#1f9f73",
          600: "#168462",
          700: "#126a51",
          900: "#0d3f34"
        },
        ink: "#17211f",
        mist: "#f4f7f6"
      },
      boxShadow: {
        soft: "0 18px 45px rgba(23, 33, 31, 0.08)"
      }
    }
  },
  plugins: []
};
