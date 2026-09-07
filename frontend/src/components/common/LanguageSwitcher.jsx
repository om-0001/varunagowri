import React from 'react';
import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';

const LanguageSwitcher = () => {
  const { i18n } = useTranslation();

  const toggleLanguage = (lng) => {
    i18n.changeLanguage(lng);
  };

  return (
    <div className="flex items-center gap-1 bg-emerald-800/80 p-1 rounded-full text-xs font-semibold text-white shadow-inner">
      <button
        onClick={() => toggleLanguage('ta')}
        className={`px-2.5 py-1 rounded-full transition-all ${
          i18n.language === 'ta'
            ? 'bg-white text-emerald-900 shadow-sm font-bold'
            : 'hover:text-emerald-200 text-emerald-100'
        }`}
      >
        தமிழ்
      </button>
      <button
        onClick={() => toggleLanguage('en')}
        className={`px-2.5 py-1 rounded-full transition-all ${
          i18n.language === 'en'
            ? 'bg-white text-emerald-900 shadow-sm font-bold'
            : 'hover:text-emerald-200 text-emerald-100'
        }`}
      >
        English
      </button>
    </div>
  );
};

export default LanguageSwitcher;
