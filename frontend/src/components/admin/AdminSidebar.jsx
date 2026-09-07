import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  FolderPlus,
  Image as ImageIcon,
  ShoppingBag,
  Warehouse,
  Users,
  BarChart3,
  Settings,
  LogOut,
  Store
} from 'lucide-react';

const AdminSidebar = () => {
  const { t, i18n } = useTranslation();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const isTa = i18n.language === 'ta';

  const menuItems = [
    { path: '/admin/dashboard', icon: LayoutDashboard, label: isTa ? 'டாஷ்போர்டு' : 'Dashboard' },
    { path: '/admin/products', icon: Package, label: isTa ? 'பொருட்கள்' : 'Products' },
    { path: '/admin/products/add', icon: PlusCircle, label: isTa ? 'பொருள் சேர்க்க' : 'Add Product' },
    { path: '/admin/categories', icon: FolderPlus, label: isTa ? 'பிரிவு மேலாண்மை' : 'Categories' },
    { path: '/admin/photos', icon: ImageIcon, label: isTa ? 'கடை புகைப்படங்கள்' : 'Shop Photos' },
    { path: '/admin/orders', icon: ShoppingBag, label: isTa ? 'முன்பதிவுகள்' : 'Pre-Orders' },
    { path: '/admin/inventory', icon: Warehouse, label: isTa ? 'சரக்கு இருப்பு' : 'Inventory' },
    { path: '/admin/customers', icon: Users, label: isTa ? 'வாடிக்கையாளர்கள்' : 'Customers' },
    { path: '/admin/reports', icon: BarChart3, label: isTa ? 'அறிக்கைகள்' : 'Reports' },
    { path: '/admin/settings', icon: Settings, label: isTa ? 'அமைப்புகள்' : 'Settings' },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col h-screen sticky top-0 border-r border-slate-800 shadow-xl">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-400 to-emerald-500 flex items-center justify-center text-slate-950 font-bold shadow">
          <Store className="w-5 h-5 text-slate-950" />
        </div>
        <div>
          <h2 className="font-extrabold text-white text-sm tracking-tight leading-tight line-clamp-1">
            {t('brand.name')}
          </h2>
          <span className="text-[10px] text-amber-400 font-semibold tracking-wider uppercase block">
            {isTa ? 'உரிமையாளர் போர்டல்' : 'Owner Central'}
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all ${
                  isActive
                    ? 'bg-emerald-600 text-white font-bold shadow-md shadow-emerald-900/40'
                    : 'hover:bg-slate-800 hover:text-white text-slate-400'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Logout & View Shop */}
      <div className="p-4 border-t border-slate-800 space-y-2">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full py-2 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded-xl text-xs font-bold transition-colors"
        >
          <span>{t('admin.viewShop')}</span>
        </a>
        <button
          onClick={() => {
            logout();
            navigate('/admin/login');
          }}
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-950/40 hover:text-red-300 w-full transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>{t('nav.logout')}</span>
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
