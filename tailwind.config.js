/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ground:  '#0A0F1E',
        surface: '#121829',
        ink3:    '#1B2238',
        amber:   '#F5C20A',
        'amber-deep': '#D6A800',
        teal:    '#1FD1B5',
        paper:   '#F6F4EE',
        muted:   '#8E93A8',
        line:    'rgba(246,244,238,0.10)',
      },
      fontFamily: {
        display: ['"Syne"', 'sans-serif'],
        body:    ['"Inter"', 'sans-serif'],
        mono:    ['"Space Mono"', 'monospace'],
      },
      borderRadius: {
        card: '14px',
        pill: '999px',
      },
      maxWidth: {
        wrap: '1180px',
      },
    },
  },
  plugins: [],
}
