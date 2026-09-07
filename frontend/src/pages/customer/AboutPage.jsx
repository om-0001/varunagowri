import React from 'react';
import { useTranslation } from 'react-i18next';
import { Store, User, MapPin, Award, CheckCircle, ShieldCheck } from 'lucide-react';

const AboutPage = () => {
  const { t, i18n } = useTranslation();
  const isTa = i18n.language === 'ta';

  const galleryImages = [
    {
      url: '/images/shop/shop_interior.jpg',
      title: isTa ? 'கடை முகப்பு & அலமாரிகள்' : 'Shop Shelves & Interior',
      desc: isTa ? 'முறையாக அடுக்கி வைக்கப்பட்ட எண்ணெய்கள், சோப்புகள் மற்றும் மளிகைப் பொருட்கள்.' : 'Neatly arranged oils, groceries and branded packages.'
    },
    {
      url: '/images/shop/pulses_sacks.jpg',
      title: isTa ? 'தரமான பருப்பு மூட்டைகள்' : 'Burlap Sacks of Dals',
      desc: isTa ? 'துவரம், பாசி, கடலைப் பருப்புகள் நியாயமான விலைக் குறியீட்டுடன்.' : 'Toor dal, Moong dal, Chana dal in traditional sacks.'
    },
    {
      url: '/images/shop/spices_bins.jpg',
      title: isTa ? 'மசாலா மற்றும் மஞ்சள் தூள்' : 'Spices & Turmeric Powder',
      desc: isTa ? 'தூய்மையான மஞ்சள் தூள், கடுகு, சீரகம் மற்றும் கரு மிளகு.' : 'Pure aromatic turmeric, mustard and Malabar black pepper.'
    },
    {
      url: '/images/shop/red_chillies.jpg',
      title: isTa ? 'காய்ந்த சிவப்பு மிளகாய்' : 'Sun-Dried Red Chillies',
      desc: isTa ? 'வெயிலில் நன்கு காய்ந்த குண்டூர் காய்ந்த மிளகாய்.' : 'Pungent Guntur red chillies for cooking.'
    },
    {
      url: '/images/shop/grains_sacks.jpg',
      title: isTa ? 'தானியங்கள் & நிலக்கடலை' : 'Grains & Fresh Peanuts',
      desc: isTa ? 'பச்சை பயறு, நிலக்கடலை மற்றும் இயற்கை தானியங்கள்.' : 'Green gram, peanuts, chickpeas and wholesome grains.'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Intro Hero */}
      <div className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 text-white rounded-3xl p-8 sm:p-14 shadow-2xl space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-800/80 text-amber-300 text-xs font-bold border border-emerald-700">
          <Store className="w-4 h-4" />
          <span>{isTa ? 'எங்கள் கடை வரலாறு' : 'Our Shop Story'}</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black leading-tight">
          {t('brand.name')}
        </h1>

        <p className="text-emerald-200 text-base sm:text-lg max-w-3xl leading-relaxed">
          {isTa
            ? 'புளியம்பட்டி மற்றும் மொடச்சூர் பகுதியில் வாழும் மக்களுக்கு உயர்தர, சுத்தமான பருப்பு மற்றும் மளிகைப் பொருட்களை நியாயமான விலையில் வழங்கி வருகிறது. பிரபு கே அவர்களின் தலைமையில் எங்கள் கடை இயங்கி வருகிறது.'
            : 'Serving the people of Puliampatti and Modachuru with farm-fresh, high-grade pulses, dals, grains, and groceries. Owned and managed by Prabhu K.'}
        </p>

        <div className="flex flex-wrap gap-6 pt-4 text-xs font-bold text-amber-300">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-emerald-400" />
            <span>{isTa ? 'உரிமையாளர்: பிரபு கே' : 'Owner: Prabhu K'}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-emerald-400" />
            <span>{isTa ? 'புளியம்பட்டி, ஈரோடு மாவட்டம்' : 'Puliampatti, Erode District'}</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>100% Guaranteed Freshness</span>
          </div>
        </div>
      </div>

      {/* Real Shop Photo Gallery */}
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-black text-gray-900">
            {isTa ? 'எங்கள் கடை நிழற்படங்கள்' : 'Real Store Photographs'}
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            {isTa ? 'எங்கள் கடையில் கிடைக்கும் பருப்புகள், தானியங்கள் மற்றும் மளிகை பொருட்கள்' : 'Authentic photos of pulses, spices and shelves in Prabhu K shop'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {galleryImages.map((img, idx) => (
            <div key={idx} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 group">
              <div className="aspect-[4/3] bg-gray-100 overflow-hidden">
                <img
                  src={img.url}
                  alt={img.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-5 space-y-1">
                <h3 className="font-bold text-gray-900 text-base">{img.title}</h3>
                <p className="text-xs text-gray-500 leading-relaxed">{img.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
