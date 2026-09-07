import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import ProductCard from '../../components/customer/ProductCard';
import { Search, Filter, ArrowUpDown, PackageX } from 'lucide-react';

const ProductsPage = () => {
  const { t, i18n } = useTranslation();
  const isTa = i18n.language === 'ta';
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const selectedCategory = searchParams.get('category') || 'All';
  const searchQuery = searchParams.get('search') || '';
  const sortOption = searchParams.get('sort') || 'newest';

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [prodRes, catRes] = await Promise.all([
          api.get(`/products?category=${encodeURIComponent(selectedCategory)}&search=${encodeURIComponent(searchQuery)}&sort=${sortOption}`),
          api.get('/categories')
        ]);

        if (prodRes.data.success) {
          setProducts(prodRes.data.products);
        }
        if (catRes.data.success) {
          setCategories(catRes.data.categories);
        }
      } catch (err) {
        console.error('Error loading products:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedCategory, searchQuery, sortOption]);

  const handleCategorySelect = (catName) => {
    const params = new URLSearchParams(searchParams);
    if (catName === 'All') {
      params.delete('category');
    } else {
      params.set('category', catName);
    }
    setSearchParams(params);
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    const params = new URLSearchParams(searchParams);
    if (val) {
      params.set('search', val);
    } else {
      params.delete('search');
    }
    setSearchParams(params);
  };

  const handleSortChange = (e) => {
    const val = e.target.value;
    const params = new URLSearchParams(searchParams);
    params.set('sort', val);
    setSearchParams(params);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Title */}
      <div>
        <h1 className="text-3xl font-black text-gray-900">
          {t('nav.products')}
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          {isTa ? 'எங்கள் கடையில் கிடைக்கும் அனைத்து உயர்தர பருப்பு மற்றும் மளிகைப் பொருட்கள்' : 'Browse our complete catalog of pulses, dals, grains and spices'}
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200 flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search Input */}
        <div className="relative w-full md:w-96">
          <Search className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder={t('product.searchPlaceholder')}
            className="w-full pl-11 pr-4 py-2.5 bg-gray-50 rounded-xl text-sm border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white transition-all"
          />
        </div>

        {/* Sort Selector */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <ArrowUpDown className="w-4 h-4 text-gray-500 shrink-0" />
          <span className="text-xs font-bold text-gray-700 whitespace-nowrap">{t('product.sortBy')}:</span>
          <select
            value={sortOption}
            onChange={handleSortChange}
            className="px-3.5 py-2.5 bg-gray-50 rounded-xl text-xs font-semibold border border-gray-200 text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            <option value="newest">{t('product.sortNewest')}</option>
            <option value="price-low">{t('product.sortPriceLow')}</option>
            <option value="price-high">{t('product.sortPriceHigh')}</option>
            <option value="name">{t('product.sortName')}</option>
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => handleCategorySelect('All')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            selectedCategory === 'All'
              ? 'bg-emerald-800 text-white shadow'
              : 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-200'
          }`}
        >
          {t('product.allCategories')}
        </button>

        {categories.map((cat) => (
          <button
            key={cat._id}
            onClick={() => handleCategorySelect(cat.name)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              selectedCategory === cat.name
                ? 'bg-emerald-800 text-white shadow'
                : 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-200'
            }`}
          >
            {isTa ? cat.nameTamil : cat.name}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="bg-gray-100 animate-pulse h-72 rounded-2xl" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 space-y-4 max-w-md mx-auto">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto text-gray-400">
            <PackageX className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-gray-800 text-lg">
            {isTa ? 'பொருட்கள் எதுவும் கிடைக்கவில்லை' : 'No products found'}
          </h3>
          <p className="text-xs text-gray-500">
            {isTa ? 'வேறு தேடல் சொல் அல்லது பிரிவை முயற்சித்துப் பார்க்கவும்.' : 'Try adjusting your search query or category selection.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductsPage;
