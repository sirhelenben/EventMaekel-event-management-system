import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import am from './am.json';

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    am: { translation: am },
  },
  lng: localStorage.getItem('language') || 'en',
  fallbackLng: 'en', // if a key is missing in Amharic, fall back to English instead of showing nothing
  interpolation: { escapeValue: false },
});

export default i18n;