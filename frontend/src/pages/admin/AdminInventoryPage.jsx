import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminHeader from '../../components/admin/AdminHeader';
import { Warehouse, CheckCircle, AlertTriangle, XCircle, Save, RefreshCw, Tag } from 'lucide-react';

const AdminInventoryPage = () => {
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();
  const isTa = i18n.language === 'ta';

  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingStock, setEditingStock] = useState({});

  const fetchInventory = async () => {
    try {
      const res = await api.get('/admin/inventory');
      if (res.data.success) {
        setInventory(res.data.inventory);
        const stockMap = {};
        res.data.inventory.forEach(item => {
          stockMap[item.variantId] = item.currentStock;
        });
        setEditingStock(stockMap);
      }
    } catch (err) {
      console.error('Error loading inventory:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleStockChange = (varId, value) => {
    setEditingStock(prev => ({
      ...prev,
      [varId]: Math.max(0, Number(value) || 0)
    }));
  };

  const handleSaveStock = async (item) => {
    const newStock = editingStock[item.variantId];
    try {
      const res = await api.put(`/admin/inventory/${item.productId}`, {
        productId: item.productId,
        variantId: item.variantId,
        stock: newStock,
        isAvailable: newStock > 0
      });

      if (res.data.success) {
        showToast(isTa ? 'பேக் அளவு இருப்பு புதுப்பிக்கப்பட்டது' : 'Pack size stock updated successfully', 'success');
        fetchInventory();
      }
    } catch (err) {
      showToast('Failed to update stock', 'error');
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader title={isTa ? 'சரக்கு இருப்பு மேலாண்மை' : 'Inventory Management'} />

        <main className="p-6 sm:p-8 space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                {t('admin.stockLevel')} (By Pack Size)
              </h2>
              <p className="text-xs text-slate-500">
                {isTa ? 'ஒவ்வொரு பேக் அளவின் இருப்பையும் பிரத்யேகமாக பார்க்கவும் புதுப்பிக்கவும்' : 'View and update stock levels individually for every product pack size'}
              </p>
            </div>
            <button
              onClick={fetchInventory}
              className="p-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-600 transition-colors"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
            {loading ? (
              <div className="p-12 text-center text-xs text-slate-400">{t('common.loading')}</div>
            ) : inventory.length === 0 ? (
              <div className="p-12 text-center text-xs text-slate-500 font-medium">No inventory items found.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                      <th className="py-3 px-4">PRODUCT</th>
                      <th className="py-3 px-4">PACK SIZE</th>
                      <th className="py-3 px-4">PRICE (₹)</th>
                      <th className="py-3 px-4">CURRENT STOCK</th>
                      <th className="py-3 px-4">STATUS</th>
                      <th className="py-3 px-4">QUICK UPDATE</th>
                      <th className="py-3 px-4 text-right">ACTION</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {inventory.map((item) => {
                      const isLow = item.currentStock > 0 && item.currentStock <= 10;
                      const isOut = item.currentStock === 0 || !item.isAvailable;

                      return (
                        <tr key={item.variantId} className="hover:bg-slate-50 transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <img src={item.image} alt={item.name} className="w-10 h-10 object-cover rounded-lg border border-slate-200" />
                              <div>
                                <span className="font-bold text-slate-800 block">{item.name}</span>
                                <span className="text-[11px] text-emerald-900 font-semibold">{item.nameTamil}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-900 font-extrabold px-2.5 py-1 rounded-lg border border-amber-200">
                              <Tag className="w-3 h-3 text-amber-600" />
                              {item.packSize} {item.unit}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-black text-emerald-800 text-sm">
                            ₹{item.price}
                          </td>
                          <td className="py-3 px-4 font-black text-slate-900">
                            {item.currentStock} packs
                          </td>
                          <td className="py-3 px-4">
                            {isOut ? (
                              <span className="inline-flex items-center gap-1 bg-red-100 text-red-800 text-[10px] font-bold px-2.5 py-1 rounded-full border border-red-200">
                                <XCircle className="w-3 h-3" />
                                OUT OF STOCK
                              </span>
                            ) : isLow ? (
                              <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 text-[10px] font-bold px-2.5 py-1 rounded-full border border-amber-200 animate-pulse">
                                <AlertTriangle className="w-3 h-3" />
                                LOW STOCK
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2.5 py-1 rounded-full border border-emerald-200">
                                <CheckCircle className="w-3 h-3" />
                                IN STOCK
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                min="0"
                                value={editingStock[item.variantId] ?? item.currentStock}
                                onChange={(e) => handleStockChange(item.variantId, e.target.value)}
                                className="w-20 px-2.5 py-1 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold focus:ring-2 focus:ring-emerald-500"
                              />
                              <span className="text-slate-500 font-medium">packs</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              onClick={() => handleSaveStock(item)}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow transition-all"
                            >
                              <Save className="w-3 h-3 text-amber-300" />
                              <span>Update</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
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

export default AdminInventoryPage;
