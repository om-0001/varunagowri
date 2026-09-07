import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import OrderStatusTimeline from '../../components/customer/OrderStatusTimeline';
import { CheckCircle2, Calendar, Clock, MapPin, Package, ArrowRight } from 'lucide-react';

const OrderConfirmationPage = () => {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const isTa = i18n.language === 'ta';

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await api.get(`/orders/${id}`);
        if (res.data.success) {
          setOrder(res.data.order);
        }
      } catch (err) {
        console.error('Error fetching order confirmation:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="bg-gray-100 animate-pulse h-80 rounded-3xl" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-gray-800">{isTa ? 'ஆர்டர் விவரங்கள் கிடைக்கவில்லை' : 'Order not found'}</h2>
        <Link to="/orders" className="px-4 py-2 bg-emerald-800 text-white rounded-xl text-xs font-bold inline-block">
          {t('nav.myOrders')}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Success Card Header */}
      <div className="bg-gradient-to-br from-emerald-900 to-emerald-800 text-white rounded-3xl p-8 sm:p-10 shadow-2xl text-center space-y-4 relative overflow-hidden">
        <div className="w-16 h-16 bg-amber-400 text-emerald-950 rounded-full flex items-center justify-center mx-auto shadow-lg">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h1 className="text-2xl sm:text-4xl font-black">
          {t('order.confirmedTitle')}
        </h1>
        <p className="text-emerald-200 text-xs sm:text-sm font-medium">
          {isTa ? 'உங்கள் முன்பதிவு வெற்றிகரமாக பெறப்பட்டது. பிரபு கே கடையில் பெற்றுக் கொள்ளலாம்.' : 'Your pre-order is registered. You can collect it from Prabhu K shop.'}
        </p>

        <div className="pt-4 flex flex-wrap justify-center gap-4 text-xs">
          <div className="bg-emerald-950/60 px-4 py-2 rounded-xl border border-emerald-700/60">
            <span className="text-emerald-300 block">{t('order.orderId')}</span>
            <strong className="text-amber-300 text-base">{order.orderNumber}</strong>
          </div>
          <div className="bg-emerald-950/60 px-4 py-2 rounded-xl border border-emerald-700/60">
            <span className="text-emerald-300 block">{t('order.pickupDate')}</span>
            <strong className="text-white text-sm">{order.pickupDate}</strong>
          </div>
          <div className="bg-emerald-950/60 px-4 py-2 rounded-xl border border-emerald-700/60">
            <span className="text-emerald-300 block">{t('order.pickupTime')}</span>
            <strong className="text-white text-sm">{order.pickupTime}</strong>
          </div>
          <div className="bg-emerald-950/60 px-4 py-2 rounded-xl border border-emerald-700/60">
            <span className="text-emerald-300 block">{t('order.total')}</span>
            <strong className="text-amber-300 text-base">₹{order.totalAmount}</strong>
          </div>
        </div>
      </div>

      {/* Visual Timeline Tracker */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-4">
        <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wider">
          {t('order.trackHeader')}
        </h3>
        <OrderStatusTimeline currentStatus={order.status} />
      </div>

      {/* Ordered Items Breakdown */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-4">
        <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wider border-b border-gray-100 pb-3">
          {isTa ? 'ஆர்டர் செய்யப்பட்ட பொருட்கள்' : 'Pre-Ordered Items'}
        </h3>
        <div className="divide-y divide-gray-100">
          {order.items.map((item, idx) => (
            <div key={idx} className="py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={item.image || '/images/shop/pulses_sacks.jpg'}
                  alt={item.name}
                  className="w-12 h-12 rounded-lg object-cover border border-gray-200"
                />
                <div>
                  <span className="font-bold text-gray-900 text-sm block">
                    {isTa ? item.nameTamil || item.name : item.name}
                  </span>
                  <span className="text-xs text-gray-500 font-medium">
                    {item.quantity} × ₹{item.priceAtPurchase || item.price} {item.packSize ? `(${item.packSize} ${item.unit} pack)` : `/ ${item.unit}`}
                  </span>
                </div>
              </div>
              <span className="font-extrabold text-emerald-800 text-sm">
                ₹{item.subtotal}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between items-center pt-2">
        <Link
          to="/orders"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-800 text-white font-bold text-xs hover:bg-emerald-900 shadow"
        >
          <Package className="w-4 h-4 text-amber-300" />
          <span>{t('nav.myOrders')}</span>
        </Link>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-amber-400 text-emerald-950 font-bold text-xs hover:bg-amber-300 shadow"
        >
          <span>{t('cart.continueShopping')}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;
