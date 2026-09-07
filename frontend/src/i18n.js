import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import translationTA from './locales/ta/translation.json';
import translationEN from './locales/en/translation.json';

const savedLang = localStorage.getItem('varuna_gowri_lang') || 'ta';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      ta: { translation: translationTA },
      en: { translation: translationEN }
    },
    lng: savedLang,
    fallbackLng: 'ta',
    interpolation: {
      escapeValue: false
    }
  });

i18n.on('languageChanged', (lng) => {
  localStorage.setItem('varuna_gowri_lang', lng);
});

export default i18n;
