import express from 'express';
import {
  getDashboardStats,
  getCustomersList,
  getInventory,
  updateInventoryStock,
  getReports
} from '../controllers/adminController.js';
import { getAllOrders, updateOrderStatus, deleteOrder } from '../controllers/orderController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply owner protection to all admin routes
router.use(protect, authorize('owner'));

router.get('/dashboard', getDashboardStats);
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);
router.delete('/orders/:id', deleteOrder);
router.get('/customers', getCustomersList);
router.get('/inventory', getInventory);
router.put('/inventory/:id', updateInventoryStock);
router.get('/reports', getReports);

export default router;
