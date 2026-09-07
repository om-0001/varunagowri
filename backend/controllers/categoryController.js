import { CategoryModel } from '../models/Category.js';

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
export const getCategories = async (req, res) => {
  try {
    const categories = await CategoryModel.find({ isActive: true });
    res.json({
      success: true,
      categories
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create category
// @route   POST /api/categories
// @access  Private (Owner)
export const createCategory = async (req, res) => {
  try {
    const { name, nameTamil, image } = req.body;
    if (!name || !nameTamil) {
      return res.status(400).json({ success: false, message: 'English and Tamil category names are required' });
    }

    // Check duplicate
    const existing = await CategoryModel.findOne({ name });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Category already exists' });
    }

    let categoryImage = image || '/images/shop/pulses_sacks.jpg';
    if (req.file) {
      categoryImage = `/uploads/${req.file.filename}`;
    }

    const newCategory = await CategoryModel.create({
      name: name.trim(),
      nameTamil: nameTamil.trim(),
      image: categoryImage,
      isActive: true
    });

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      category: newCategory
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private (Owner)
export const updateCategory = async (req, res) => {
  try {
    const { name, nameTamil, image, isActive } = req.body;
    const category = await CategoryModel.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    let categoryImage = category.image;
    if (req.file) {
      categoryImage = `/uploads/${req.file.filename}`;
    } else if (image) {
      categoryImage = image;
    }

    const updated = await CategoryModel.findByIdAndUpdate(
      req.params.id,
      {
        ...(name && { name: name.trim() }),
        ...(nameTamil && { nameTamil: nameTamil.trim() }),
        image: categoryImage,
        ...(isActive !== undefined && { isActive: Boolean(isActive) })
      },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Category updated successfully',
      category: updated
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private (Owner)
export const deleteCategory = async (req, res) => {
  try {
    const category = await CategoryModel.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    await CategoryModel.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
