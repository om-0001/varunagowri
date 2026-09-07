import { OrderModel } from '../models/Order.js';
import { ProductModel } from '../models/Product.js';

// Helper to generate ORD1025 style order numbers
const generateOrderNumber = async () => {
  const count = await OrderModel.countDocuments({});
  const startNum = 1025 + count;
  return `ORD${startNum}`;
};

// Auto purge helper: automatically deletes orders older than 30 days (by pickup or creation date)
const purgeOldOrders = async () => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const allOrders = await OrderModel.find({});
    for (const o of allOrders) {
      const orderDate = new Date(o.createdAt || o.updatedAt || 0);
      let pDate = null;
      if (o.pickupDate) {
        pDate = new Date(o.pickupDate);
      }
      
      const effectiveDate = (pDate && !isNaN(pDate.getTime())) ? pDate : orderDate;
      if (effectiveDate < thirtyDaysAgo) {
        await OrderModel.findByIdAndDelete(o._id);
        console.log(`🧹 Auto-purged old order ${o.orderNumber || o._id} older than 30 days (${o.pickupDate || o.createdAt})`);
      }
    }
  } catch (err) {
    console.error('Error during auto-purging old orders:', err);
  }
};

// Run purge on module load and every 6 hours
purgeOldOrders();
setInterval(purgeOldOrders, 6 * 60 * 60 * 1000);

