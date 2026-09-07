import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import { ChevronLeft, ChevronRight, MapPin, Store } from 'lucide-react';

const ShopPhotoSlideshow = () => {
  const { i18n } = useTranslation();
  const isTa = i18n.language === 'ta';

  const [photos, setPhotos] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const defaultPhotos = [
    {
      _id: 'd1',
      url: '/images/shop/shop_interior.jpg',
      caption: 'STORE INTERIOR & SHELVES',
      captionTamil: 'கடையின் உட்புறம் மற்றும் அலமாரிகள்'
    },
    {
      _id: 'd2',
      url: '/images/shop/pulses_sacks.jpg',
      caption: 'FARM FRESH PULSES & DALS',
      captionTamil: 'புதிய பருப்பு மூட்டைகள்'
    },
    {
      _id: 'd3',
      url: '/images/shop/spices_bins.jpg',
      caption: 'AROMATIC SPICES & TURMERIC',
      captionTamil: 'நறுமண மசாலா & தூய மஞ்சள் தூள்'
    },
    {
      _id: 'd4',
      url: '/images/shop/red_chillies.jpg',
      caption: 'SUN-DRIED GUNTUR RED CHILLIES',
      captionTamil: 'காயவைத்த சிவப்பு மிளகாய்'
    },
    {
      _id: 'd5',
      url: '/images/shop/grains_sacks.jpg',
      caption: 'QUALITY GRAINS & PEANUTS',
      captionTamil: 'உயர்தர தானியங்கள் & நிலக்கடலை'
    }
  ];

  useEffect(() => {
    const fetchPhotos = async () => {
      try {
        const res = await api.get('/photos');
        if (res.data.success && res.data.photos && res.data.photos.length > 0) {
          setPhotos(res.data.photos);
        } else {
          setPhotos(defaultPhotos);
        }
      } catch (err) {
        console.error('Error fetching slideshow photos:', err);
        setPhotos(defaultPhotos);
      } finally {
        setLoading(false);
      }
    };

    fetchPhotos();
  }, []);

  // Auto Rotation every 4 seconds
  useEffect(() => {
    if (photos.length <= 1 || isHovered) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % photos.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [photos.length, isHovered]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % photos.length);
  };

  // Touch Swipe Handlers for Mobile
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (photos.length <= 1) return;
    const distance = touchStartX.current - touchEndX.current;
    if (distance > 40) {
      handleNext(); // swipe left
    } else if (distance < -40) {
      handlePrev(); // swipe right
    }
  };

  if (loading) {
    return (
      <div className="aspect-[4/3] bg-emerald-950/60 rounded-3xl animate-pulse flex items-center justify-center text-emerald-400 text-xs">
        Loading Shop Gallery...
      </div>
    );
  }

  const activePhotoList = photos.length > 0 ? photos : defaultPhotos;
  const currentPhoto = activePhotoList[currentIndex] || activePhotoList[0];
  const hasMultiple = activePhotoList.length > 1;

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl border-4 border-emerald-800/80 bg-emerald-950 group select-none"
    >
      {/* Slideshow Photo Images */}
      {activePhotoList.map((photo, index) => {
        const isCurrent = index === currentIndex;

        return (
          <div
            key={photo._id || index}
            className={`absolute inset-0 transition-all duration-700 ease-in-out ${
              isCurrent
                ? 'opacity-100 scale-100 z-10'
                : 'opacity-0 scale-105 z-0 pointer-events-none'
            }`}
          >
            <img
              src={photo.url}
              alt={photo.caption || 'Varuna Gowri Store'}
              className="w-full h-full object-cover"
            />
            {/* Soft Overlay Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/90 via-emerald-950/20 to-transparent" />
          </div>
        );
      })}

      {/* Slide Navigation Controls */}
      {hasMultiple && (
        <>
          <button
            onClick={handlePrev}
            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-emerald-950/70 hover:bg-emerald-900 text-amber-300 flex items-center justify-center shadow-lg border border-emerald-700/50 backdrop-blur-sm transition-all hover:scale-110 active:scale-95"
            title="Previous Photo"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            onClick={handleNext}
            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-emerald-950/70 hover:bg-emerald-900 text-amber-300 flex items-center justify-center shadow-lg border border-emerald-700/50 backdrop-blur-sm transition-all hover:scale-110 active:scale-95"
            title="Next Photo"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Caption Overlay */}
      <div className="absolute bottom-0 inset-x-0 p-5 z-20 space-y-1 bg-gradient-to-t from-emerald-950/95 via-emerald-950/60 to-transparent">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1.5 drop-shadow">
            <Store className="w-3.5 h-3.5 text-amber-400" />
            <span>
              {isTa
                ? currentPhoto.captionTamil || currentPhoto.caption
                : currentPhoto.caption || currentPhoto.captionTamil}
            </span>
          </span>

          {hasMultiple && (
            <span className="text-[10px] font-bold bg-emerald-900/80 text-emerald-200 px-2 py-0.5 rounded-full border border-emerald-700/50 backdrop-blur-sm shrink-0">
              {currentIndex + 1} / {activePhotoList.length}
            </span>
          )}
        </div>

        <p className="text-xs font-semibold text-emerald-100 flex items-center gap-1.5 drop-shadow-sm">
          <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>Puliampatti, Erode | Owner: Prabhu K</span>
        </p>
      </div>

      {/* Dot Indicators */}
      {hasMultiple && (
        <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5 bg-emerald-950/60 px-3 py-1 rounded-full backdrop-blur-sm border border-emerald-700/50">
          {activePhotoList.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === currentIndex ? 'w-5 bg-amber-400' : 'w-2 bg-emerald-600/60 hover:bg-emerald-400'
              }`}
              title={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ShopPhotoSlideshow;
