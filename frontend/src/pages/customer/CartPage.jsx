import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCart } from '../../context/CartContext';
import { ShoppingBag, Trash2, ArrowRight, Minus, Plus, ShoppingCart, Tag } from 'lucide-react';

const CartPage = () => {
  const { t, i18n } = useTranslation();
  const { cartItems, updateQuantity, removeFromCart, cartTotal, validateCartWithServer } = useCart();
  const navigate = useNavigate();
  const isTa = i18n.language === 'ta';

  useEffect(() => {
    validateCartWithServer();
  }, [validateCartWithServer]);

  if (cartItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20">
        <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 max-w-lg mx-auto space-y-5 shadow-sm">
          <div className="w-20 h-20 bg-emerald-50 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
            <ShoppingBag className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-black text-gray-900">
            {t('cart.empty')}
          </h2>
          <p className="text-sm text-gray-500">
            {t('cart.emptySub')}
          </p>
          <div className="pt-2">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-800 text-white font-bold text-sm hover:bg-emerald-900 transition-all shadow-md"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>{t('cart.continueShopping')}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-black text-gray-900">
          {t('cart.title')}
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          {isTa ? 'உங்கள் கூடையிலுள்ள பொருட்களின் பட்டியல்' : 'Review items in your cart before pre-ordering'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cart Item List */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="divide-y divide-gray-100">
            {cartItems.map(({ product, variant, quantity }) => (
              <div key={`${product._id}_${variant._id}`} className="p-4 sm:p-6 flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
                <img
                  src={product.image || '/images/shop/pulses_sacks.jpg'}
                  alt={product.name}
                  className="w-20 h-20 object-cover rounded-xl border border-gray-200 shrink-0"
                />

                <div className="flex-1 text-center sm:text-left space-y-1">
                  <h3 className="font-bold text-gray-900 text-base">
                    {isTa ? product.nameTamil || product.name : product.name}
                  </h3>
                  
                  {/* Pack Size Badge */}
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-extrabold border border-emerald-200">
                    <Tag className="w-3 h-3 text-emerald-600" />
                    <span>{isTa ? 'பேக் அளவு:' : 'Pack Size:'} {variant.size} {variant.unit}</span>
                  </div>

                  <p className="text-xs text-gray-500 pt-0.5">
                    ₹{variant.price} / {variant.size} {variant.unit} pack
                  </p>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center border border-gray-300 rounded-xl bg-gray-50 p-1">
                  <button
                    onClick={() => updateQuantity(product._id, variant._id, quantity - 1)}
                    className="p-1.5 text-gray-600 hover:text-emerald-700"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center font-bold text-sm text-gray-900">
                    {quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(product._id, variant._id, quantity + 1)}
                    disabled={quantity >= variant.stock}
                    className="p-1.5 text-gray-600 hover:text-emerald-700 disabled:opacity-30"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Subtotal */}
                <div className="text-right min-w-[90px]">
                  <span className="font-extrabold text-base text-emerald-800">
                    ₹{variant.price * quantity}
                  </span>
                </div>

                {/* Remove Button */}
                <button
                  onClick={() => removeFromCart(product._id, variant._id)}
                  className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                  title={t('cart.remove')}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
            <Link
              to="/products"
              className="text-xs font-bold text-emerald-800 hover:text-emerald-950 flex items-center gap-1.5"
            >
              <span>← {t('cart.continueShopping')}</span>
            </Link>
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-gray-100 p-6 shadow-sm space-y-6">
          <h2 className="text-lg font-black text-gray-900 border-b border-gray-100 pb-3">
            {t('checkout.orderSummary')}
          </h2>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>{isTa ? 'பொருட்களின் எண்ணிக்கை' : 'Total Items'}</span>
              <span className="font-bold text-gray-900">{cartItems.length}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>{isTa ? 'கடை சேவை' : 'Pickup Service'}</span>
              <span className="font-bold text-emerald-700">{isTa ? 'இலவசம்' : 'FREE'}</span>
            </div>
            <div className="pt-3 border-t border-gray-100 flex justify-between items-baseline">
              <span className="font-black text-gray-900 text-base">{t('cart.total')}</span>
              <span className="font-black text-2xl text-emerald-800">
                ₹{cartTotal}
              </span>
            </div>
          </div>

          <button
            onClick={() => navigate('/checkout')}
            className="w-full inline-flex items-center justify-center gap-2 py-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-black text-sm shadow-lg transition-all hover:scale-[1.02]"
          >
            <span>{t('cart.proceedToCheckout')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
