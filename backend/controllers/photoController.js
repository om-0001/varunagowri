import { ShopPhotoModel } from '../models/ShopPhoto.js';

// @desc    Get active shop photos (for Customer Homepage Slideshow)
// @route   GET /api/photos
// @access  Public
export const getPublicPhotos = async (req, res) => {
  try {
    let photos = await ShopPhotoModel.find({ isActive: true });
    photos.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));

    // Default 5 real store photos if none exist in DB
    if (!photos || photos.length === 0) {
      photos = [
        {
          _id: 'default_1',
          url: '/images/shop/shop_interior.jpg',
          caption: 'Store Interior & Shelves',
          captionTamil: 'கடையின் உட்புறம் மற்றும் அலமாரிகள்',
          orderIndex: 1,
          isActive: true
        },
        {
          _id: 'default_2',
          url: '/images/shop/pulses_sacks.jpg',
          caption: 'Farm Fresh Pulses & Dals Sacks',
          captionTamil: 'புதிய பருப்பு மூட்டைகள்',
          orderIndex: 2,
          isActive: true
        },
        {
          _id: 'default_3',
          url: '/images/shop/spices_bins.jpg',
          caption: 'Aromatic Spices & Pure Turmeric',
          captionTamil: 'நறுமண மசாலா & தூய மஞ்சள் தூள்',
          orderIndex: 3,
          isActive: true
        },
        {
          _id: 'default_4',
          url: '/images/shop/red_chillies.jpg',
          caption: 'Sun-Dried Guntur Red Chillies',
          captionTamil: 'காயவைத்த சிவப்பு மிளகாய்',
          orderIndex: 4,
          isActive: true
        },
        {
          _id: 'default_5',
          url: '/images/shop/grains_sacks.jpg',
          caption: 'Quality Grains & Peanuts',
          captionTamil: 'உயர்தர தானியங்கள் & நிலக்கடலை',
          orderIndex: 5,
          isActive: true
        }
      ];
    }

    res.json({
      success: true,
      count: photos.length,
      photos
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all photos (Owner Portal)
// @route   GET /api/photos/admin
// @access  Private (Owner)
export const getAdminPhotos = async (req, res) => {
  try {
    let photos = await ShopPhotoModel.find({});
    photos.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));

    res.json({
      success: true,
      count: photos.length,
      photos
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add new shop photo
// @route   POST /api/photos
// @access  Private (Owner)
export const addPhoto = async (req, res) => {
  try {
    const { url, caption, captionTamil, orderIndex, isActive } = req.body;

    let imageUrl = url || '/images/shop/shop_interior.jpg';
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    const count = await ShopPhotoModel.countDocuments({});

    const newPhoto = await ShopPhotoModel.create({
      url: imageUrl,
      caption: caption || 'Varuna Gowri Shop Photo',
      captionTamil: captionTamil || 'வருணா கௌரி கடை புகைப்படம்',
      orderIndex: orderIndex !== undefined ? Number(orderIndex) : count + 1,
      isActive: isActive !== undefined ? Boolean(isActive) : true
    });

    res.status(201).json({
      success: true,
      message: 'Photo added successfully',
      photo: newPhoto
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update shop photo (caption, order, active status)
// @route   PUT /api/photos/:id
// @access  Private (Owner)
export const updatePhoto = async (req, res) => {
  try {
    const { caption, captionTamil, orderIndex, isActive, url } = req.body;
    const photo = await ShopPhotoModel.findById(req.params.id);

    if (!photo) {
      return res.status(404).json({ success: false, message: 'Photo not found' });
    }

    let imageUrl = photo.url;
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    } else if (url) {
      imageUrl = url;
    }

    const updated = await ShopPhotoModel.findByIdAndUpdate(
      req.params.id,
      {
        ...(caption !== undefined && { caption }),
        ...(captionTamil !== undefined && { captionTamil }),
        ...(orderIndex !== undefined && { orderIndex: Number(orderIndex) }),
        ...(isActive !== undefined && { isActive: Boolean(isActive) }),
        url: imageUrl
      },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Photo updated successfully',
      photo: updated
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete shop photo
// @route   DELETE /api/photos/:id
// @access  Private (Owner)
export const deletePhoto = async (req, res) => {
  try {
    const photo = await ShopPhotoModel.findById(req.params.id);
    if (!photo) {
      return res.status(404).json({ success: false, message: 'Photo not found' });
    }

    await ShopPhotoModel.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Photo deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
