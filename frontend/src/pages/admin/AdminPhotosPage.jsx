import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminHeader from '../../components/admin/AdminHeader';
import { Image as ImageIcon, PlusCircle, Trash2, ArrowUp, ArrowDown, Upload, CheckCircle, XCircle, Eye } from 'lucide-react';

const AdminPhotosPage = () => {
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();
  const isTa = i18n.language === 'ta';

  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  const [caption, setCaption] = useState('');
  const [captionTamil, setCaptionTamil] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState('/images/shop/shop_interior.jpg');
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const sampleShopPhotos = [
    { url: '/images/shop/shop_interior.jpg', label: 'Store Interior & Shelves' },
    { url: '/images/shop/pulses_sacks.jpg', label: 'Pulses & Dals Sacks' },
    { url: '/images/shop/spices_bins.jpg', label: 'Spices & Turmeric Bins' },
    { url: '/images/shop/red_chillies.jpg', label: 'Sun-Dried Red Chillies' },
    { url: '/images/shop/grains_sacks.jpg', label: 'Grains & Peanuts Sacks' }
  ];

  const fetchPhotos = async () => {
    try {
      const res = await api.get('/photos/admin');
      if (res.data.success) {
        setPhotos(res.data.photos);
      }
    } catch (err) {
      console.error('Error fetching admin photos:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPhotos();
  }, []);

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (f) {
      setFile(f);
      setFilePreview(URL.createObjectURL(f));
    }
  };

  const handleAddPhoto = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('caption', caption || 'Varuna Gowri Store Photo');
      formData.append('captionTamil', captionTamil || 'வருணா கௌரி கடை புகைப்படம்');
      formData.append('orderIndex', photos.length + 1);
      formData.append('isActive', true);

      if (file) {
        formData.append('image', file);
      } else {
        formData.append('url', selectedPhoto);
      }

      const res = await api.post('/photos', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        showToast(isTa ? 'புகைப்படம் வெற்றிகரமாகச் சேர்க்கப்பட்டது!' : 'Shop photo added successfully!', 'success');
        setCaption('');
        setCaptionTamil('');
        setFile(null);
        setFilePreview('');
        setShowAddModal(false);
        fetchPhotos();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add photo', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (photo) => {
    try {
      const res = await api.put(`/photos/${photo._id}`, {
        isActive: !photo.isActive
      });
      if (res.data.success) {
        showToast(isTa ? 'நிலை புதுப்பிக்கப்பட்டது' : 'Status updated', 'success');
        fetchPhotos();
      }
    } catch (err) {
      showToast('Failed to update status', 'error');
    }
  };

  const handleMoveOrder = async (index, direction) => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= photos.length) return;

    const currentPhoto = photos[index];
    const targetPhoto = photos[targetIdx];

    try {
      await Promise.all([
        api.put(`/photos/${currentPhoto._id}`, { orderIndex: targetPhoto.orderIndex }),
        api.put(`/photos/${targetPhoto._id}`, { orderIndex: currentPhoto.orderIndex })
      ]);
      showToast(isTa ? 'வரிசை மாற்றப்பட்டது' : 'Display order updated', 'success');
      fetchPhotos();
    } catch (err) {
      showToast('Failed to change order', 'error');
    }
  };

  const handleDeletePhoto = async (id) => {
    if (!window.confirm('Are you sure you want to delete this shop photo?')) return;
    try {
      const res = await api.delete(`/photos/${id}`);
      if (res.data.success) {
        showToast(isTa ? 'புகைப்படம் நீக்கப்பட்டது' : 'Photo deleted successfully', 'success');
        setPhotos(photos.filter(p => p._id !== id));
      }
    } catch (err) {
      showToast('Failed to delete photo', 'error');
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader title={isTa ? 'கடை புகைப்பட மேலாண்மை (Shop Photos)' : 'Shop Photos & Slideshow'} />

        <main className="p-6 sm:p-8 space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                {isTa ? 'கடையின் ஸ்லைடுஷோ புகைப்படங்கள்' : 'Homepage Slideshow Photos'}
              </h2>
              <p className="text-xs text-slate-500">
                {isTa ? 'வாடிக்கையாளர் முகப்புப் பக்கத்தில் தோன்றும் கடையின் புகைப்படங்களை மாற்றவும் / சேர்க்கவும்' : 'Manage and upload shop photos displayed in the auto-rotating homepage slideshow'}
              </p>
            </div>

            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-md transition-all"
            >
              <PlusCircle className="w-4 h-4 text-amber-300" />
              <span>{isTa ? 'புதிய புகைப்படம் சேர்' : 'Upload / Add Photo'}</span>
            </button>
          </div>

          {/* Photo Cards Grid */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-6">
            {loading ? (
              <div className="p-12 text-center text-xs text-slate-400">{t('common.loading')}</div>
            ) : photos.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <p className="text-xs text-slate-500 font-medium">
                  {isTa ? 'விருப்பமான புகைப்படங்கள் எதுவும் சேர்க்கப்படவில்லை. இயல்புநிலை புகைப்படங்கள் காட்டப்படுகின்றன.' : 'No custom photos uploaded yet. Showing default store photos.'}
                </p>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="px-4 py-2 bg-emerald-800 text-white text-xs font-bold rounded-xl"
                >
                  Upload First Photo
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {photos.map((photo, index) => (
                  <div
                    key={photo._id}
                    className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between"
                  >
                    <div className="relative aspect-[4/3] bg-slate-900">
                      <img src={photo.url} alt={photo.caption} className="w-full h-full object-cover" />
                      <div className="absolute top-3 left-3">
                        <span className="bg-slate-900/80 text-white text-[10px] font-black px-2.5 py-1 rounded-full backdrop-blur-sm border border-slate-700">
                          #{index + 1}
                        </span>
                      </div>
                      <div className="absolute top-3 right-3">
                        <button
                          onClick={() => handleToggleActive(photo)}
                          className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full backdrop-blur-sm shadow ${
                            photo.isActive
                              ? 'bg-emerald-600/90 text-white'
                              : 'bg-red-600/90 text-white'
                          }`}
                        >
                          {photo.isActive ? 'ACTIVE' : 'DISABLED'}
                        </button>
                      </div>
                    </div>

                    <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm line-clamp-1">{photo.caption}</h4>
                        <p className="text-xs text-emerald-800 font-semibold line-clamp-1 mt-0.5">{photo.captionTamil}</p>
                      </div>

                      <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                        <div className="flex gap-1">
                          <button
                            disabled={index === 0}
                            onClick={() => handleMoveOrder(index, 'up')}
                            className="p-1.5 bg-white hover:bg-slate-200 disabled:opacity-30 rounded-lg border border-slate-200"
                            title="Move Up"
                          >
                            <ArrowUp className="w-3.5 h-3.5 text-slate-700" />
                          </button>
                          <button
                            disabled={index === photos.length - 1}
                            onClick={() => handleMoveOrder(index, 'down')}
                            className="p-1.5 bg-white hover:bg-slate-200 disabled:opacity-30 rounded-lg border border-slate-200"
                            title="Move Down"
                          >
                            <ArrowDown className="w-3.5 h-3.5 text-slate-700" />
                          </button>
                        </div>

                        <button
                          onClick={() => handleDeletePhoto(photo._id)}
                          className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
                          title="Delete Photo"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Modal for Adding / Uploading Photo */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-6 border border-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-emerald-700" />
                <h3 className="font-extrabold text-slate-900 text-base">
                  {isTa ? 'புகைப்படம் சேர்க்க / பதிவேற்ற' : 'Upload / Add Shop Photo'}
                </h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddPhoto} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Choose from Shop Gallery or Upload Custom Image
                </label>
                <div className="grid grid-cols-5 gap-2 mb-2">
                  {sampleShopPhotos.map((p, idx) => (
                    <div
                      key={idx}
                      onClick={() => { setSelectedPhoto(p.url); setFile(null); setFilePreview(''); }}
                      className={`cursor-pointer rounded-xl overflow-hidden border-2 aspect-square relative ${
                        selectedPhoto === p.url && !file ? 'border-emerald-600 ring-2 ring-emerald-200' : 'border-slate-200'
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

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Photo Caption (English)
                </label>
                <input
                  type="text"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="e.g. Store Interior & Shelves"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tamil Caption (தமிழ் தலைப்பு)
                </label>
                <input
                  type="text"
                  value={captionTamil}
                  onChange={(e) => setCaptionTamil(e.target.value)}
                  placeholder="எ.கா. கடையின் உட்புறம் மற்றும் அலமாரிகள்"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-4 flex gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs shadow-lg"
                >
                  {submitting ? t('common.loading') : (isTa ? 'சேமி' : 'Save Photo')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPhotosPage;
