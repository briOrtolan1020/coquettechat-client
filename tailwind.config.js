/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        blush: '#f7d7e3',
        rosecream: '#fff7fb',
        candy: '#ff5fa2',
        plum: '#7d4e85',
        lavender: '#e9dcff',
        ink: '#372b3b'
      },
      boxShadow: {
        soft: '0 10px 35px rgba(186, 115, 158, 0.18)'
      },
      backgroundImage: {
        dreamy: 'linear-gradient(135deg, rgba(255,245,250,1) 0%, rgba(245,236,255,1) 50%, rgba(255,250,240,1) 100%)'
      }
    }
  },
  plugins: []
};
