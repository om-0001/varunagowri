import { ProductModel } from '../models/Product.js';

// Helper to normalize variants array
const normalizeVariants = (rawVariants, defaultPrice, defaultUnit, defaultStock, defaultAvailable) => {
  let parsed = [];
  if (typeof rawVariants === 'string') {
    try {
      parsed = JSON.parse(rawVariants);
    } catch {
      parsed = [];
    }
  } else if (Array.isArray(rawVariants)) {
    parsed = rawVariants;
  }

  if (!parsed || parsed.length === 0) {
    // Generate default single variant if none supplied
    return [
      {
        _id: `var_${Date.now()}_default`,
        size: 1,
        unit: defaultUnit || 'kg',
        price: Number(defaultPrice || 0),
        stock: Number(defaultStock || 0),
        isAvailable: defaultAvailable !== undefined ? Boolean(defaultAvailable) : Number(defaultStock || 0) > 0
      }
    ];
  }

  return parsed.map((v, index) => ({
    _id: v._id || v.id || `var_${Date.now()}_${index}_${Math.random().toString(36).substr(2, 4)}`,
    size: Number(v.size || 1),
    unit: v.unit || defaultUnit || 'kg',
    price: Number(v.price || 0),
    stock: Number(v.stock || 0),
    isAvailable: v.isAvailable !== undefined ? Boolean(v.isAvailable) : Number(v.stock || 0) > 0
  }));
};

// @desc    Get all products (with search, category filter, sorting)
// @route   GET /api/products
// @access  Public
export const getProducts = async (req, res) => {
  try {
    const { category, search, sort, availableOnly } = req.query;

    let products = await ProductModel.find({});

    // Filter by availability for customer if requested
    if (availableOnly === 'true') {
      products = products.filter(p => p.isAvailable && p.variants && p.variants.some(v => v.isAvailable && v.stock > 0));
    }

    // Category filter
    if (category && category !== 'All' && category !== 'அனைத்தும்') {
      products = products.filter(p => 
        p.category.toLowerCase() === category.toLowerCase()
      );
    }

    // Search filter (searches English name, Tamil name, and category)
    if (search) {
      const q = search.toLowerCase().trim();
      products = products.filter(p => 
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.nameTamil && p.nameTamil.includes(q)) ||
        (p.category && p.category.toLowerCase().includes(q)) ||
        (p.description && p.description.toLowerCase().includes(q))
      );
    }

    // Sorting (Sort by minimum starting price)
    if (sort === 'price-low') {
      products.sort((a, b) => (a.price || 0) - (b.price || 0));
    } else if (sort === 'price-high') {
      products.sort((a, b) => (b.price || 0) - (a.price || 0));
    } else if (sort === 'name') {
      products.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      // Default: Newest first
      products.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    }

    res.json({
      success: true,
      count: products.length,
      products
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single product by ID
// @route   GET /api/products/:id
// @access  Public
export const getProductById = async (req, res) => {
  try {
    const product = await ProductModel.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.json({
      success: true,
      product
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new product
// @route   POST /api/products
// @access  Private (Owner only)
export const createProduct = async (req, res) => {
  try {
    const { name, nameTamil, category, description, descriptionTamil, price, unit, stock, isAvailable, image, variants } = req.body;

    if (!name || !nameTamil || !category) {
      return res.status(400).json({
        success: false,
        message: 'Name (EN & TA) and category are required'
      });
    }

    let imageUrl = image || '/images/shop/pulses_sacks.jpg';
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    const normalizedVars = normalizeVariants(variants, price, unit, stock, isAvailable);
    const minPrice = Math.min(...normalizedVars.map(v => v.price));
    const totalStock = normalizedVars.reduce((sum, v) => sum + v.stock, 0);

    const newProduct = await ProductModel.create({
      name,
      nameTamil,
      category,
      description: description || '',
      descriptionTamil: descriptionTamil || '',
      price: minPrice,
      unit: normalizedVars[0]?.unit || 'kg',
      stock: totalStock,
      image: imageUrl,
      isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : normalizedVars.some(v => v.isAvailable && v.stock > 0),
      allowCustomSize: req.body.allowCustomSize !== undefined ? (req.body.allowCustomSize === 'true' || req.body.allowCustomSize === true) : true,
      variants: normalizedVars
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product: newProduct
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update existing product
// @route   PUT /api/products/:id
// @access  Private (Owner only)
export const updateProduct = async (req, res) => {
  try {
    const product = await ProductModel.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const { name, nameTamil, category, description, descriptionTamil, price, unit, stock, isAvailable, image, variants, allowCustomSize } = req.body;

    let imageUrl = product.image;
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    } else if (image) {
      imageUrl = image;
    }

    let updatedVariants = product.variants || [];
    if (variants !== undefined) {
      updatedVariants = normalizeVariants(variants, price, unit, stock, isAvailable);
    }

    const minPrice = updatedVariants.length > 0 ? Math.min(...updatedVariants.map(v => v.price)) : Number(price || product.price);
    const totalStock = updatedVariants.length > 0 ? updatedVariants.reduce((sum, v) => sum + v.stock, 0) : Number(stock !== undefined ? stock : product.stock);

    const updateFields = {
      ...(name && { name }),
      ...(nameTamil && { nameTamil }),
      ...(category && { category }),
      ...(description !== undefined && { description }),
      ...(descriptionTamil !== undefined && { descriptionTamil }),
      price: minPrice,
      unit: updatedVariants[0]?.unit || unit || product.unit || 'kg',
      stock: totalStock,
      ...(isAvailable !== undefined && { isAvailable: Boolean(isAvailable) }),
      ...(allowCustomSize !== undefined && { allowCustomSize: Boolean(allowCustomSize === 'true' || allowCustomSize === true) }),
      image: imageUrl,
      variants: updatedVariants
    };

    const updatedProduct = await ProductModel.findByIdAndUpdate(req.params.id, updateFields, { new: true });

    res.json({
      success: true,
      message: 'Product updated successfully',
      product: updatedProduct
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private (Owner only)
export const deleteProduct = async (req, res) => {
  try {
    const product = await ProductModel.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    await ProductModel.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
