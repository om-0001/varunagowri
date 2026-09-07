import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useShop } from '../../context/ShopContext';
import { MapPin, Phone, Mail, Store, ExternalLink, ShieldCheck, Heart } from 'lucide-react';

const Footer = () => {
  const { t, i18n } = useTranslation();
  const { shopInfo } = useShop();
  const isTa = i18n.language === 'ta';

  return (
    <footer className="bg-emerald-950 text-emerald-200 pt-12 pb-8 border-t border-emerald-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Shop Brand Column */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-400 flex items-center justify-center text-emerald-950 font-bold">
                <Store className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-lg text-white">
                  {t('brand.name')}
                </h3>
                <p className="text-xs text-emerald-400 font-medium">
                  {isTa ? `உரிமையாளர்: ${shopInfo.ownerName}` : `Owner: ${shopInfo.ownerName}`}
                </p>
              </div>
            </div>
            <p className="text-sm text-emerald-300 leading-relaxed max-w-md">
              {t('brand.subtitle')}
            </p>
            <div className="flex items-center gap-2 text-xs text-amber-300 font-semibold bg-emerald-900/60 w-fit px-3 py-1.5 rounded-full border border-emerald-800">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>{t('hero.badge')}</span>
            </div>
          </div>

          {/* Quick Links Column */}
          <div>
            <h4 className="font-bold text-white mb-4 text-sm uppercase tracking-wider">
              {isTa ? 'விரைவு இணைப்புகள்' : 'Quick Links'}
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-amber-300 transition-colors">
                  {t('nav.home')}
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-amber-300 transition-colors">
                  {t('nav.products')}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-amber-300 transition-colors">
                  {t('nav.about')}
                </Link>
              </li>
              <li>
                <Link to="/location" className="hover:text-amber-300 transition-colors">
                  {t('nav.location')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Location Column */}
          <div className="space-y-3">
            <h4 className="font-bold text-white mb-4 text-sm uppercase tracking-wider">
              {isTa ? 'முகவரி & இருப்பிடம்' : 'Location & Contact'}
            </h4>
            <div className="flex items-start gap-2.5 text-sm">
              <MapPin className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <span>
                {shopInfo.address},<br />{shopInfo.city} {shopInfo.pincode}
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-sm">
              <Phone className="w-4 h-4 text-amber-400 shrink-0" />
              <span>+91 {shopInfo.phone}</span>
            </div>
            <div className="pt-2">
              <a
                href="https://maps.app.goo.gl/x3zpGAnvgUgG1Z93A?g_st=aw"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-amber-300 text-xs font-semibold transition-all hover:shadow"
              >
                <span>{t('common.viewMap')}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-emerald-900/80 text-center sm:flex sm:justify-between sm:items-center text-xs text-emerald-400">
          <p>
            &copy; {new Date().getFullYear()} {t('brand.name')}. {isTa ? 'அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.' : 'All rights reserved.'}
          </p>
          <p className="mt-2 sm:mt-0 flex items-center justify-center gap-1">
            <span>Crafted for Prabhu K in Puliampatti</span>
            <Heart className="w-3 h-3 text-red-500 fill-current inline" />
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
