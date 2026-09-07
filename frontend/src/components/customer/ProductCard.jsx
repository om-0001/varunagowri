import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCart } from '../../context/CartContext';
import { CheckCircle, AlertTriangle, Eye, Layers, ShoppingCart } from 'lucide-react';

const ProductCard = ({ product }) => {
  const { t, i18n } = useTranslation();
  const { addToCart } = useCart();
  const isTa = i18n.language === 'ta';

  const variants = product.variants && product.variants.length > 0 ? product.variants : [];
  const hasMultipleVariants = variants.length > 1;

  const minPrice = variants.length > 0 ? Math.min(...variants.map(v => v.price)) : product.price;
  const singleVariant = variants[0] || {
    _id: `v_${product._id}`,
    size: 1,
    unit: product.unit || 'kg',
    price: product.price,
    stock: product.stock,
    isAvailable: product.isAvailable
  };

  const isAvailable = product.isAvailable && (variants.length === 0 || variants.some(v => v.isAvailable && v.stock > 0));

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, singleVariant, 1);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden flex flex-col group">
      {/* Product Image */}
      <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
        <img
          src={product.image || '/images/shop/pulses_sacks.jpg'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {/* Availability Badge */}
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          {isAvailable ? (
            <span className="inline-flex items-center gap-1 bg-emerald-600/90 text-white text-[11px] font-bold px-2.5 py-1 rounded-full backdrop-blur-sm shadow-sm">
              <CheckCircle className="w-3 h-3" />
              {t('product.available')}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 bg-red-600/90 text-white text-[11px] font-bold px-2.5 py-1 rounded-full backdrop-blur-sm shadow-sm">
              <AlertTriangle className="w-3 h-3" />
              {t('product.outOfStock')}
            </span>
          )}
        </div>

        {/* Quick View Link */}
        <Link
          to={`/products/${product._id}`}
          className="absolute top-3 right-3 bg-white/90 hover:bg-white text-gray-700 p-2 rounded-full shadow-md backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"
          title={t('product.viewDetails')}
        >
          <Eye className="w-4 h-4" />
        </Link>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md inline-block">
              {product.category}
            </span>
            {hasMultipleVariants && (
              <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md flex items-center gap-1">
                <Layers className="w-3 h-3 text-amber-600" />
                {isTa ? `${variants.length} அளவுகள்` : `${variants.length} Sizes`}
              </span>
            )}
          </div>

          <Link to={`/products/${product._id}`}>
            <h3 className="font-bold text-gray-900 text-base leading-snug group-hover:text-emerald-700 transition-colors line-clamp-1">
              {isTa ? product.nameTamil || product.name : product.name}
            </h3>
            {isTa && product.name && (
              <p className="text-xs text-gray-500 font-normal line-clamp-1 mt-0.5">
                {product.name}
              </p>
            )}
          </Link>
        </div>

        {/* Price & Action Button */}
        <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-bold text-gray-400 block uppercase tracking-wider">
              {hasMultipleVariants ? t('product.startingFrom') : (isTa ? 'விலை' : 'Price')}
            </span>
            <div className="text-emerald-800 font-black text-lg leading-tight">
              ₹{minPrice}
              {!hasMultipleVariants && (
                <span className="text-xs font-semibold text-gray-500"> / {singleVariant.size} {singleVariant.unit}</span>
              )}
            </div>
          </div>

          {hasMultipleVariants ? (
            <Link
              to={`/products/${product._id}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-xs shadow transition-all hover:scale-105"
            >
              <span>{isTa ? 'அளவுகளைப் பார்க்க' : 'View Options'}</span>
            </Link>
          ) : (
            <button
              onClick={handleQuickAdd}
              disabled={!isAvailable}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs shadow transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>{isTa ? 'கூடையில் சேர்' : 'Add to Cart'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
