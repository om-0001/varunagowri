import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { ArrowLeft, ShoppingCart, CheckCircle, AlertTriangle, Minus, Plus, ShieldCheck, Truck, Scale, Sparkles } from 'lucide-react';

const ProductDetailPage = () => {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const isTa = i18n.language === 'ta';

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);

  // Custom Pack Size State (> 1 kg)
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [customWeight, setCustomWeight] = useState(2.5);

  const getUnitTamil = (u) => {
    if (u === 'g') return 'கிராம்';
    if (u === 'kg') return 'கிலோ';
    if (u === 'liter') return 'லிட்டர்';
    if (u === 'ml') return 'மி.லி';
    if (u === 'pack') return 'பாக்கெட்';
    if (u === 'bag') return 'பை';
    if (u === 'box') return 'பெட்டி';
    if (u === 'tin') return 'டின்';
    return u;
  };

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await api.get(`/products/${id}`);
        if (res.data.success && res.data.product) {
          const p = res.data.product;
          setProduct(p);

          const vars = p.variants && p.variants.length > 0 ? p.variants : [
            { _id: `var_${p._id}`, size: 1, unit: p.unit || 'kg', price: p.price, stock: p.stock, isAvailable: p.isAvailable }
          ];

          // Set default selected variant (first available or first)
          const firstAvail = vars.find(v => v.isAvailable && v.stock > 0) || vars[0];
          setSelectedVariant(firstAvail);
        }
      } catch (err) {
        console.error('Error fetching product details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="bg-gray-100 animate-pulse h-96 rounded-3xl" />
      </div>
    );
  }

  if (!product || !selectedVariant) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-gray-800">{isTa ? 'பொருள் கிடைக்கவில்லை' : 'Product not found'}</h2>
        <Link to="/products" className="inline-block px-4 py-2 bg-emerald-700 text-white rounded-xl text-xs font-bold">
          {t('common.back')}
        </Link>
      </div>
    );
  }

  const variants = product.variants && product.variants.length > 0 ? product.variants : [selectedVariant];
  const hasMultipleVariants = variants.length > 1;
  const isVariantAvailable = selectedVariant.isAvailable && selectedVariant.stock > 0;

  // Calculate 1 kg base price for custom weight calculation
  const kgVariant = variants.find(v => v.unit === 'kg' && Number(v.size) === 1);
  const basePricePerKg = kgVariant
    ? kgVariant.price
    : (variants.find(v => v.unit === 'kg')?.price || (product.price * (product.unit === 'g' ? 10 : 1)));

  const customWeightNum = Math.max(1.1, Number(customWeight) || 1.1);
  const calculatedCustomPrice = Math.round(basePricePerKg * customWeightNum);

  const handleQuantityDecrease = () => {
    if (quantity > 1) setQuantity(quantity - 1);
  };

  const handleQuantityIncrease = () => {
    if (quantity < selectedVariant.stock) setQuantity(quantity + 1);
  };

  const handleAddToCart = () => {
    if (isCustomMode) {
      const customVariant = {
        _id: `custom_${Date.now()}_${Math.round(customWeightNum * 10)}`,
        size: customWeightNum,
        unit: 'kg',
        price: calculatedCustomPrice,
        stock: 999,
        isAvailable: true,
        isCustom: true
      };
      addToCart(product, customVariant, 1);
    } else {
      addToCart(product, selectedVariant, quantity);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Back Button */}
      <Link
        to="/products"
        className="inline-flex items-center gap-2 text-xs font-bold text-emerald-800 hover:text-emerald-950 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{t('common.back')}</span>
      </Link>

      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-10">
        {/* Large Product Image */}
        <div className="md:col-span-6 space-y-4">
          <div className="aspect-square bg-gray-50 rounded-2xl overflow-hidden border border-gray-200 shadow-inner relative">
            <img
              src={product.image || '/images/shop/pulses_sacks.jpg'}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4">
              {isVariantAvailable ? (
                <span className="inline-flex items-center gap-1.5 bg-emerald-600 text-white text-xs font-bold px-3.5 py-1.5 rounded-full shadow">
                  <CheckCircle className="w-4 h-4" />
                  {t('product.available')}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 bg-red-600 text-white text-xs font-bold px-3.5 py-1.5 rounded-full shadow">
                  <AlertTriangle className="w-4 h-4" />
                  {t('product.outOfStock')}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Product Details & Variant Selector */}
        <div className="md:col-span-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-3 py-1 rounded-lg inline-block">
              {product.category}
            </span>

            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 leading-tight">
              {isTa ? product.nameTamil || product.name : product.name}
            </h1>

            {isTa && product.name && (
              <p className="text-sm font-medium text-gray-500">
                English: {product.name}
              </p>
            )}

            {/* Pack Size Option Buttons (ONLY RENDERED IF MULTIPLE VARIANTS EXIST) */}
            {hasMultipleVariants && (
              <div className="space-y-3 pt-2">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                    {isTa ? 'பேக் அளவைத் தேர்வு செய்யவும் (Select Pack Size):' : 'Select Pack Size:'}
                  </label>

                  {/* CUSTOM SIZE TOGGLE LINK (ONLY IF ALLOWED BY OWNER) */}
                  {product.allowCustomSize !== false && (
                    <button
                      type="button"
                      onClick={() => setIsCustomMode(!isCustomMode)}
                      className={`text-xs font-extrabold flex items-center gap-1 underline transition-colors ${
                        isCustomMode ? 'text-amber-600' : 'text-emerald-700 hover:text-emerald-900'
                      }`}
                    >
                      <Scale className="w-3.5 h-3.5" />
                      <span>
                        {isCustomMode
                          ? (isTa ? 'நிலையான அளவுகள் பார்க்க' : 'Show Standard Pack Sizes')
                          : (isTa ? '+ 1 கிலோவிற்கு மேல் பிரத்யேக எடை' : '+ Need Custom Size (> 1 kg)')}
                      </span>
                    </button>
                  )}
                </div>

                {!isCustomMode ? (
                  /* Standard Predefined Pack Sizes */
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {variants.map((v) => {
                      const isSelected = String(v._id) === String(selectedVariant._id);
                      const isStocked = v.isAvailable && v.stock > 0;
                      const unitText = isTa ? getUnitTamil(v.unit) : v.unit;

                      return (
                        <button
                          key={v._id}
                          type="button"
                          disabled={!isStocked}
                          onClick={() => {
                            setSelectedVariant(v);
                            setQuantity(1);
                          }}
                          className={`p-3 rounded-2xl border-2 text-center transition-all relative flex flex-col items-center justify-center ${
                            isSelected
                              ? 'border-emerald-700 bg-emerald-50/80 ring-2 ring-emerald-200 font-extrabold text-emerald-950 shadow'
                              : isStocked
                              ? 'border-gray-200 bg-white hover:border-emerald-500 text-gray-800'
                              : 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed opacity-60'
                          }`}
                        >
                          <span className="text-sm font-black">
                            {v.size} {unitText}
                          </span>
                          <span className="text-xs font-bold text-emerald-700 mt-0.5">
                            ₹{v.price}
                          </span>
                          {!isStocked && (
                            <span className="text-[9px] font-black text-red-600 uppercase mt-1">
                              {t('product.outOfStockVariant')}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  /* CUSTOM PACK SIZE INPUT (> 1 kg) */
                  <div className="p-4 bg-amber-50/90 rounded-2xl border-2 border-amber-300 space-y-3">
                    <div className="flex items-center gap-2">
                      <Scale className="w-4 h-4 text-amber-700" />
                      <span className="text-xs font-black text-amber-950 uppercase tracking-wider">
                        {isTa ? '1 கிலோவிற்கு மேல் பிரத்யேக எடை உள்ளிடவும்' : 'Enter Custom Weight (> 1 kg)'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="relative flex-1">
                        <input
                          type="number"
                          min="1.1"
                          step="0.1"
                          value={customWeight}
                          onChange={(e) => setCustomWeight(e.target.value)}
                          placeholder="e.g. 3.5"
                          className="w-full px-4 py-2.5 bg-white border border-amber-300 rounded-xl text-base font-extrabold text-amber-950 focus:ring-2 focus:ring-amber-500"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 font-bold text-xs text-amber-800">kg</span>
                      </div>

                      {/* Quick Weight Adjusters */}
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => setCustomWeight(prev => (Number(prev) + 0.5).toFixed(1))}
                          className="px-2.5 py-2 bg-white border border-amber-300 rounded-lg text-xs font-bold text-amber-900 hover:bg-amber-100"
                        >
                          +0.5 kg
                        </button>
                        <button
                          type="button"
                          onClick={() => setCustomWeight(prev => (Number(prev) + 1).toFixed(1))}
                          className="px-2.5 py-2 bg-white border border-amber-300 rounded-lg text-xs font-bold text-amber-900 hover:bg-amber-100"
                        >
                          +1 kg
                        </button>
                        <button
                          type="button"
                          onClick={() => setCustomWeight(prev => (Number(prev) + 5).toFixed(1))}
                          className="px-2.5 py-2 bg-white border border-amber-300 rounded-lg text-xs font-bold text-amber-900 hover:bg-amber-100"
                        >
                          +5 kg
                        </button>
                      </div>
                    </div>

                    <div className="p-3 bg-white/90 rounded-xl border border-amber-200 text-xs flex justify-between items-center">
                      <span className="font-semibold text-gray-700">
                        {isTa ? `கணக்கிடப்பட்ட விலை (₹${basePricePerKg}/kg):` : `Calculated Price (@ ₹${basePricePerKg}/kg):`}
                      </span>
                      <span className="font-black text-emerald-800 text-base">
                        ₹{calculatedCustomPrice}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Dynamic Price Display */}
            <div className="flex items-baseline gap-3 pt-2">
              <span className="text-3xl font-black text-emerald-800">
                ₹{isCustomMode ? calculatedCustomPrice : selectedVariant.price}
              </span>
              <span className="text-sm font-semibold text-gray-500">
                / {isCustomMode ? `${customWeightNum} kg custom pack` : `${selectedVariant.size} ${isTa ? getUnitTamil(selectedVariant.unit) : selectedVariant.unit} pack`}
              </span>
            </div>

            {/* Variant Stock Level */}
            {!isCustomMode && isVariantAvailable && (
              <div className="text-xs font-semibold text-gray-600 bg-gray-50 px-3 py-2 rounded-xl border border-gray-200 w-fit">
                {t('product.inStockQty')}: <strong className="text-emerald-700">{selectedVariant.stock} packs ({selectedVariant.size} {selectedVariant.unit})</strong>
              </div>
            )}

            {/* Description */}
            <div className="pt-4 border-t border-gray-100 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                {t('product.description')}
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                {isTa
                  ? product.descriptionTamil || product.description
                  : product.description || product.descriptionTamil}
              </p>
            </div>
          </div>

          {/* Add to Cart & Subtotal Controls */}
          <div className="space-y-4 pt-6 border-t border-gray-100">
            {!isCustomMode && isVariantAvailable && (
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-gray-700">{t('product.quantity')}:</span>
                  <div className="flex items-center border border-gray-300 rounded-xl bg-gray-50 p-1">
                    <button
                      onClick={handleQuantityDecrease}
                      disabled={quantity <= 1}
                      className="p-2 text-gray-600 hover:text-emerald-700 disabled:opacity-30"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-12 text-center font-extrabold text-sm text-gray-900">
                      {quantity}
                    </span>
                    <button
                      onClick={handleQuantityIncrease}
                      disabled={quantity >= selectedVariant.stock}
                      className="p-2 text-gray-600 hover:text-emerald-700 disabled:opacity-30"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Live Subtotal Calculation */}
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-gray-400 block">Total</span>
                  <span className="text-xl font-black text-emerald-800">
                    ₹{selectedVariant.price * quantity}
                  </span>
                </div>
              </div>
            )}

            <div className="flex gap-4">
              <button
                onClick={handleAddToCart}
                disabled={!isCustomMode && !isVariantAvailable}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-4 rounded-2xl font-black text-sm shadow-xl transition-all ${
                  isCustomMode || isVariantAvailable
                    ? 'bg-emerald-800 hover:bg-emerald-900 text-white hover:scale-[1.02] active:scale-95'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
                }`}
              >
                <ShoppingCart className="w-5 h-5" />
                <span>
                  {isCustomMode
                    ? (isTa ? `பிரத்யேக எடையை கூடையில் சேர் (₹${calculatedCustomPrice})` : `Add Custom Size (${customWeightNum} kg) to Cart`)
                    : t('product.addToCart')}
                </span>
              </button>
            </div>

            {/* Shop Assurance Cards */}
            <div className="grid grid-cols-2 gap-3 pt-2 text-[11px] font-semibold text-emerald-900">
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-emerald-50 border border-emerald-100">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>{isTa ? '100% தரமான விளைபொருள்' : '100% Guaranteed Quality'}</span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-amber-50 border border-amber-100 text-amber-900">
                <Truck className="w-4 h-4 text-amber-700 shrink-0" />
                <span>{isTa ? 'கடை நேரடி முன்பதிவு' : 'Fast Shop Pickup'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
