import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { Package, RotateCcw, Eye, Calendar, Clock, ShoppingBag } from 'lucide-react';

const OrdersHistoryPage = () => {
  const { t, i18n } = useTranslation();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const isTa = i18n.language === 'ta';

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyOrders = async () => {
      try {
        const res = await api.get('/orders/my');
        if (res.data.success) {
          setOrders(res.data.orders);
        }
      } catch (err) {
        console.error('Error loading my orders:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMyOrders();
  }, []);

  const handleReorder = async (order) => {
    let readdedCount = 0;
    let outOfStockNames = [];

    for (const item of order.items) {
      try {
        const prodRes = await api.get(`/products/${item.productId}`);
        if (prodRes.data.success) {
          const product = prodRes.data.product;
          if (product.isAvailable && product.stock >= item.quantity) {
            addToCart(product, item.quantity);
            readdedCount++;
          } else {
            outOfStockNames.push(isTa ? product.nameTamil || product.name : product.name);
          }
        }
      } catch (err) {
        outOfStockNames.push(item.name);
      }
    }

    if (outOfStockNames.length > 0) {
      showToast(
        isTa
          ? `கவனிக்கவும்: ${outOfStockNames.join(', ')} தற்போது இருப்பில் இல்லை`
          : `Notice: ${outOfStockNames.join(', ')} is currently out of stock`,
        'info'
      );
    }

    if (readdedCount > 0) {
      navigate('/cart');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="bg-gray-100 animate-pulse h-96 rounded-3xl" />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="bg-white rounded-3xl p-12 max-w-md mx-auto border border-gray-100 shadow-sm space-y-4">
          <div className="w-16 h-16 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mx-auto">
            <Package className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">{t('order.noOrders')}</h2>
          <p className="text-xs text-gray-500">
            {isTa ? 'நீங்கள் இதுவரை எந்த முன்பதிவும் செய்யவில்லை.' : 'You have not placed any pre-orders yet.'}
          </p>
          <Link
            to="/products"
            className="inline-block px-6 py-3 rounded-2xl bg-emerald-800 text-white font-bold text-xs hover:bg-emerald-900 shadow"
          >
            {t('hero.browseProducts')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-black text-gray-900">
          {t('nav.myOrders')}
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          {isTa ? 'உங்கள் கடந்த கால முன்பதிவுகள் மற்றும் நிலைமை' : 'Track and manage your past shop pre-orders'}
        </p>
      </div>

      <div className="space-y-4">
        {orders.map((order) => {
          const statusBadgeColor =
            order.status === 'COLLECTED'
              ? 'bg-gray-100 text-gray-700 border-gray-200'
              : order.status === 'READY'
              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
              : order.status === 'PREPARING'
              ? 'bg-purple-100 text-purple-800 border-purple-300'
              : order.status === 'CONFIRMED'
              ? 'bg-blue-100 text-blue-800 border-blue-300'
              : order.status === 'REJECTED'
              ? 'bg-red-100 text-red-800 border-red-300'
              : 'bg-amber-100 text-amber-800 border-amber-300';

          return (
            <div
              key={order._id}
              className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-black text-emerald-900 text-base">
                    {order.orderNumber}
                  </span>
                  <span className={`text-[11px] font-bold px-3 py-1 rounded-full border ${statusBadgeColor}`}>
                    {t(`status.${order.status}`)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                    {order.pickupDate}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                    {order.pickupTime}
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-gray-700">
                    <ShoppingBag className="w-3.5 h-3.5 text-emerald-700" />
                    {order.items.length} {isTa ? 'பொருட்கள்' : 'Items'}
                  </span>
                </div>

                <p className="text-xs text-gray-600 font-medium line-clamp-1">
                  {order.items.map(i => `${isTa ? i.nameTamil || i.name : i.name} (${i.packSize ? `${i.packSize} ${i.unit}` : i.unit}) × ${i.quantity}`).join(', ')}
                </p>
              </div>

              {/* Price & Reorder / View Buttons */}
              <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-4 md:pt-0 border-gray-100">
                <div className="text-left md:text-right">
                  <span className="text-xs text-gray-400 block">{t('order.total')}</span>
                  <span className="text-xl font-black text-emerald-800">
                    ₹{order.totalAmount}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleReorder(order)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-xs shadow transition-all"
                    title={t('order.reorder')}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{t('order.reorder')}</span>
                  </button>

                  <Link
                    to={`/orders/${order._id}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs shadow transition-all"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{t('order.viewDetails')}</span>
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OrdersHistoryPage;
