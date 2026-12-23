module.exports = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        ember: '#F97316',
        obsidian: '#0D0D0D',
      },
    },
  },
  plugins: [],
};
