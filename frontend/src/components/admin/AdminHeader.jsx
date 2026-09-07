import React from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import LanguageSwitcher from '../common/LanguageSwitcher';
import { Bell, Search, UserCheck } from 'lucide-react';

const AdminHeader = ({ title }) => {
  const { user } = useAuth();
  const { i18n } = useTranslation();
  const isTa = i18n.language === 'ta';

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-6 py-4 flex items-center justify-between shadow-sm">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-black text-slate-800 tracking-tight">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-4">
        <LanguageSwitcher />

        <div className="h-6 w-px bg-slate-200" />

        {/* Notifications */}
        <button className="relative p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full ring-2 ring-white" />
        </button>

        {/* Owner Profile */}
        <div className="flex items-center gap-3 pl-2">
          <div className="w-9 h-9 rounded-full bg-emerald-700 text-white font-bold flex items-center justify-center text-xs shadow-sm">
            PK
          </div>
          <div className="hidden sm:block">
            <span className="text-xs font-bold text-slate-800 block">
              Prabhu K
            </span>
            <span className="text-[10px] text-emerald-700 font-semibold block">
              {isTa ? 'கடை உரிமையாளர்' : 'Shop Owner'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
