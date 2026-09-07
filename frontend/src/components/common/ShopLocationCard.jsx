import React from 'react';
import { useTranslation } from 'react-i18next';
import { useShop } from '../../context/ShopContext';
import { MapPin, Navigation, ExternalLink, Clock, Phone, Store } from 'lucide-react';

const ShopLocationCard = () => {
  const { t, i18n } = useTranslation();
  const { shopInfo } = useShop();
  const isTa = i18n.language === 'ta';

  const mapLink = shopInfo.mapUrl || "https://maps.app.goo.gl/x3zpGAnvgUgG1Z93A?g_st=aw";

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-emerald-100 overflow-hidden">
      <div className="bg-gradient-to-r from-emerald-900 to-emerald-800 p-6 text-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider mb-1">
            <Store className="w-4 h-4" />
            <span>{t('brand.name')}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black">
            {t('common.locationTitle')}
          </h2>
          <p className="text-emerald-200 text-xs mt-1">
            {isTa ? `உரிமையாளர்: ${shopInfo.ownerName} | ${shopInfo.city}` : `Owner: ${shopInfo.ownerName} | ${shopInfo.city}`}
          </p>
        </div>
        <a
          href={mapLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-sm shadow-md transition-all hover:scale-105"
        >
          <Navigation className="w-4 h-4" />
          <span>{t('common.viewMap')}</span>
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="flex items-start gap-4 p-4 rounded-xl bg-emerald-50/60 border border-emerald-100">
          <div className="p-3 bg-emerald-700 text-white rounded-xl shadow-sm">
            <MapPin className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-gray-900 text-sm">{isTa ? 'முகவரி' : 'Shop Address'}</h4>
            <p className="text-gray-600 text-xs mt-1 leading-relaxed">
              Varuna Gowri Modachuru Paruppu Kadai,<br />
              {shopInfo.address},<br />
              {shopInfo.city} {shopInfo.pincode}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-4 p-4 rounded-xl bg-amber-50/60 border border-amber-100">
          <div className="p-3 bg-amber-600 text-white rounded-xl shadow-sm">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-gray-900 text-sm">{isTa ? 'கடை திறக்கும் நேரம்' : 'Store Hours'}</h4>
            <p className="text-gray-600 text-xs mt-1 leading-relaxed">
              {isTa ? 'திங்கள் - ஞாயிறு:' : 'Monday - Sunday:'}<br />
              <strong>7:00 AM - 9:00 PM</strong><br />
              {isTa ? 'அனைத்து நாட்களும் திறந்திருக்கும்' : 'Open all 7 days for pickup'}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-4 p-4 rounded-xl bg-blue-50/60 border border-blue-100">
          <div className="p-3 bg-blue-700 text-white rounded-xl shadow-sm">
            <Phone className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-gray-900 text-sm">{isTa ? 'தொடர்பு கொள்ள' : 'Contact & Orders'}</h4>
            <p className="text-gray-600 text-xs mt-1 leading-relaxed">
              {shopInfo.ownerName} (Owner)<br />
              <strong>+91 {shopInfo.phone}</strong><br />
              {isTa ? 'முன்பதிவு உதவி பெற அழைக்கவும்' : 'Call for pre-order support'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShopLocationCard;
