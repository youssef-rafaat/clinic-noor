module.exports = {
  darkMode: 'class',
  content: ["./src/**/*.{html,ts}"],
  theme: {
    extend: {
      fontFamily: { sans: ['Cairo', 'system-ui', 'sans-serif'] },
      fontSize: {
        xs: ['0.75rem', '1.25rem'],
        sm: ['0.875rem', '1.5rem'],
        base: ['1rem', '1.8rem'],
        lg: ['1.125rem', '1.9rem'],
        xl: ['1.25rem', '2rem'],
        '2xl': ['1.5rem', '2.2rem'],
        '3xl': ['1.875rem', '2.6rem'],
        '4xl': ['2.25rem', '3.1rem'],
        '5xl': ['3rem', '4rem'],
        '6xl': ['3.75rem', '4.6rem']
      },
      colors: { brand: { 50:'#ecfdf5',100:'#d1fae5',200:'#a7f3d0',300:'#6ee7b7',400:'#34d399',500:'#10b981',600:'#0d9488',700:'#0f766e',800:'#115e59',900:'#134e4a' } },
      boxShadow: { soft: '0 20px 45px -25px rgba(15,118,110,0.35)' }
    }
  },
  plugins: []
}
