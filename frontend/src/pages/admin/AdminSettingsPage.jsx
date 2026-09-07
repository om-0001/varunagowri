import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useShop } from '../../context/ShopContext';
import api from '../../services/api';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminHeader from '../../components/admin/AdminHeader';
import { Store, User, Phone, MapPin, ExternalLink, Save, Lock, ShieldCheck } from 'lucide-react';

const AdminSettingsPage = () => {
  const { t, i18n } = useTranslation();
  const { user, updateUserProfile } = useAuth();
  const { fetchShopInfo } = useShop();
  const { showToast } = useToast();
  const isTa = i18n.language === 'ta';

  const [name, setName] = useState(user?.name || 'Prabhu K');
  const [phone, setPhone] = useState(user?.phone || '9876543210');
  const [address, setAddress] = useState(user?.address || 'Main Bazaar Road, Puliampatti');
  const [city, setCity] = useState(user?.city || 'Erode');
  const [pincode, setPincode] = useState(user?.pincode || '638459');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const handleUpdateOwnerSettings = async (e) => {
    e.preventDefault();
    if (!name || !phone) {
      showToast(isTa ? 'பெயர் மற்றும் மொபைல் எண் அவசியம்' : 'Name and Phone number are required', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name,
        phone,
        address,
        city,
        pincode,
      };

      if (newPassword && newPassword.trim().length >= 6) {
        payload.newPassword = newPassword;
      }

      const res = await api.put('/auth/profile', payload);

      if (res.data.success) {
        updateUserProfile(res.data.user);
        await fetchShopInfo();
        showToast(
          isTa
            ? 'உரிமையாளர் தொடர்பு மற்றும் முகவரி தகவல்கள் வெற்றிகரமாக புதுப்பிக்கப்பட்டன!'
            : 'Owner contact details and address updated successfully!',
          'success'
        );
        setNewPassword('');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update owner settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader title={isTa ? 'உரிமையாளர் & கடை அமைப்புகள்' : 'Owner & Shop Settings'} />

        <main className="p-6 sm:p-8 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-8 max-w-4xl">
            {/* Header Profile Badge */}
            <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
              <div className="w-14 h-14 rounded-2xl bg-amber-400 text-slate-950 font-black text-xl flex items-center justify-center shadow">
                PK
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {user?.name || 'Prabhu K'}
                </h2>
                <p className="text-xs text-emerald-800 font-semibold flex items-center gap-1 mt-0.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>{isTa ? 'கடை உரிமையாளர்' : 'Shop Owner'} &bull; Varuna Gowri Modachuru Paruppu Kadai</span>
                </p>
              </div>
            </div>

            {/* Editable Form for Owner Phone Number & Address */}
            <form onSubmit={handleUpdateOwnerSettings} className="space-y-6">
              <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                <User className="w-5 h-5 text-emerald-700" />
                <span>{isTa ? 'உரிமையாளர் தொடர்பு & முகவரி விவரங்கள்' : 'Edit Owner Contact & Store Address'}</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isTa ? 'உரிமையாளர் பெயர்' : 'Owner Name'} *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isTa ? 'மொபைல் போன் எண்' : 'Owner Phone Number'} *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9876543210"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isTa ? 'கடை முகவரி (Address)' : 'Store Address'} *
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <textarea
                      rows="2"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Main Bazaar Road, Puliampatti"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isTa ? 'ஊர் / மாவட்டம் (City / District)' : 'City / District'} *
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isTa ? 'அஞ்சல் குறியீடு (Pincode)' : 'Pincode'} *
                  </label>
                  <input
                    type="text"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                  />
                </div>

                <div className="sm:col-span-2 pt-2 border-t border-slate-100">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isTa ? 'புதிய கடவுச்சொல் (மாற்ற விருப்பப்பட்டால்)' : 'Change Owner Password (Optional)'}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder={isTa ? 'குறைந்தது 6 எழுத்துகள்' : 'Leave empty to keep current password'}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-lg transition-all hover:scale-[1.02]"
                >
                  <Save className="w-4 h-4 text-amber-300" />
                  <span>{saving ? t('common.loading') : (isTa ? 'அமைப்புகளைச் சேமி' : 'Save Owner Settings')}</span>
                </button>
              </div>
            </form>

            {/* Readonly Reference Info */}
            <div className="pt-6 border-t border-slate-100 space-y-3 text-xs">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                <span className="font-bold text-slate-700 uppercase tracking-wider block">Owner Email</span>
                <span className="text-slate-900 font-bold text-sm block">prabu7077@gmail.com</span>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                <span className="font-bold text-slate-700 uppercase tracking-wider block">Google Maps Location</span>
                <a
                  href="https://maps.app.goo.gl/x3zpGAnvgUgG1Z93A?g_st=aw"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-700 font-bold hover:underline flex items-center gap-1.5"
                >
                  <span>https://maps.app.goo.gl/x3zpGAnvgUgG1Z93A?g_st=aw</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminSettingsPage;
