import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ShieldCheck, Lock, Mail, Store, ArrowRight } from 'lucide-react';

const AdminLoginPage = () => {
  const { t, i18n } = useTranslation();
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const isTa = i18n.language === 'ta';

  const [email, setEmail] = useState('prabu7077@gmail.com');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await login(email, password);
      if (res.success && res.user.role === 'owner') {
        showToast(isTa ? 'உரிமையாளர் போர்டல் அணுகல் அனுமதிக்கப்பட்டது' : 'Owner login successful', 'success');
        navigate('/admin/dashboard');
      } else {
        showToast(isTa ? 'அணுகல் மறுக்கப்பட்டது. உரிமையாளர் மட்டுமே உள்நுழைய முடியும்.' : 'Access denied. Owner authorization required.', 'error');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Invalid owner credentials', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-10 max-w-md w-full shadow-2xl space-y-8">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-emerald-500 text-slate-950 flex items-center justify-center mx-auto shadow-xl">
            <Store className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-white tracking-tight">
              Varuna Gowri Modachuru Paruppu Kadai
            </h1>
            <p className="text-amber-400 font-bold text-sm mt-1 uppercase tracking-wider">
              {t('admin.portalTitle')}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Owner: Prabhu K (Puliampatti, Erode)
            </p>
          </div>
        </div>

        <form onSubmit={handleAdminLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Owner Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="prabu7077@gmail.com"
                className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Owner Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white font-bold rounded-xl text-sm shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4 text-amber-300" />
            <span>{loading ? 'Authenticating...' : 'Sign In as Owner'}</span>
          </button>
        </form>

        <div className="text-center pt-2 text-[11px] text-slate-500">
          Private Owner Portal &bull; Unauthorized access is prohibited
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
