import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';
import { Store, Calendar, Clock, User, Phone, FileText, Lock, ArrowRight, ShieldCheck } from 'lucide-react';

const CheckoutPage = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { cartItems, cartTotal, clearCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const isTa = i18n.language === 'ta';

  // Format today's date YYYY-MM-DD
  const today = new Date().toISOString().split('T')[0];

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [pickupDate, setPickupDate] = useState(today);
  const [pickupTime, setPickupTime] = useState('5:00 PM');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl p-10 max-w-md mx-auto text-center border border-gray-100 shadow-xl space-y-6">
          <div className="w-16 h-16 bg-amber-100 text-amber-800 rounded-full flex items-center justify-center mx-auto">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-black text-gray-900">
            {t('checkout.loginRequiredTitle')}
          </h2>
          <p className="text-xs text-gray-500 leading-relaxed">
            {t('checkout.loginRequiredText')}
          </p>
          <div className="flex gap-3 pt-2">
            <Link
              to="/login?redirect=/checkout"
              className="flex-1 py-3 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl font-bold text-xs shadow"
            >
              {t('nav.login')}
            </Link>
            <Link
              to="/register?redirect=/checkout"
              className="flex-1 py-3 bg-amber-400 hover:bg-amber-300 text-emerald-950 rounded-xl font-bold text-xs shadow"
            >
              {t('nav.register')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    navigate('/cart');
    return null;
  }

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (!pickupDate || !pickupTime) {
      showToast(isTa ? 'தயவுசெய்து பெற்றுக்கொள்ளும் தேதி மற்றும் நேரத்தை தேர்ந்தெடுக்கவும்' : 'Please select pickup date and time', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        items: cartItems.map(({ product, variant, quantity }) => ({
          productId: product._id,
          name: product.name,
          nameTamil: product.nameTamil,
          variantId: variant._id,
          packSize: variant.size,
          unit: variant.unit,
          price: variant.price,
          quantity,
          subtotal: variant.price * quantity
        })),
        pickupDate,
        pickupTime,
        note,
        phone,
        customerName
      };

      const res = await api.post('/orders', payload);
      if (res.data.success) {
        clearCart();
        showToast(
          isTa
            ? 'முன்பதிவு வெற்றிகரமாகச் செய்யப்பட்டது!'
            : 'Pre-order placed successfully!',
          'success'
        );
        navigate(`/orders/${res.data.order._id}`);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to place order', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-black text-gray-900">
          {t('checkout.title')}
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          {t('checkout.subtitle')}
        </p>
      </div>

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form: Details & Time */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-6">
            <h2 className="text-lg font-black text-gray-900 border-b border-gray-100 pb-3 flex items-center gap-2">
              <User className="w-5 h-5 text-emerald-700" />
              <span>{t('checkout.customerDetails')}</span>
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {t('checkout.fullName')}
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {t('checkout.mobileNumber')}
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-600 focus:bg-white"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-6">
            <h2 className="text-lg font-black text-gray-900 border-b border-gray-100 pb-3 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-amber-600" />
              <span>{isTa ? 'கடை வரவு & நேரம்' : 'Pickup Schedule'}</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {t('checkout.pickupDate')}
                </label>
                <input
                  type="date"
                  required
                  min={today}
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {t('checkout.pickupTime')}
                </label>
                <select
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-600 focus:bg-white"
                >
                  <option value="9:00 AM">9:00 AM</option>
                  <option value="11:00 AM">11:00 AM</option>
                  <option value="2:00 PM">2:00 PM</option>
                  <option value="4:00 PM">4:00 PM</option>
                  <option value="5:00 PM">5:00 PM</option>
                  <option value="6:00 PM">6:00 PM</option>
                  <option value="7:00 PM">7:00 PM</option>
                  <option value="8:00 PM">8:00 PM</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                {t('checkout.specialNotes')}
              </label>
              <textarea
                rows="3"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={t('checkout.notesPlaceholder')}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-600 focus:bg-white"
              />
            </div>
          </div>
        </div>

        {/* Right Summary */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-6">
          <h2 className="text-lg font-black text-gray-900 border-b border-gray-100 pb-3">
            {t('checkout.orderSummary')}
          </h2>

          <div className="divide-y divide-gray-100 max-h-60 overflow-y-auto pr-2">
            {cartItems.map(({ product, variant, quantity }) => (
              <div key={`${product._id}_${variant._id}`} className="py-3 flex justify-between items-center text-xs">
                <div>
                  <span className="font-bold text-gray-900 block">
                    {isTa ? product.nameTamil || product.name : product.name} ({variant.size} {variant.unit})
                  </span>
                  <span className="text-gray-500">
                    {quantity} × ₹{variant.price}
                  </span>
                </div>
                <span className="font-extrabold text-emerald-800 text-sm">
                  ₹{variant.price * quantity}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-gray-100 space-y-2">
            <div className="flex justify-between items-baseline">
              <span className="font-black text-gray-900 text-base">{t('cart.total')}</span>
              <span className="font-black text-3xl text-emerald-800">
                ₹{cartTotal}
              </span>
            </div>
            <p className="text-[11px] text-emerald-700 font-medium bg-emerald-50 p-2.5 rounded-xl border border-emerald-100 text-center">
              {isTa ? 'ஆன்லைனில் பணம் செலுத்த தேவையில்லை. கடையில் பொருளைப் பெறும்போது பணம் கொடுக்கலாம்.' : 'Pay cash or UPI when collecting at Prabhu K store.'}
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 bg-amber-400 hover:bg-amber-300 text-emerald-950 font-black rounded-2xl text-base shadow-xl transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
          >
            <span>{submitting ? t('common.loading') : t('checkout.placePreOrder')}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default CheckoutPage;