// @desc    Create a new pre-order (Customer Checkout)
// @route   POST /api/orders
// @access  Private (Customer & Owner)
export const createOrder = async (req, res) => {
  try {
    const { items, pickupDate, pickupTime, note, phone, customerName } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({
        success: false,
        message: 'Your cart is empty'
      });
    }

    if (!pickupDate || !pickupTime) {
      return res.status(400).json({
        success: false,
        message: 'Please select a pickup date and time'
      });
    }

    // Verify variant stock and build validated item array with price snapshot
    let totalAmount = 0;
    const validatedItems = [];

    for (const item of items) {
      const product = await ProductModel.findById(item.productId);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product not found: ${item.name || item.productId}`
        });
      }

      const isCustom = item.isCustom || (item.variantId && String(item.variantId).startsWith('custom_'));

      if (isCustom) {
        // Custom Pack Size (> 1 kg) ordered by customer
        const customSizeNum = Number(item.packSize || 1);
        const customPrice = Number(item.price || item.priceAtPurchase || item.subtotal);
        const itemQty = Number(item.quantity || 1);
        const subtotal = item.subtotal ? Number(item.subtotal) : customPrice * itemQty;

        totalAmount += subtotal;

        validatedItems.push({
          productId: product._id,
          name: product.name,
          nameTamil: product.nameTamil,
          variantId: item.variantId || `custom_${Date.now()}`,
          packSize: customSizeNum,
          unit: item.unit || 'kg',
          price: customPrice,
          priceAtPurchase: customPrice,
          quantity: itemQty,
          subtotal,
          image: product.image,
          isCustom: true
        });
      } else {
        // Standard Predefined Variant
        let variant = null;
        if (product.variants && product.variants.length > 0) {
          if (item.variantId) {
            variant = product.variants.find(v => String(v._id) === String(item.variantId));
          }
          if (!variant && item.packSize) {
            variant = product.variants.find(v => Number(v.size) === Number(item.packSize) && v.unit === item.unit);
          }
          if (!variant) {
            variant = product.variants[0];
          }
        } else {
          // Fallback default variant
          variant = {
            _id: `var_${product._id}_default`,
            size: item.packSize || 1,
            unit: item.unit || product.unit || 'kg',
            price: product.price,
            stock: product.stock,
            isAvailable: product.isAvailable
          };
        }

        if (!variant.isAvailable || variant.stock < item.quantity) {
          return res.status(400).json({
            success: false,
            message: `Item "${product.name}" (${variant.size} ${variant.unit}) has insufficient stock. Available: ${variant.stock}`
          });
        }

        const priceSnapshot = variant.price;
        const itemQty = Number(item.quantity || 1);
        const subtotal = priceSnapshot * itemQty;
        totalAmount += subtotal;

        validatedItems.push({
          productId: product._id,
          name: product.name,
          nameTamil: product.nameTamil,
          variantId: variant._id,
          packSize: variant.size,
          unit: variant.unit,
          price: priceSnapshot,
          priceAtPurchase: priceSnapshot,
          quantity: itemQty,
          subtotal,
          image: product.image,
          isCustom: false
        });
      }
    }

    const orderNumber = await generateOrderNumber();

    const newOrder = await OrderModel.create({
      orderNumber,
      customerId: req.user._id,
      customerName: customerName || req.user.name,
      phone: phone || req.user.phone,
      items: validatedItems,
      totalAmount,
      pickupDate,
      pickupTime,
      note: note || '',
      status: 'PLACED'
    });

    // Deduct stock specifically for standard ordered variants
    for (const item of validatedItems) {
      if (!item.isCustom) {
        const product = await ProductModel.findById(item.productId);
        if (product && product.variants && product.variants.length > 0) {
          const updatedVariants = product.variants.map(v => {
            if (String(v._id) === String(item.variantId)) {
              const newVarStock = Math.max(0, v.stock - item.quantity);
              return { ...v, stock: newVarStock, isAvailable: newVarStock > 0 };
            }
            return v;
          });

          const totalStock = updatedVariants.reduce((sum, v) => sum + v.stock, 0);

          await ProductModel.findByIdAndUpdate(item.productId, {
            variants: updatedVariants,
            stock: totalStock,
            isAvailable: totalStock > 0
          });
        } else if (product) {
          const newStock = Math.max(0, product.stock - item.quantity);
          await ProductModel.findByIdAndUpdate(item.productId, {
            stock: newStock,
            isAvailable: newStock > 0
          });
        }
      }
    }

    res.status(201).json({
      success: true,
      message: 'Pre-order placed successfully',
      order: newOrder
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error' });
  }
};

// @desc    Get customer's own orders (Automatically purges orders > 30 days)
// @route   GET /api/orders/my
// @access  Private (Customer & Owner)
export const getMyOrders = async (req, res) => {
  try {
    await purgeOldOrders();
    const orders = await OrderModel.find({ customerId: String(req.user._id) });
    orders.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    res.json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get order details by ID
// @route   GET /api/orders/:id
// @access  Private
export const getOrderById = async (req, res) => {
  try {
    await purgeOldOrders();
    const order = await OrderModel.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Security check: Customers can only access their own orders
    if (req.user.role !== 'owner' && String(order.customerId) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this order'
      });
    }

    res.json({
      success: true,
      order
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all orders (Owner Dashboard, Automatically purges orders > 30 days)
// @route   GET /api/admin/orders
// @access  Private (Owner only)
export const getAllOrders = async (req, res) => {
  try {
    await purgeOldOrders();
    const { status, search } = req.query;
    let orders = await OrderModel.find({});

    if (status && status.toUpperCase() !== 'ALL') {
      orders = orders.filter(o => o.status === status.toUpperCase());
    }

    if (search) {
      const q = search.toLowerCase();
      orders = orders.filter(o =>
        (o.orderNumber && o.orderNumber.toLowerCase().includes(q)) ||
        (o.customerName && o.customerName.toLowerCase().includes(q)) ||
        (o.phone && o.phone.includes(q))
      );
    }

    orders.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    res.json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update order status (Owner Dashboard)
// @route   PUT /api/admin/orders/:id/status
// @access  Private (Owner only)
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['PLACED', 'CONFIRMED', 'PREPARING', 'READY', 'COLLECTED', 'REJECTED'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order status'
      });
    }

    const order = await OrderModel.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    const oldStatus = order.status;

    // Restore stock if rejected
    if (status === 'REJECTED' && oldStatus !== 'REJECTED') {
      for (const item of order.items) {
        if (!item.isCustom) {
          const product = await ProductModel.findById(item.productId);
          if (product && product.variants && product.variants.length > 0) {
            const updatedVariants = product.variants.map(v => {
              if (String(v._id) === String(item.variantId)) {
                return { ...v, stock: v.stock + item.quantity, isAvailable: true };
              }
              return v;
            });
            const totalStock = updatedVariants.reduce((sum, v) => sum + v.stock, 0);
            await ProductModel.findByIdAndUpdate(item.productId, {
              variants: updatedVariants,
              stock: totalStock,
              isAvailable: true
            });
          } else if (product) {
            await ProductModel.findByIdAndUpdate(item.productId, {
              stock: product.stock + item.quantity,
              isAvailable: true
            });
          }
        }
      }
    }

    const updatedOrder = await OrderModel.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    res.json({
      success: true,
      message: `Order status updated to ${status}`,
      order: updatedOrder
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete pre-order manually (Owner Dashboard)
// @route   DELETE /api/admin/orders/:id
// @access  Private (Owner only)
export const deleteOrder = async (req, res) => {
  try {
    const order = await OrderModel.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    await OrderModel.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Order deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
