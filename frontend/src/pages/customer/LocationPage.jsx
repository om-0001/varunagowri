import React from 'react';
import { useTranslation } from 'react-i18next';
import ShopLocationCard from '../../components/common/ShopLocationCard';

const LocationPage = () => {
  const { t, i18n } = useTranslation();
  const isTa = i18n.language === 'ta';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div>
        <h1 className="text-3xl font-black text-gray-900">
          {t('nav.location')}
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          {isTa ? 'எங்கள் கடைக் முகவரி மற்றும் கூகுள் மேப் வழிகாட்டி' : 'Find Varuna Gowri Modachuru Paruppu Kadai in Puliampatti'}
        </p>
      </div>

      <ShopLocationCard />
    </div>
  );
};

export default LocationPage;
