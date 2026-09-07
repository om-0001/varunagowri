import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useShop } from '../../context/ShopContext';
import LanguageSwitcher from './LanguageSwitcher';
import { ShoppingBag, User, LogOut, Menu, X, Store, MapPin, Package } from 'lucide-react';

const Navbar = () => {
  const { t, i18n } = useTranslation();
  const { user, isCustomer, logout } = useAuth();
  const { itemCount } = useCart();
  const { shopInfo } = useShop();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isTa = i18n.language === 'ta';

  const navLinks = [
    { path: '/', label: t('nav.home') },
    { path: '/products', label: t('nav.products') },
    { path: '/about', label: t('nav.about') },
    { path: '/location', label: t('nav.location') },
  ];

  return (
    <header className="sticky top-0 z-40 bg-emerald-900 text-white shadow-md">
      {/* Top Banner */}
      <div className="bg-emerald-950 text-emerald-200 text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-mx-auto flex justify-between items-center px-2">
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-emerald-400" />
            <span>{shopInfo.city}</span>
            <span className="hidden sm:inline text-emerald-500">|</span>
            <span className="hidden sm:inline text-emerald-300">
              {isTa ? `உரிமையாளர்: ${shopInfo.ownerName}` : `Owner: ${shopInfo.ownerName}`}
            </span>
          </div>
          <LanguageSwitcher />
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-emerald-500 flex items-center justify-center text-emerald-950 font-bold shadow-md group-hover:scale-105 transition-transform">
              <Store className="w-6 h-6 text-emerald-950" />
            </div>
            <div>
              <span className="font-extrabold text-base sm:text-lg tracking-tight block leading-tight text-white group-hover:text-emerald-200 transition-colors">
                {t('brand.name')}
              </span>
              <span className="text-[10px] sm:text-xs text-emerald-300 block font-light">
                {isTa ? 'மொடச்சூர் பருப்பு கடை' : 'Modachuru Paruppu Kadai'}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => {
              const active = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`text-sm font-medium transition-colors hover:text-amber-300 ${
                    active ? 'text-amber-400 font-bold border-b-2 border-amber-400 pb-0.5' : 'text-emerald-100'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-4">
            {/* Cart Button */}
            <Link
              to="/cart"
              className="relative p-2 text-emerald-100 hover:text-amber-300 transition-colors rounded-lg hover:bg-emerald-800/50"
              title={t('nav.cart')}
            >
              <ShoppingBag className="w-6 h-6" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-amber-400 text-emerald-950 text-xs font-black w-5 h-5 rounded-full flex items-center justify-center shadow-md animate-pulse">
                  {itemCount}
                </span>
              )}
            </Link>

            {/* Auth / Account Buttons */}
            {user ? (
              <div className="hidden sm:flex items-center gap-3">
                <Link
                  to="/orders"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-xs font-semibold transition-colors"
                >
                  <Package className="w-4 h-4 text-amber-300" />
                  <span>{t('nav.myOrders')}</span>
                </Link>

                <Link
                  to="/account"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-xs font-semibold transition-colors"
                >
                  <User className="w-4 h-4 text-emerald-300" />
                  <span>{user.name.split(' ')[0]}</span>
                </Link>

                <button
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  className="p-1.5 text-emerald-300 hover:text-red-300 transition-colors"
                  title={t('nav.logout')}
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 text-xs font-semibold text-emerald-100 hover:text-white transition-colors"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-1.5 text-xs font-semibold bg-amber-400 hover:bg-amber-300 text-emerald-950 rounded-lg shadow transition-all hover:scale-105"
                >
                  {t('nav.register')}
                </Link>
              </div>
            )}

            {/* Mobile Hamburger Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-emerald-100 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-emerald-950 border-t border-emerald-800 px-4 pt-3 pb-6 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-emerald-100 hover:text-amber-300"
            >
              {link.label}
            </Link>
          ))}

          <div className="pt-3 border-t border-emerald-800/60">
            {user ? (
              <div className="space-y-2">
                <Link
                  to="/orders"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 py-2 text-sm font-medium text-amber-300"
                >
                  <Package className="w-4 h-4" />
                  {t('nav.myOrders')}
                </Link>
                <Link
                  to="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 py-2 text-sm font-medium text-emerald-200"
                >
                  <User className="w-4 h-4" />
                  {t('nav.account')} ({user.name})
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                    navigate('/');
                  }}
                  className="flex items-center gap-2 py-2 text-sm font-medium text-red-400"
                >
                  <LogOut className="w-4 h-4" />
                  {t('nav.logout')}
                </button>
              </div>
            ) : (
              <div className="flex gap-3 pt-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2 bg-emerald-800 text-white rounded-lg text-sm font-medium"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2 bg-amber-400 text-emerald-950 rounded-lg text-sm font-bold"
                >
                  {t('nav.register')}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
