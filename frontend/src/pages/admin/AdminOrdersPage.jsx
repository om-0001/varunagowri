import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminHeader from '../../components/admin/AdminHeader';
import { ShoppingBag, Eye, Phone, Calendar, Clock, User, FileText, CheckCircle, Tag, ExternalLink, Trash2 } from 'lucide-react';

const AdminOrdersPage = () => {
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();
  const isTa = i18n.language === 'ta';

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedOrderModal, setSelectedOrderModal] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/orders?status=${statusFilter}`);
      if (res.data.success) {
        setOrders(res.data.orders);
      }
    } catch (err) {
      console.error('Error fetching admin orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const res = await api.put(`/admin/orders/${orderId}/status`, { status: newStatus });
      if (res.data.success) {
        showToast(isTa ? `ஆர்டர் நிலை ${t('status.' + newStatus)} என மாற்றப்பட்டது` : `Order status updated to ${newStatus}`, 'success');
        if (selectedOrderModal && selectedOrderModal._id === orderId) {
          setSelectedOrderModal({ ...selectedOrderModal, status: newStatus });
        }
        fetchOrders();
      }
    } catch (err) {
      showToast('Failed to update order status', 'error');
    }
  };

  const handleDeleteOrder = async (orderId, orderNum) => {
    if (!window.confirm(`Are you sure you want to delete pre-order ${orderNum}?`)) return;

    try {
      const res = await api.delete(`/admin/orders/${orderId}`);
      if (res.data.success) {
        showToast(isTa ? `ஆர்டர் ${orderNum} நீக்கப்பட்டது` : `Order ${orderNum} deleted successfully`, 'success');
        if (selectedOrderModal && selectedOrderModal._id === orderId) {
          setSelectedOrderModal(null);
        }
        fetchOrders();
      }
    } catch (err) {
      showToast('Failed to delete order', 'error');
    }
  };

  const statusFilters = ['ALL', 'PLACED', 'CONFIRMED', 'PREPARING', 'READY', 'COLLECTED', 'REJECTED'];

  const statusColors = {
    PLACED: 'bg-amber-100 text-amber-800 border-amber-300',
    CONFIRMED: 'bg-blue-100 text-blue-800 border-blue-300',
    PREPARING: 'bg-purple-100 text-purple-800 border-purple-300',
    READY: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    COLLECTED: 'bg-gray-100 text-gray-700 border-gray-300',
    REJECTED: 'bg-red-100 text-red-800 border-red-300'
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader title={isTa ? 'முன்பதிவுகள் மேலாண்மை' : 'Pre-Order Management'} />

        <main className="p-6 sm:p-8 space-y-6">
          {/* Status Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {statusFilters.map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  statusFilter === st
                    ? 'bg-slate-900 text-amber-400 shadow'
                    : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                {st === 'ALL' ? (isTa ? 'அனைத்தும்' : 'ALL') : t(`status.${st}`)}
              </button>
            ))}
          </div>

          {/* Orders Table */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
            {loading ? (
              <div className="p-12 text-center text-xs text-slate-400">{t('common.loading')}</div>
            ) : orders.length === 0 ? (
              <div className="p-12 text-center text-xs text-slate-500 font-medium">
                {isTa ? 'முன்பதிவுகள் எதுவும் இல்லை' : 'No pre-orders found for this status.'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                      <th className="py-3 px-4">Order ID</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Items Summary</th>
                      <th className="py-3 px-4">Total Bill</th>
                      <th className="py-3 px-4">Pickup Date/Time</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {orders.map((order) => {
                      const firstItem = order.items[0];
                      const otherCount = order.items.length - 1;

                      return (
                        <tr key={order._id} className="hover:bg-slate-50 transition-colors">
                          {/* Clickable Order ID */}
                          <td className="py-4 px-4">
                            <button
                              onClick={() => setSelectedOrderModal(order)}
                              className="font-black text-emerald-800 hover:text-emerald-950 hover:underline flex items-center gap-1.5 group"
                              title="Click to view full order details"
                            >
                              <span>{order.orderNumber}</span>
                              <ExternalLink className="w-3 h-3 text-emerald-600 opacity-60 group-hover:opacity-100" />
                            </button>
                          </td>

                          {/* Customer Info */}
                          <td className="py-4 px-4">
                            <span className="font-bold text-slate-900 block">{order.customerName}</span>
                            <span className="text-slate-500 flex items-center gap-1 mt-0.5 font-medium">
                              <Phone className="w-3 h-3 text-slate-400" />
                              {order.phone}
                            </span>
                          </td>

                          {/* Compact Clean Items Summary */}
                          <td className="py-4 px-4">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-800">
                                  {order.items.length} {isTa ? 'பொருட்கள்' : 'Items'}
                                </span>
                                {order.items.some(i => i.isCustom) && (
                                  <span className="text-[9px] font-black bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded border border-amber-300">
                                    CUSTOM SIZE
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-500 font-medium line-clamp-1 max-w-xs">
                                {firstItem ? (isTa ? firstItem.nameTamil || firstItem.name : firstItem.name) : ''}
                                {otherCount > 0 && ` +${otherCount} more`}
                              </p>
                              <button
                                onClick={() => setSelectedOrderModal(order)}
                                className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-700 hover:text-emerald-950 underline mt-0.5"
                              >
                                <Eye className="w-3 h-3" />
                                <span>{isTa ? 'ஆர்டர் விவரங்களை பார்க்க' : 'View Full Order'}</span>
                              </button>
                            </div>
                          </td>

                          {/* Total Bill Amount */}
                          <td className="py-4 px-4 font-black text-emerald-900 text-base">
                            ₹{order.totalAmount}
                          </td>

                          {/* Pickup Schedule */}
                          <td className="py-4 px-4">
                            <span className="font-bold text-slate-800 block">{order.pickupDate}</span>
                            <span className="text-slate-500 text-[11px] font-medium">{order.pickupTime}</span>
                          </td>

                          {/* Status Badge */}
                          <td className="py-4 px-4">
                            <span className={`px-2.5 py-1 rounded-full font-extrabold border text-[10px] ${statusColors[order.status]}`}>
                              {t(`status.${order.status}`)}
                            </span>
                          </td>

                          {/* Quick Workflow Action Buttons */}
                          <td className="py-4 px-4 text-right">
                            <div className="flex flex-wrap justify-end gap-1.5">
                              {order.status === 'PLACED' && (
                                <button
                                  onClick={() => handleUpdateStatus(order._id, 'CONFIRMED')}
                                  className="px-2.5 py-1 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-lg text-[10px]"
                                >
                                  Confirm
                                </button>
                              )}
                              {(order.status === 'PLACED' || order.status === 'CONFIRMED') && (
                                <button
                                  onClick={() => handleUpdateStatus(order._id, 'PREPARING')}
                                  className="px-2.5 py-1 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-lg text-[10px]"
                                >
                                  Preparing
                                </button>
                              )}
                              {(order.status === 'CONFIRMED' || order.status === 'PREPARING') && (
                                <button
                                  onClick={() => handleUpdateStatus(order._id, 'READY')}
                                  className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg text-[10px]"
                                >
                                  Ready
                                </button>
                              )}
                              {order.status === 'READY' && (
                                <button
                                  onClick={() => handleUpdateStatus(order._id, 'COLLECTED')}
                                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-900 text-amber-300 font-bold rounded-lg text-[10px]"
                                >
                                  Collected
                                </button>
                              )}
                              {order.status !== 'COLLECTED' && order.status !== 'REJECTED' && (
                                <button
                                  onClick={() => handleUpdateStatus(order._id, 'REJECTED')}
                                  className="px-2.5 py-1 bg-red-100 hover:bg-red-200 text-red-700 font-bold rounded-lg text-[10px]"
                                >
                                  Reject
                                </button>
                              )}
                              <button
                                onClick={() => setSelectedOrderModal(order)}
                                className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-[10px] border border-slate-300"
                                title="View Order Details"
                              >
                                View
                              </button>
                              <button
                                onClick={() => handleDeleteOrder(order._id, order.orderNumber)}
                                className="p-1 bg-red-50 hover:bg-red-100 text-red-600 font-bold rounded-lg text-[10px] border border-red-200"
                                title="Delete Order"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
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

      {/* FULL ORDER DETAILS MODAL WINDOW */}
      {selectedOrderModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl space-y-6 border border-slate-100 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex justify-between items-center border-b border-slate-100 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <span className="font-black text-xl text-emerald-950">
                    {selectedOrderModal.orderNumber}
                  </span>
                  <span className={`px-3 py-1 rounded-full font-extrabold border text-xs ${statusColors[selectedOrderModal.status]}`}>
                    {t(`status.${selectedOrderModal.status}`)}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {isTa ? 'ஆர்டர் விவரங்கள் மற்றும் பொருட்கள் பட்டியல்' : 'Complete customer order breakdown and pickup details'}
                </p>
              </div>

              <button
                onClick={() => setSelectedOrderModal(null)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors font-bold text-lg"
              >
                ✕
              </button>
            </div>

            {/* Customer & Schedule Info Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Customer Details</span>
                </span>
                <div className="space-y-1">
                  <span className="font-bold text-slate-900 text-sm block">{selectedOrderModal.customerName}</span>
                  <a
                    href={`tel:${selectedOrderModal.phone}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 hover:text-emerald-950 underline bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200"
                  >
                    <Phone className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Call: {selectedOrderModal.phone}</span>
                  </a>
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-600" />
                  <span>Pickup Schedule</span>
                </span>
                <div className="space-y-1 text-xs font-bold text-slate-800">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>Date: {selectedOrderModal.pickupDate}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Time: {selectedOrderModal.pickupTime}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Itemized Bill Breakdown Table */}
            <div className="space-y-3">
              <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-2">
                <ShoppingBag className="w-4 h-4 text-emerald-700" />
                <span>Order Items ({selectedOrderModal.items.length})</span>
              </h4>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-sm">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                      <th className="py-2.5 px-3">Item</th>
                      <th className="py-2.5 px-3">Pack Size</th>
                      <th className="py-2.5 px-3">Unit Price</th>
                      <th className="py-2.5 px-3 text-center">Qty</th>
                      <th className="py-2.5 px-3 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {selectedOrderModal.items.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={item.image || '/images/shop/pulses_sacks.jpg'}
                              alt={item.name}
                              className="w-10 h-10 object-cover rounded-lg border border-slate-200"
                            />
                            <div>
                              <span className="font-bold text-slate-900 block">{isTa ? item.nameTamil || item.name : item.name}</span>
                              {isTa && item.name && (
                                <span className="text-[10px] text-slate-400">{item.name}</span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-800 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200">
                              {item.packSize} {item.unit}
                            </span>
                            {item.isCustom && (
                              <span className="text-[9px] font-black bg-amber-200 text-amber-950 px-1.5 py-0.5 rounded">
                                CUSTOM
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-700">
                          ₹{item.priceAtPurchase || item.price}
                        </td>
                        <td className="py-3 px-3 text-center font-extrabold text-slate-900">
                          {item.quantity}
                        </td>
                        <td className="py-3 px-3 text-right font-black text-emerald-800 text-sm">
                          ₹{item.subtotal || ((item.priceAtPurchase || item.price) * item.quantity)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Special Notes */}
            {selectedOrderModal.note && (
              <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 space-y-1">
                <span className="text-[10px] font-bold text-amber-900 uppercase tracking-wider block">Special Note from Customer:</span>
                <p className="text-xs text-amber-950 italic">{selectedOrderModal.note}</p>
              </div>
            )}

            {/* Total Amount Banner */}
            <div className="p-4 rounded-2xl bg-slate-900 text-white flex justify-between items-center">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Total Order Bill Amount
              </span>
              <span className="text-2xl font-black text-amber-400">
                ₹{selectedOrderModal.totalAmount}
              </span>
            </div>

            {/* Status Update Actions inside Modal */}
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                Update Status Workflow:
              </span>
              <div className="flex flex-wrap gap-2">
                {selectedOrderModal.status === 'PLACED' && (
                  <button
                    onClick={() => handleUpdateStatus(selectedOrderModal._id, 'CONFIRMED')}
                    className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-xl text-xs shadow"
                  >
                    Confirm Order
                  </button>
                )}
                {(selectedOrderModal.status === 'PLACED' || selectedOrderModal.status === 'CONFIRMED') && (
                  <button
                    onClick={() => handleUpdateStatus(selectedOrderModal._id, 'PREPARING')}
                    className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl text-xs shadow"
                  >
                    Set to Preparing
                  </button>
                )}
                {(selectedOrderModal.status === 'CONFIRMED' || selectedOrderModal.status === 'PREPARING') && (
                  <button
                    onClick={() => handleUpdateStatus(selectedOrderModal._id, 'READY')}
                    className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs shadow"
                  >
                    Set to Ready for Pickup
                  </button>
                )}
                {selectedOrderModal.status === 'READY' && (
                  <button
                    onClick={() => handleUpdateStatus(selectedOrderModal._id, 'COLLECTED')}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-amber-300 font-bold rounded-xl text-xs shadow"
                  >
                    Mark as Collected
                  </button>
                )}
                {selectedOrderModal.status !== 'COLLECTED' && selectedOrderModal.status !== 'REJECTED' && (
                  <button
                    onClick={() => handleUpdateStatus(selectedOrderModal._id, 'REJECTED')}
                    className="px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 font-bold rounded-xl text-xs"
                  >
                    Reject Order
                  </button>
                )}
                <button
                  onClick={() => handleDeleteOrder(selectedOrderModal._id, selectedOrderModal.orderNumber)}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Order</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrdersPage;
