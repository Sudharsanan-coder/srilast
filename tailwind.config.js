/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  safelist: [
    'bg-blue-600','bg-blue-700','bg-blue-50','bg-blue-100','text-blue-600','text-blue-700',
    'border-blue-200','from-blue-600','to-blue-700','hover:bg-blue-700',
    'bg-purple-600','bg-purple-700','bg-purple-50','text-purple-600','from-purple-600','to-purple-700',
    'bg-emerald-600','bg-emerald-700','bg-emerald-50','text-emerald-600','from-emerald-600','to-emerald-700',
  ],
  theme: {
    extend: {
      fontFamily: { sans: ['Poppins','sans-serif'], poppins: ['Poppins','sans-serif'] },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.35s ease-out',
        'skeleton': 'skeleton 1.5s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { opacity: '0', transform: 'translateY(16px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        skeleton: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
      },
      boxShadow: {
        'card': '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px -1px rgba(0,0,0,0.06)',
        'card-md': '0 4px 16px rgba(0,0,0,0.08)',
        'modal': '0 20px 60px -10px rgba(0,0,0,0.18)',
      },
    },
  },
  plugins: [],
}
