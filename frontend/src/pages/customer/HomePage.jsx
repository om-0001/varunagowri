import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import ProductCard from '../../components/customer/ProductCard';
import ShopLocationCard from '../../components/common/ShopLocationCard';
import { Store, ArrowRight, ShieldCheck, ShoppingBag, Award, Sparkles, MapPin } from 'lucide-react';
import ShopPhotoSlideshow from '../../components/customer/ShopPhotoSlideshow';

const HomePage = () => {
  const { t, i18n } = useTranslation();
  const isTa = i18n.language === 'ta';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await api.get('/products');
        if (res.data.success) {
          setProducts(res.data.products.slice(0, 8)); // Top 8 featured
        }
      } catch (err) {
        console.error('Error fetching home products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const categories = [
    { name: 'Paruppu / Pulses', nameTa: 'பருப்பு வகைகள்', image: '/images/shop/pulses_sacks.jpg' },
    { name: 'Spices', nameTa: 'மசாலா பொருட்கள்', image: '/images/shop/spices_bins.jpg' },
    { name: 'Dry Chilli', nameTa: 'காய்ந்த மிளகாய்', image: '/images/shop/red_chillies.jpg' },
    { name: 'Grains', nameTa: 'தானியங்கள்', image: '/images/shop/grains_sacks.jpg' },
  ];

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 text-white overflow-hidden rounded-b-3xl shadow-2xl">
        <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px] opacity-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-800/80 border border-emerald-700 text-amber-300 text-xs font-bold shadow-sm">
              <Sparkles className="w-4 h-4" />
              <span>{t('hero.badge')}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
              {t('brand.name')}
            </h1>

            <p className="text-xl sm:text-2xl font-semibold text-amber-300">
              {t('brand.headline')}
            </p>

            <p className="text-base sm:text-lg text-emerald-100 max-w-2xl leading-relaxed">
              {t('brand.subtitle')}
            </p>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <Link
                to="/products"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-black text-base shadow-xl transition-all hover:scale-105"
              >
                <span>{t('hero.browseProducts')}</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/products"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-emerald-800/80 hover:bg-emerald-700 text-white font-bold text-base border border-emerald-700 shadow-lg transition-all"
              >
                <ShoppingBag className="w-5 h-5 text-amber-300" />
                <span>{t('hero.preOrderNow')}</span>
              </Link>
            </div>
          </div>

          {/* Real Shop Photo Highlight */}
          <div className="lg:col-span-5 relative">
            <ShopPhotoSlideshow />
          </div>
        </div>
      </section>

      {/* Featured Categories with Real Shop Photos */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-black text-gray-900">
              {isTa ? 'முக்கிய வகைகள்' : 'Featured Categories'}
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              {isTa ? 'எங்கள் கடையில் கிடைக்கும் முக்கிய பருப்பு மற்றும் தானியங்கள்' : 'Explore top grocery & pulse categories'}
            </p>
          </div>
          <Link
            to="/products"
            className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
          >
            <span>{isTa ? 'அனைத்தையும் காண்க' : 'View All'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((cat, idx) => (
            <Link
              key={idx}
              to={`/products?category=${encodeURIComponent(cat.name)}`}
              className="group relative rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-200 aspect-[4/3] bg-gray-100 flex items-end p-4"
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-gray-950/80 via-gray-950/20 to-transparent" />
              <div className="relative z-10 text-white">
                <h3 className="font-extrabold text-base sm:text-lg leading-tight group-hover:text-amber-300 transition-colors">
                  {isTa ? cat.nameTa : cat.name}
                </h3>
                <span className="text-[11px] text-gray-300 font-medium">
                  {cat.name}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-black text-gray-900">
              {isTa ? 'சிறப்புப் பொருட்கள்' : 'Featured Products'}
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              {isTa ? 'உயர்தர தூய பருப்பு மற்றும் மளிகைப் பொருட்கள்' : 'Premium quality pulses, spices & grains'}
            </p>
          </div>
          <Link
            to="/products"
            className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
          >
            <span>{isTa ? 'அனைத்து பொருட்கள்' : 'All Products'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-gray-100 animate-pulse h-64 rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Real Shop Gallery Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 bg-emerald-900 text-white rounded-3xl p-8 sm:p-12 shadow-xl">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <span className="text-amber-400 text-xs font-bold uppercase tracking-wider">
            {isTa ? 'எங்கள் கடை காட்சிகள்' : 'Real Store Photographs'}
          </span>
          <h2 className="text-2xl sm:text-3xl font-black">
            {isTa ? 'புளியம்பட்டி மொடச்சூர் பருப்பு கடை' : 'Varuna Gowri Store in Puliampatti'}
          </h2>
          <p className="text-emerald-200 text-xs sm:text-sm">
            {isTa ? 'தூய்மையும் நேரடி பண்ணை தரமும் கொண்ட நமது கடை நேரில்' : 'Directly serving customers with pure quality lentils, spices and grains.'}
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="rounded-2xl overflow-hidden shadow border border-emerald-700/60 aspect-square group">
            <img
              src="/images/shop/pulses_sacks.jpg"
              alt="Pulses in burlap sacks"
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
          </div>
          <div className="rounded-2xl overflow-hidden shadow border border-emerald-700/60 aspect-square group">
            <img
              src="/images/shop/red_chillies.jpg"
              alt="Dry red chillies"
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
          </div>
          <div className="rounded-2xl overflow-hidden shadow border border-emerald-700/60 aspect-square group">
            <img
              src="/images/shop/spices_bins.jpg"
              alt="Spices and turmeric powder"
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
          </div>
          <div className="rounded-2xl overflow-hidden shadow border border-emerald-700/60 aspect-square group">
            <img
              src="/images/shop/grains_sacks.jpg"
              alt="Grains and legumes"
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
          </div>
        </div>
      </section>

      {/* Shop Location Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ShopLocationCard />
      </section>
    </div>
  );
};

export default HomePage;
