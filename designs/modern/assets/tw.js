// Shared Tailwind config for the modern Al Ahram designs (load right after the Tailwind CDN script)
tailwind.config = {
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#1C1B19', 2: '#262420', 3: '#33302A' },
        mist: '#F7F5F0',
        line: '#EAE5DA',
        muted: '#6F6A5F',
        brand: { DEFAULT: '#93722A', 50: '#FBF6EA', 100: '#F3E7C6', 400: '#D2AE57', 600: '#7C5F23', 700: '#634B1C' },
        cyanx: '#E6C77A',
        wa: '#16A34A',
      },
      fontFamily: {
        body: ['"IBM Plex Sans Arabic"', 'Inter', 'sans-serif'],
        display: ['Cairo', '"IBM Plex Sans Arabic"', 'sans-serif'],
        latin: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(16,24,40,.04), 0 8px 24px -8px rgba(16,24,40,.10)',
        lift: '0 2px 4px rgba(16,24,40,.04), 0 24px 48px -16px rgba(16,24,40,.22)',
        glow: '0 10px 40px -10px rgba(147,114,42,.55)',
      },
      borderRadius: { '4xl': '2rem' },
    },
  },
};
