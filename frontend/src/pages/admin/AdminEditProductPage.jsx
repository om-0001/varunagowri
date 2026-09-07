import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminHeader from '../../components/admin/AdminHeader';
import { ArrowLeft, Save, Upload, Plus, Trash2, Layers, CheckCircle, Tag } from 'lucide-react';

const AdminEditProductPage = () => {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const isTa = i18n.language === 'ta';

  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [nameTamil, setNameTamil] = useState('');
  const [category, setCategory] = useState('');
  const [categoriesList, setCategoriesList] = useState([]);
  const [description, setDescription] = useState('');
  const [descriptionTamil, setDescriptionTamil] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState('/images/shop/pulses_sacks.jpg');
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Pricing Mode: 'single' vs 'multi'
  const [pricingMode, setPricingMode] = useState('multi');

  const [allowCustomSize, setAllowCustomSize] = useState(true);

  // Single Size State
  const [singlePrice, setSinglePrice] = useState(140);
  const [singleUnit, setSingleUnit] = useState('kg');
  const [singleStock, setSingleStock] = useState(50);

  // Multiple Pack Sizes State
  const [variants, setVariants] = useState([]);

  const realPhotos = [
    { url: '/images/shop/pulses_sacks.jpg', label: 'Burlap Dals Sacks' },
    { url: '/images/shop/spices_bins.jpg', label: 'Spices & Turmeric' },
    { url: '/images/shop/red_chillies.jpg', label: 'Dry Red Chillies' },
    { url: '/images/shop/grains_sacks.jpg', label: 'Grains & Peanuts' },
    { url: '/images/shop/shop_interior.jpg', label: 'Shop Interior' },
  ];

  const quickSizePresets = [
    { size: 100, unit: 'g', defaultPrice: 90 },
    { size: 250, unit: 'g', defaultPrice: 220 },
    { size: 500, unit: 'g', defaultPrice: 430 },
    { size: 1, unit: 'kg', defaultPrice: 850 },
    { size: 2, unit: 'kg', defaultPrice: 1680 },
    { size: 5, unit: 'kg', defaultPrice: 4150 },
    { size: 10, unit: 'kg', defaultPrice: 8200 },
    { size: 25, unit: 'kg', defaultPrice: 20000 },
    { size: 50, unit: 'kg', defaultPrice: 39500 }
  ];

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await api.get('/categories');
        if (res.data.success) {
          setCategoriesList(res.data.categories);
        }
      } catch (err) {
        console.error('Error fetching categories:', err);
      }
    };

    const fetchProduct = async () => {
      try {
        const res = await api.get(`/products/${id}`);
        if (res.data.success) {
          const p = res.data.product;
          setName(p.name);
          setNameTamil(p.nameTamil);
          setCategory(p.category);
          setDescription(p.description || '');
          setDescriptionTamil(p.descriptionTamil || '');
          setSelectedPhoto(p.image);
          setAllowCustomSize(p.allowCustomSize !== undefined ? p.allowCustomSize : true);

          if (p.variants && p.variants.length > 1) {
            setPricingMode('multi');
            setVariants(p.variants);
          } else if (p.variants && p.variants.length === 1) {
            setPricingMode('single');
            const singleV = p.variants[0];
            setSinglePrice(singleV.price);
            setSingleUnit(singleV.unit);
            setSingleStock(singleV.stock);
            setVariants(p.variants);
          } else {
            setPricingMode('single');
            setSinglePrice(p.price);
            setSingleUnit(p.unit || 'kg');
            setSingleStock(p.stock);
            setVariants([
              { _id: `v_${p._id}`, size: 1, unit: p.unit || 'kg', price: p.price, stock: p.stock, isAvailable: p.isAvailable }
            ]);
          }
        }
      } catch (err) {
        showToast('Failed to fetch product details', 'error');
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
    fetchProduct();
  }, [id]);

  const handleAddPresetVariant = (preset) => {
    const exists = variants.some(v => Number(v.size) === preset.size && v.unit === preset.unit);
    if (exists) {
      showToast(isTa ? 'இந்த அளவு ஏற்கனவே பட்டியலிடப்பட்டுள்ளது' : 'This pack size is already in the list', 'info');
      return;
    }
    setVariants([
      ...variants,
      {
        _id: `v_${Date.now()}`,
        size: preset.size,
        unit: preset.unit,
        price: preset.defaultPrice,
        stock: 10,
        isAvailable: true
      }
    ]);
  };

  const handleAddCustomVariant = () => {
    setVariants([
      ...variants,
      {
        _id: `v_${Date.now()}`,
        size: 5,
        unit: 'kg',
        price: 500,
        stock: 10,
        isAvailable: true
      }
    ]);
  };

  const handleUpdateVariant = (index, field, value) => {
    const updated = [...variants];
    updated[index][field] = value;
    setVariants(updated);
  };

  const handleDeleteVariant = (index) => {
    if (variants.length <= 1) {
      showToast(isTa ? 'குறைந்தது ஒரு பேக் அளவு இருக்க வேண்டும்' : 'Product must have at least one pack size', 'error');
      return;
    }
    setVariants(variants.filter((_, idx) => idx !== index));
  };

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (f) {
      setFile(f);
      setFilePreview(URL.createObjectURL(f));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !nameTamil) {
      showToast('Please fill required fields (Name EN, Name TA)', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('nameTamil', nameTamil);
      formData.append('category', category);
      formData.append('description', description);
      formData.append('descriptionTamil', descriptionTamil);
      formData.append('allowCustomSize', allowCustomSize);

      if (pricingMode === 'single') {
        formData.append('price', singlePrice);
        formData.append('unit', singleUnit);
        formData.append('stock', singleStock);
        const singleVar = [{
          _id: variants[0]?._id || `v_${Date.now()}`,
          size: 1,
          unit: singleUnit,
          price: Number(singlePrice),
          stock: Number(singleStock),
          isAvailable: Number(singleStock) > 0
        }];
        formData.append('variants', JSON.stringify(singleVar));
      } else {
        if (variants.length === 0) {
          showToast('Please add at least one pack size', 'error');
          setSubmitting(false);
          return;
        }
        formData.append('variants', JSON.stringify(variants));
      }

      if (file) {
        formData.append('image', file);
      } else {
        formData.append('image', selectedPhoto);
      }

      const res = await api.put(`/products/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        showToast(isTa ? 'பொருள் புதுப்பிக்கப்பட்டது' : 'Product updated successfully', 'success');
        navigate('/admin/products');
      }
    } catch (err) {
      showToast('Failed to update product', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-slate-50">
        <AdminSidebar />
        <div className="flex-1 p-8 text-center text-xs text-slate-400">{t('common.loading')}</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader title={isTa ? 'பொருளைத் திருத்து' : 'Edit Product'} />

        <main className="p-6 sm:p-8 space-y-6">
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('common.back')}</span>
          </Link>

          <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-8 max-w-4xl">
            {/* Header Badge */}
            <div className="flex items-center gap-6 pb-4 border-b border-slate-100">
              <img src={filePreview || selectedPhoto} alt="Product" className="w-20 h-20 object-cover rounded-2xl border border-slate-200 shadow-sm" />
              <div>
                <h3 className="font-extrabold text-slate-900 text-lg">{name}</h3>
                <p className="text-xs text-emerald-800 font-bold">{nameTamil}</p>
              </div>
            </div>

            {/* Photo Picker */}
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Change Product Photo
              </label>

              <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                {realPhotos.map((p, idx) => (
                  <div
                    key={idx}
                    onClick={() => { setSelectedPhoto(p.url); setFile(null); setFilePreview(''); }}
                    className={`cursor-pointer rounded-xl overflow-hidden border-2 transition-all aspect-square relative ${
                      selectedPhoto === p.url && !file
                        ? 'border-emerald-600 ring-2 ring-emerald-200'
                        : 'border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <img src={p.url} alt={p.label} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>

              <div className="pt-2 flex items-center gap-4">
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer border border-slate-300">
                  <Upload className="w-4 h-4" />
                  <span>Upload Custom Photo</span>
                  <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                </label>
                {filePreview && (
                  <span className="text-xs text-emerald-700 font-bold">Custom Photo Selected!</span>
                )}
              </div>
            </div>

            {/* Basic Info */}
            <div className="space-y-4">
              <h3 className="font-extrabold text-slate-900 text-sm uppercase tracking-wider border-b border-slate-100 pb-2">
                Basic Information
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Product Name (English) *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Tamil Product Name (தமிழ் பெயர்) *</label>
                  <input
                    type="text"
                    required
                    value={nameTamil}
                    onChange={(e) => setNameTamil(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium"
                  >
                    {categoriesList.map((cat) => (
                      <option key={cat._id} value={cat.name}>
                        {cat.name} ({cat.nameTamil})
                      </option>
                    ))}
                  </select>
                </div>

                {/* ALLOW CUSTOM PACK SIZE TOGGLE */}
                <div className="sm:col-span-2 p-4 bg-amber-50/90 rounded-2xl border border-amber-200/90 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="space-y-0.5">
                    <span className="font-extrabold text-xs text-amber-950 block">
                      {isTa ? '1 கிலோவிற்கு மேல் வாடிக்கையாளர்களுக்கு பிரத்யேக அளவு (Custom Size) அனுமதிக்கலாமா?' : 'Allow Custom Pack Sizes Above 1 kg for Customers'}
                    </span>
                    <span className="text-[11px] text-amber-800 font-medium block">
                      {isTa ? 'இயக்கினால், வாடிக்கையாளர்கள் தங்களுக்கு தேவையான பிரத்யேக எடையை (எ.கா: 3.5kg, 7kg, 15kg) உள்ளிட முடியும்.' : 'When enabled by you, customers can enter custom weight quantities above 1 kg on the shop detail page.'}
                    </span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={allowCustomSize}
                      onChange={(e) => setAllowCustomSize(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                  </label>
                </div>
              </div>
            </div>

            {/* PRICING & PACK SIZES MODE SWITCH */}
            <div className="space-y-4 pt-2">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-100 pb-3 gap-3">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm uppercase tracking-wider flex items-center gap-2">
                    <Layers className="w-4 h-4 text-emerald-700" />
                    <span>PACK SIZE & PRICING TYPE</span>
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Switch between Single Fixed Size product or Multiple Pack Sizes (including sizes above 1 kg).
                  </p>
                </div>

                {/* Mode Selector Toggle Pills */}
                <div className="inline-flex p-1 rounded-2xl bg-slate-100 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setPricingMode('single')}
                    className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all ${
                      pricingMode === 'single'
                        ? 'bg-emerald-800 text-white shadow'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Single Fixed Size
                  </button>
                  <button
                    type="button"
                    onClick={() => setPricingMode('multi')}
                    className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all ${
                      pricingMode === 'multi'
                        ? 'bg-emerald-800 text-white shadow'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Multiple Pack Sizes (Variants)
                  </button>
                </div>
              </div>

              {/* SINGLE SIZE MODE */}
              {pricingMode === 'single' ? (
                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Fixed Price (₹) *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-400">₹</span>
                      <input
                        type="number"
                        required
                        min="0"
                        value={singlePrice}
                        onChange={(e) => setSinglePrice(e.target.value)}
                        placeholder="140"
                        className="w-full pl-7 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-sm font-extrabold text-emerald-800 focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Unit (அலகு) *
                    </label>
                    <select
                      value={singleUnit}
                      onChange={(e) => setSingleUnit(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-800 focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="kg">kg (கிலோ)</option>
                      <option value="g">g (கிராம்)</option>
                      <option value="liter">liter (லிட்டர்)</option>
                      <option value="ml">ml (மி.லி)</option>
                      <option value="pack">pack (பாக்கெட்)</option>
                      <option value="bag">bag (பை)</option>
                      <option value="box">box (பெட்டி)</option>
                      <option value="tin">tin (டின்)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Stock Quantity *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={singleStock}
                      onChange={(e) => setSingleStock(e.target.value)}
                      placeholder="50"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              ) : (
                /* MULTIPLE PACK SIZES MODE */
                <div className="space-y-4">
                  {/* Quick Preset Buttons (including custom sizes above 1 kg e.g. 2kg, 5kg, 10kg, 25kg, 50kg) */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      Quick Add Pack Sizes (Click to add preset):
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {quickSizePresets.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleAddPresetVariant(preset)}
                          className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-bold text-xs transition-all"
                        >
                          + {preset.size} {preset.unit}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Pack Sizes Table */}
                  <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-sm">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                          <th className="py-3 px-3 w-32">Size (அளவு)</th>
                          <th className="py-3 px-3 w-28">Unit (அலகு)</th>
                          <th className="py-3 px-3 w-32">Price (₹) *</th>
                          <th className="py-3 px-3 w-28">Stock Level *</th>
                          <th className="py-3 px-3 text-center">Status</th>
                          <th className="py-3 px-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {variants.map((v, idx) => (
                          <tr key={v._id || v.id || idx} className="hover:bg-slate-50 transition-colors">
                            <td className="py-2.5 px-3">
                              <input
                                type="number"
                                required
                                min="0.01"
                                step="any"
                                value={v.size}
                                onChange={(e) => handleUpdateVariant(idx, 'size', e.target.value)}
                                placeholder="e.g. 5"
                                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500"
                              />
                            </td>
                            <td className="py-2.5 px-3">
                              <select
                                value={v.unit}
                                onChange={(e) => handleUpdateVariant(idx, 'unit', e.target.value)}
                                className="w-full px-2 py-1.5 bg-slate-50 border border-slate-300 rounded-lg font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
                              >
                                <option value="g">g (கிராம்)</option>
                                <option value="kg">kg (கிலோ)</option>
                                <option value="liter">liter (லிட்டர்)</option>
                                <option value="ml">ml (மி.லி)</option>
                                <option value="pack">pack (பாக்கெட்)</option>
                                <option value="bag">bag (பை)</option>
                                <option value="box">box (பெட்டி)</option>
                                <option value="tin">tin (டின்)</option>
                              </select>
                            </td>
                            <td className="py-2.5 px-3">
                              <div className="relative">
                                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 font-bold text-slate-400">₹</span>
                                <input
                                  type="number"
                                  required
                                  min="0"
                                  value={v.price}
                                  onChange={(e) => handleUpdateVariant(idx, 'price', e.target.value)}
                                  placeholder="90"
                                  className="w-full pl-6 pr-2 py-1.5 bg-slate-50 border border-slate-300 rounded-lg font-extrabold text-emerald-800 focus:ring-2 focus:ring-emerald-500"
                                />
                              </div>
                            </td>
                            <td className="py-2.5 px-3">
                              <input
                                type="number"
                                required
                                min="0"
                                value={v.stock}
                                onChange={(e) => handleUpdateVariant(idx, 'stock', e.target.value)}
                                placeholder="50"
                                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500"
                              />
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={v.isAvailable}
                                  onChange={(e) => handleUpdateVariant(idx, 'isAvailable', e.target.checked)}
                                  className="w-4 h-4 text-emerald-600 rounded"
                                />
                                <span className={`text-[10px] font-bold ${v.isAvailable && v.stock > 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                                  {v.isAvailable && v.stock > 0 ? 'Active' : 'Disabled'}
                                </span>
                              </label>
                            </td>
                            <td className="py-2.5 px-3 text-right">
                              <button
                                type="button"
                                onClick={() => handleDeleteVariant(idx)}
                                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Delete Pack Size"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddCustomVariant}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow-sm transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{isTa ? '+ புதிய அளவு சேர்க்க (Add Custom Size)' : '+ Add Custom Size'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Descriptions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">English Description</label>
                <textarea
                  rows="2"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tamil Description (தமிழ் விவரம்)</label>
                <textarea
                  rows="2"
                  value={descriptionTamil}
                  onChange={(e) => setDescriptionTamil(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end border-t border-slate-100">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-lg transition-all hover:scale-[1.02]"
              >
                <Save className="w-4 h-4 text-amber-300" />
                <span>{submitting ? t('common.loading') : 'Update Product'}</span>
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
};

export default AdminEditProductPage;
