import { OrderModel } from '../models/Order.js';
import { ProductModel } from '../models/Product.js';
import { UserModel } from '../models/User.js';

// @desc    Get Owner Dashboard Overview Metrics
// @route   GET /api/admin/dashboard
// @access  Private (Owner only)
export const getDashboardStats = async (req, res) => {
  try {
    const totalProducts = await ProductModel.countDocuments({});

    // Fetch all orders
    const allOrders = await OrderModel.find({});

    // Filter today's orders
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    const todayOrders = allOrders.filter(o => new Date(o.createdAt) >= startOfDay);
    const pendingOrders = allOrders.filter(o => ['PLACED', 'CONFIRMED', 'PREPARING'].includes(o.status));

    const todayRevenue = todayOrders
      .filter(o => o.status !== 'REJECTED')
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    const totalRevenue = allOrders
      .filter(o => o.status !== 'REJECTED')
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    // Recent 5 pre-orders
    const recentOrders = [...allOrders]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);

    // Weekly sales chart data (last 7 days)
    const salesChart = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      const dayEnd = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);

      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      const dateStr = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

      const dayOrders = allOrders.filter(o => {
        const orderDate = new Date(o.createdAt);
        return orderDate >= dayStart && orderDate < dayEnd && o.status !== 'REJECTED';
      });

      const dayRevenue = dayOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

      salesChart.push({
        day: dayName,
        date: dateStr,
        revenue: dayRevenue,
        orders: dayOrders.length
      });
    }

    res.json({
      success: true,
      stats: {
        totalProducts,
        todayOrdersCount: todayOrders.length,
        pendingOrdersCount: pendingOrders.length,
        todayRevenue,
        totalRevenue,
        recentOrders,
        salesChart
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Customers list (Owner Dashboard)
// @route   GET /api/admin/customers
// @access  Private (Owner only)
export const getCustomersList = async (req, res) => {
  try {
    const customers = await UserModel.find({ role: 'customer' });
    const allOrders = await OrderModel.find({});

    const customerData = customers.map(c => {
      const custOrders = allOrders.filter(o => String(o.customerId) === String(c._id));
      const totalSpent = custOrders
        .filter(o => o.status !== 'REJECTED')
        .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

      const { passwordHash, ...safeCust } = c._doc || c;
      return {
        ...safeCust,
        totalOrders: custOrders.length,
        totalSpent
      };
    });

    res.json({
      success: true,
      count: customerData.length,
      customers: customerData
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Inventory Stock Levels (by Pack Size Variant)
// @route   GET /api/admin/inventory
// @access  Private (Owner only)
export const getInventory = async (req, res) => {
  try {
    const products = await ProductModel.find({});
    const inventoryList = [];

    products.forEach(p => {
      if (p.variants && p.variants.length > 0) {
        p.variants.forEach(v => {
          const isLow = v.stock > 0 && v.stock <= 10;
          const isOut = v.stock === 0 || !v.isAvailable || !p.isAvailable;
          const status = isOut ? 'OUT OF STOCK' : isLow ? 'LOW STOCK' : 'IN STOCK';

          inventoryList.push({
            productId: p._id,
            variantId: v._id,
            name: p.name,
            nameTamil: p.nameTamil,
            category: p.category,
            image: p.image,
            packSize: v.size,
            unit: v.unit,
            price: v.price,
            currentStock: v.stock,
            isAvailable: v.isAvailable && p.isAvailable,
            status
          });
        });
      } else {
        const isLow = p.stock > 0 && p.stock <= 10;
        const isOut = p.stock === 0 || !p.isAvailable;
        const status = isOut ? 'OUT OF STOCK' : isLow ? 'LOW STOCK' : 'IN STOCK';

        inventoryList.push({
          productId: p._id,
          variantId: `var_${p._id}`,
          name: p.name,
          nameTamil: p.nameTamil,
          category: p.category,
          image: p.image,
          packSize: 1,
          unit: p.unit,
          price: p.price,
          currentStock: p.stock,
          isAvailable: p.isAvailable,
          status
        });
      }
    });

    res.json({
      success: true,
      inventory: inventoryList
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update stock level directly for specific variant (Owner Dashboard)
// @route   PUT /api/admin/inventory/:id
// @access  Private (Owner only)
export const updateInventoryStock = async (req, res) => {
  try {
    const { productId, variantId, stock, isAvailable } = req.body;
    const targetProductId = productId || req.params.id;
    const numStock = Number(stock);

    const product = await ProductModel.findById(targetProductId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    if (product.variants && product.variants.length > 0) {
      const updatedVariants = product.variants.map(v => {
        if (String(v._id) === String(variantId || req.params.id)) {
          return {
            ...v,
            stock: numStock,
            isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : numStock > 0
          };
        }
        return v;
      });

      const totalStock = updatedVariants.reduce((sum, v) => sum + v.stock, 0);

      const updated = await ProductModel.findByIdAndUpdate(
        targetProductId,
        {
          variants: updatedVariants,
          stock: totalStock,
          isAvailable: totalStock > 0
        },
        { new: true }
      );

      return res.json({
        success: true,
        message: 'Variant stock updated successfully',
        product: updated
      });
    }

    const updated = await ProductModel.findByIdAndUpdate(
      targetProductId,
      {
        stock: numStock,
        isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : numStock > 0
      },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Stock updated successfully',
      product: updated
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Business Reports & Analytics
// @route   GET /api/admin/reports
// @access  Private (Owner only)
export const getReports = async (req, res) => {
  try {
    const allOrders = await OrderModel.find({});
    const products = await ProductModel.find({});

    const totalOrders = allOrders.length;
    const validOrders = allOrders.filter(o => o.status !== 'REJECTED');
    const totalRevenue = validOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    // Product sales count
    const productSalesMap = {};
    validOrders.forEach(order => {
      (order.items || []).forEach(item => {
        const itemKey = `${item.name} (${item.packSize || 1} ${item.unit || 'kg'})`;
        if (!productSalesMap[itemKey]) {
          productSalesMap[itemKey] = {
            name: itemKey,
            nameTamil: item.nameTamil || itemKey,
            quantity: 0,
            revenue: 0
          };
        }
        productSalesMap[itemKey].quantity += (item.quantity || 0);
        productSalesMap[itemKey].revenue += (item.subtotal || 0);
      });
    });

    const topSellingProducts = Object.values(productSalesMap)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    // Status breakdown
    const statusCounts = {
      PLACED: 0,
      CONFIRMED: 0,
      PREPARING: 0,
      READY: 0,
      COLLECTED: 0,
      REJECTED: 0
    };

    allOrders.forEach(o => {
      if (statusCounts[o.status] !== undefined) {
        statusCounts[o.status]++;
      }
    });

    // Low stock products count & list
    const lowStockProducts = [];
    products.forEach(p => {
      if (p.variants && p.variants.length > 0) {
        p.variants.forEach(v => {
          if (v.stock <= 10) {
            lowStockProducts.push({
              name: `${p.name} (${v.size} ${v.unit})`,
              nameTamil: p.nameTamil,
              stock: v.stock
            });
          }
        });
      } else if (p.stock <= 10) {
        lowStockProducts.push({
          name: p.name,
          nameTamil: p.nameTamil,
          stock: p.stock
        });
      }
    });

    const reportData = {
      totalOrders,
      completedOrders: statusCounts['COLLECTED'],
      totalRevenue,
      topSellingProducts,
      statusCounts,
      lowStockProducts
    };

    res.json({
      success: true,
      reports: reportData,
      ...reportData
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
