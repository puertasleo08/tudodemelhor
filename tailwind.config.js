/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./*.html",
    "./js/**/*.js",
    "!./lp-*.html"
  ],
  theme: {
    extend: {
      colors: {
        ink: '#1E293B',
        slate2: '#64748B',
        page: '#F8FAFC',
        ice: '#F1F5F9',
        brand: {
          bg: '#F8FAFC',
          yellow: '#FACC15',
          gold: '#EAB308',
          orange: '#EA580C',
          amazon: '#FF9900',
          card: '#FFFFFF',
          elevated: '#FFFFFF',
          border: '#E2E8F0',
          muted: '#475569',
          dim: '#64748B',
          green: '#10B981',
          neon: '#059669',
          ink: '#0F1111'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        soft: '0 1px 2px rgba(15, 23, 42, 0.04), 0 10px 30px -14px rgba(15, 23, 42, 0.16)',
        glow: '0 8px 20px -8px rgba(234, 179, 8, 0.6)',
        'glow-lg': '0 14px 32px -12px rgba(234, 88, 12, 0.5)',
        'glow-orange': '0 6px 16px -6px rgba(234, 88, 12, 0.35)',
        'glow-emerald': '0 1px 2px rgba(15, 23, 42, 0.04), 0 14px 32px -16px rgba(16, 185, 129, 0.45)',
        'glow-green': '0 1px 2px rgba(15, 23, 42, 0.04), 0 14px 32px -16px rgba(16, 185, 129, 0.45)',
        'glow-dual': '0 14px 32px -14px rgba(234, 88, 12, 0.4)',
        'neon-emerald': '0 0 0 3px rgba(16, 185, 129, 0.08)',
        'neon-yellow': '0 0 0 3px rgba(234, 88, 12, 0.1)',
        'neon-sky': '0 0 0 3px rgba(14, 165, 233, 0.08)'
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #FACC15 0%, #EA580C 100%)'
      },
      keyframes: {
        'pulse-soft': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(52, 245, 160, 0.45)' },
          '50%': { boxShadow: '0 0 0 6px rgba(52, 245, 160, 0)' }
        }
      },
      animation: {
        'pulse-soft': 'pulse-soft 2.2s ease-in-out infinite'
      }
    }
  },
  plugins: []
};
