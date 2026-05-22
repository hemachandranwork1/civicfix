export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        civic: {
          900: '#0A1628',
          800: '#0F2040',
          700: '#162a52',
          600: '#1e3a6e',
          accent: '#00D4FF',
          green: '#00FF88',
          muted: '#8892a4'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
}
