import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminHeader from '../../components/admin/AdminHeader';
import { Users, Phone, Mail, ShoppingBag, Calendar } from 'lucide-react';

const AdminCustomersPage = () => {
  const { t, i18n } = useTranslation();
  const isTa = i18n.language === 'ta';

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const res = await api.get('/admin/customers');
        if (res.data.success) {
          setCustomers(res.data.customers);
        }
      } catch (err) {
        console.error('Error fetching customers:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCustomers();
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader title={isTa ? 'வாடிக்கையாளர்கள் பட்டியல்' : 'Registered Customers'} />

        <main className="p-6 sm:p-8 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
            {loading ? (
              <div className="p-12 text-center text-xs text-slate-400">{t('common.loading')}</div>
            ) : customers.length === 0 ? (
              <div className="p-12 text-center text-xs text-slate-500 font-medium">
                {isTa ? 'வாடிக்கையாளர்கள் இல்லை' : 'No customers registered yet.'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                      <th className="py-3 px-4">Customer Name</th>
                      <th className="py-3 px-4">Mobile Number</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Address & City</th>
                      <th className="py-3 px-4">Total Orders</th>
                      <th className="py-3 px-4">Total Spent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {customers.map((c) => (
                      <tr key={c._id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-4 px-4 font-bold text-slate-800">{c.name}</td>
                        <td className="py-4 px-4 font-semibold text-slate-700">{c.phone}</td>
                        <td className="py-4 px-4 text-slate-600">{c.email || 'N/A'}</td>
                        <td className="py-4 px-4 text-slate-600">
                          {c.address ? `${c.address}, ${c.city}` : c.city}
                        </td>
                        <td className="py-4 px-4 font-bold text-emerald-800">{c.orderCount} Orders</td>
                        <td className="py-4 px-4 font-extrabold text-slate-900">₹{c.totalSpent}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminCustomersPage;
