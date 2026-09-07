import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminHeader from '../../components/admin/AdminHeader';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis
} from 'recharts';
import { BarChart3, TrendingUp, Package, AlertTriangle, CheckCircle } from 'lucide-react';

const AdminReportsPage = () => {
  const { t, i18n } = useTranslation();
  const isTa = i18n.language === 'ta';

  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await api.get('/admin/reports');
        if (res.data.success) {
          setReports(res.data.reports || res.data);
        }
      } catch (err) {
        console.error('Error loading reports:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen bg-slate-50">
        <AdminSidebar />
        <div className="flex-1 p-8 flex items-center justify-center text-sm font-semibold text-slate-400">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-700 mr-3"></div>
          {t('common.loading')}
        </div>
      </div>
    );
  }

  const statusColors = ['#f59e0b', '#3b82f6', '#a855f7', '#10b981', '#64748b', '#ef4444'];
  const statusCounts = reports?.statusCounts || {};
  const pieData = Object.keys(statusCounts)
    .filter((key) => statusCounts[key] > 0)
    .map((key) => ({
      name: key,
      value: statusCounts[key]
    }));

  const topProducts = reports?.topSellingProducts || [];
  const lowStock = reports?.lowStockProducts || [];

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader title={isTa ? 'விற்பனை & இருப்பு அறிக்கைகள்' : 'Business & Analytics Reports'} />

        <main className="p-6 sm:p-8 space-y-8 overflow-y-auto">
          {/* Revenue & Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Total Revenue</span>
              <span className="text-3xl font-black text-emerald-800">₹{reports?.totalRevenue || 0}</span>
              <p className="text-xs text-slate-400">Lifetime pre-order sales</p>
            </div>
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Total Orders</span>
              <span className="text-3xl font-black text-slate-900">{reports?.totalOrders || 0}</span>
              <p className="text-xs text-slate-400">Processed pre-orders</p>
            </div>
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Low Stock Alerts</span>
              <span className="text-3xl font-black text-amber-600">{lowStock.length}</span>
              <p className="text-xs text-slate-400">Products requiring restock</p>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Top Selling Products */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
              <h3 className="font-extrabold text-slate-900 text-base">
                {isTa ? 'அதிகம் விற்கப்பட்ட பொருட்கள்' : 'Most Ordered Products'}
              </h3>
              {topProducts.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-sm">
                  {isTa ? 'ஆர்டர் தரவு இன்னும் இல்லை' : 'No sales recorded yet'}
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {topProducts.map((p, idx) => (
                    <div key={idx} className="py-3 flex justify-between items-center text-xs">
                      <div>
                        <span className="font-bold text-slate-800 block">{isTa ? p.nameTamil || p.name : p.name}</span>
                        <span className="text-slate-500">{p.quantity} units sold</span>
                      </div>
                      <span className="font-extrabold text-emerald-800 text-sm">₹{p.revenue}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Order Status Distribution */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
              <h3 className="font-extrabold text-slate-900 text-base">
                {isTa ? 'ஆர்டர் நிலைகள் பகிர்வு' : 'Order Status Breakdown'}
              </h3>
              {pieData.length === 0 ? (
                <div className="h-60 flex items-center justify-center text-slate-400 text-sm">
                  {isTa ? 'ஆர்டர்கள் எதுவும் இல்லை' : 'No orders to display'}
                </div>
              ) : (
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={statusColors[index % statusColors.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* Low Stock Items Details */}
          {lowStock.length > 0 && (
            <div className="bg-white rounded-3xl p-6 border border-amber-200 bg-amber-50/20 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                <h3 className="font-extrabold text-slate-900 text-base">
                  {isTa ? 'குறைந்த இருப்பு எச்சரிக்கைகள்' : 'Low Stock Items Details'}
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {lowStock.map((item, idx) => (
                  <div key={idx} className="bg-white p-4 rounded-2xl border border-amber-200/70 shadow-xs flex justify-between items-center">
                    <div>
                      <p className="font-bold text-xs text-slate-800">{isTa ? item.nameTamil || item.name : item.name}</p>
                      <p className="text-[11px] text-amber-600 font-semibold mt-0.5">Stock: {item.stock} left</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                      Restock Soon
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminReportsPage;
