import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminHeader from '../../components/admin/AdminHeader';
import { FolderPlus, PlusCircle, Trash2, Edit, Upload, CheckCircle, Image as ImageIcon } from 'lucide-react';

const AdminCategoriesPage = () => {
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();
  const isTa = i18n.language === 'ta';

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [name, setName] = useState('');
  const [nameTamil, setNameTamil] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState('/images/shop/pulses_sacks.jpg');
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const samplePhotos = [
    { url: '/images/shop/pulses_sacks.jpg', label: 'Pulses Sacks' },
    { url: '/images/shop/spices_bins.jpg', label: 'Spices Bins' },
    { url: '/images/shop/red_chillies.jpg', label: 'Red Chillies' },
    { url: '/images/shop/grains_sacks.jpg', label: 'Grains Sacks' },
    { url: '/images/shop/shop_interior.jpg', label: 'Shop Interior' }
  ];

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories');
      if (res.data.success) {
        setCategories(res.data.categories);
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openAddModal = () => {
    setEditingCategory(null);
    setName('');
    setNameTamil('');
    setSelectedPhoto('/images/shop/pulses_sacks.jpg');
    setFile(null);
    setFilePreview('');
    setShowModal(true);
  };

  const openEditModal = (cat) => {
    setEditingCategory(cat);
    setName(cat.name);
    setNameTamil(cat.nameTamil);
    setSelectedPhoto(cat.image);
    setFile(null);
    setFilePreview('');
    setShowModal(true);
  };

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (f) {
      setFile(f);
      setFilePreview(URL.createObjectURL(f));
    }
  };

  const handleSubmitCategory = async (e) => {
    e.preventDefault();
    if (!name.trim() || !nameTamil.trim()) {
      showToast(isTa ? 'ஆங்கிலம் மற்றும் தமிழ் பிரிவுகளின் பெயர்களை உள்ளிடவும்' : 'English and Tamil category names are required', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('nameTamil', nameTamil.trim());

      if (file) {
        formData.append('image', file);
      } else {
        formData.append('image', selectedPhoto);
      }

      let res;
      if (editingCategory) {
        res = await api.put(`/categories/${editingCategory._id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        res = await api.post('/categories', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      if (res.data.success) {
        showToast(
          isTa
            ? (editingCategory ? 'பிரிவு புதுப்பிக்கப்பட்டது!' : 'புதிய பிரிவு உருவாக்கப்பட்டது!')
            : (editingCategory ? 'Category updated successfully!' : 'Category created successfully!'),
          'success'
        );
        setShowModal(false);
        fetchCategories();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save category', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCategory = async (id, catName) => {
    if (!window.confirm(`Are you sure you want to delete category "${catName}"?`)) return;

    try {
      const res = await api.delete(`/categories/${id}`);
      if (res.data.success) {
        showToast(isTa ? 'பிரிவு நீக்கப்பட்டது' : 'Category deleted successfully', 'success');
        setCategories(categories.filter(c => c._id !== id));
      }
    } catch (err) {
      showToast('Failed to delete category', 'error');
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader title={isTa ? 'பிரிவு மேலாண்மை (Categories)' : 'Category Management'} />

        <main className="p-6 sm:p-8 space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                {isTa ? 'பொருட்கள் பிரிவுகள்' : 'Product Categories'}
              </h2>
              <p className="text-xs text-slate-500">
                {isTa ? 'பிரிவுகளின் புகைப்படங்களை மாற்றவும் மற்றும் புதிய பிரிவுகளை உருவாக்கவும்' : 'Create categories and upload category photos for your shop items'}
              </p>
            </div>

            <button
              onClick={openAddModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-md transition-all"
            >
              <PlusCircle className="w-4 h-4 text-amber-300" />
              <span>{isTa ? 'புதிய பிரிவு சேர்' : 'Create Category'}</span>
            </button>
          </div>

          {/* Categories Grid Table */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
            {loading ? (
              <div className="p-12 text-center text-xs text-slate-400">{t('common.loading')}</div>
            ) : categories.length === 0 ? (
              <div className="p-12 text-center text-xs text-slate-500 font-medium">
                {isTa ? 'பிரிவுகள் எதுவும் இல்லை' : 'No categories found. Click Create Category to add one.'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                      <th className="py-3 px-4">Category Photo</th>
                      <th className="py-3 px-4">English Name</th>
                      <th className="py-3 px-4">Tamil Name (தமிழ் பெயர்)</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {categories.map((cat) => (
                      <tr key={cat._id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-4">
                          <img
                            src={cat.image || '/images/shop/pulses_sacks.jpg'}
                            alt={cat.name}
                            className="w-12 h-12 object-cover rounded-xl border border-slate-200 shadow-sm"
                          />
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-800 text-sm">{cat.name}</td>
                        <td className="py-3 px-4 font-bold text-emerald-900 text-sm">{cat.nameTamil}</td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                            <CheckCircle className="w-3 h-3" />
                            Active
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          <button
                            onClick={() => openEditModal(cat)}
                            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors inline-flex items-center gap-1 text-[11px] font-bold"
                            title="Edit Category Photo & Name"
                          >
                            <Edit className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Edit Photo</span>
                          </button>
                          <button
                            onClick={() => handleDeleteCategory(cat._id, cat.name)}
                            className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
                            title="Delete Category"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Modal for Adding / Editing Category & Uploading Photo */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-6 border border-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-emerald-700" />
                <h3 className="font-extrabold text-slate-900 text-base">
                  {editingCategory
                    ? (isTa ? 'பிரிவு மற்றும் புகைப்படத்தை மாற்று' : 'Edit Category & Photo')
                    : (isTa ? 'புதிய பிரிவு உருவாக்க' : 'Create New Category')}
                </h3>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitCategory} className="space-y-5">
              {/* Photo Preview & Option */}
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Category Photo (பிரிவு புகைப்படம்) *
                </label>

                {/* Preview Box */}
                <div className="flex items-center gap-4 p-3 bg-slate-50 rounded-2xl border border-slate-200">
                  <img
                    src={filePreview || selectedPhoto}
                    alt="Category Preview"
                    className="w-16 h-16 object-cover rounded-xl border border-slate-300 shadow"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">Selected Photo</span>
                    <span className="text-[10px] text-slate-500">Will be shown on Customer home & filter pills</span>
                  </div>
                </div>

                {/* Quick Gallery */}
                <div className="grid grid-cols-5 gap-2">
                  {samplePhotos.map((p, idx) => (
                    <div
                      key={idx}
                      onClick={() => { setSelectedPhoto(p.url); setFile(null); setFilePreview(''); }}
                      className={`cursor-pointer rounded-xl overflow-hidden border-2 aspect-square ${
                        selectedPhoto === p.url && !file ? 'border-emerald-600 ring-2 ring-emerald-200' : 'border-slate-200'
                      }`}
                    >
                      <img src={p.url} alt={p.label} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>

                {/* Upload Custom File */}
                <div className="pt-1 flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer border border-slate-300">
                    <Upload className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Upload Custom Photo</span>
                    <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                  </label>
                  {filePreview && (
                    <span className="text-xs text-emerald-700 font-bold">Custom Photo Selected!</span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Category Name (English) *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Spices & Turmeric"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tamil Name (தமிழ் பெயர்) *
                </label>
                <input
                  type="text"
                  required
                  value={nameTamil}
                  onChange={(e) => setNameTamil(e.target.value)}
                  placeholder="எ.கா. நறுமண மசாலா பொருட்கள்"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-4 flex gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs shadow-lg"
                >
                  {submitting ? t('common.loading') : (editingCategory ? (isTa ? 'சேமி' : 'Save Changes') : (isTa ? 'உருவாக்கு' : 'Create Category'))}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCategoriesPage;
