import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminHeader from '../../components/admin/AdminHeader';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import {
  Package,
  ShoppingBag,
  Clock,
  IndianRupee,
  Eye,
  ExternalLink,
  ArrowUpRight,
  Sparkles
} from 'lucide-react';

const AdminDashboardPage = () => {
  const { t, i18n } = useTranslation();
  const isTa = i18n.language === 'ta';

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const res = await api.get('/admin/dashboard');
        if (res.data.success) {
          setStats(res.data.stats);
        }
      } catch (err) {
        console.error('Error loading admin stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardStats();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen bg-slate-50">
        <AdminSidebar />
        <div className="flex-1 p-8 space-y-6">
          <div className="bg-slate-200 animate-pulse h-48 rounded-3xl" />
        </div>
      </div>
    );
  }

  const salesData = stats?.salesChart || [
    { day: 'Mon', revenue: 4200, orders: 8 },
    { day: 'Tue', revenue: 6500, orders: 12 },
    { day: 'Wed', revenue: 8100, orders: 15 },
    { day: 'Thu', revenue: 5400, orders: 10 },
    { day: 'Fri', revenue: 9800, orders: 18 },
    { day: 'Sat', revenue: 12450, orders: 22 },
    { day: 'Sun', revenue: 11000, orders: 19 }
  ];

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader title={isTa ? 'உரிமையாளர் டாஷ்போர்டு' : 'Amazon Seller Dashboard'} />

        <main className="p-6 sm:p-8 space-y-8 overflow-y-auto">
          {/* Owner Dashboard Shop Photo Hero Banner */}
          <div className="relative bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white rounded-3xl overflow-hidden shadow-2xl border border-slate-800">
            <img
              src="/images/shop/shop_interior.jpg"
              alt="Store Banner"
              className="absolute inset-0 w-full h-full object-cover opacity-20"
            />
            <div className="relative z-10 p-8 sm:p-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-800/80 text-amber-300 text-xs font-bold border border-emerald-700">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t('admin.portalTitle')}</span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
                  {t('admin.welcomeBack')}
                </h1>
                <p className="text-slate-300 text-xs sm:text-sm">
                  {t('admin.bannerSub')}
                </p>
              </div>

              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-xl transition-all hover:scale-105 shrink-0"
              >
                <span>{t('admin.viewShop')}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* 4 Key Statistics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  {t('admin.totalProducts')}
                </span>
                <span className="text-3xl font-black text-slate-900">
                  {stats?.totalProducts || 0}
                </span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <Package className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  {t('admin.todaysOrders')}
                </span>
                <span className="text-3xl font-black text-slate-900">
                  {stats?.todayOrdersCount || 0}
                </span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center">
                <ShoppingBag className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  {t('admin.pendingOrders')}
                </span>
                <span className="text-3xl font-black text-amber-600">
                  {stats?.pendingOrdersCount || 0}
                </span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <Clock className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  {t('admin.todaysRevenue')}
                </span>
                <span className="text-3xl font-black text-emerald-800">
                  ₹{stats?.todayRevenue || 0}
                </span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-900 flex items-center justify-center">
                <IndianRupee className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Sales Overview Chart */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">
                  {t('admin.salesOverview')}
                </h3>
                <p className="text-xs text-slate-500">
                  {isTa ? 'கடந்த 7 நாட்களின் வருவாய் விபரம்' : 'Weekly pre-order revenue and volume trend'}
                </p>
              </div>
            </div>

            <div className="h-64 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="revenue" fill="#15803d" radius={[8, 8, 0, 0]} name="Revenue (₹)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Pre-Orders Table */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden space-y-4 p-6">
            <div className="flex items-center justify-between pb-2">
              <h3 className="font-extrabold text-slate-900 text-base">
                {t('admin.recentOrders')}
              </h3>
              <Link to="/admin/orders" className="text-xs font-bold text-emerald-700 hover:underline">
                {isTa ? 'அனைத்து ஆர்டர்கள்' : 'View All Orders'}
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                    <th className="py-3 px-4">Order ID</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Items</th>
                    <th className="py-3 px-4">Total</th>
                    <th className="py-3 px-4">Pickup Date</th>
                    <th className="py-3 px-4">Time</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(stats?.recentOrders || []).map((order) => {
                    const statusColors = {
                      PLACED: 'bg-amber-100 text-amber-800 border-amber-300',
                      CONFIRMED: 'bg-blue-100 text-blue-800 border-blue-300',
                      PREPARING: 'bg-purple-100 text-purple-800 border-purple-300',
                      READY: 'bg-emerald-100 text-emerald-800 border-emerald-300',
                      COLLECTED: 'bg-gray-100 text-gray-700 border-gray-300',
                      REJECTED: 'bg-red-100 text-red-800 border-red-300'
                    };

                    return (
                      <tr key={order._id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 font-bold text-emerald-900">{order.orderNumber}</td>
                        <td className="py-3 px-4 font-semibold text-slate-800">{order.customerName}</td>
                        <td className="py-3 px-4 text-slate-600">{order.items.length} Items</td>
                        <td className="py-3 px-4 font-extrabold text-slate-900">₹{order.totalAmount}</td>
                        <td className="py-3 px-4 text-slate-600">{order.pickupDate}</td>
                        <td className="py-3 px-4 text-slate-600">{order.pickupTime}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2.5 py-0.5 rounded-full font-bold border text-[10px] ${statusColors[order.status] || ''}`}>
                            {t(`status.${order.status}`)}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Link
                            to="/admin/orders"
                            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg inline-block transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
