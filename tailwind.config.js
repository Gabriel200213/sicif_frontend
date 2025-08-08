/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './src/**/*.{js,jsx,ts,tsx}',
    './index.html',
  ],
  safelist: ['text-white'], // Asegura que text-white esté disponible
  theme: {
    extend: {
      colors: {
        primary: '#66260B', // Marrón oscuro
        secondary: '#CC8034', // Naranja
        accent: '#DEEC08', // Amarillo verdoso
        danger: '#5E0202', // Rojo oscuro
        darkGreen: '#043700', // Verde oscuro
      },
    },
  },
  plugins: [],
};