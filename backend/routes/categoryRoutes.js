import express from 'express';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../controllers/categoryController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/', getCategories);
router.post('/', protect, authorize('owner'), upload.single('image'), createCategory);
router.put('/:id', protect, authorize('owner'), upload.single('image'), updateCategory);
router.delete('/:id', protect, authorize('owner'), deleteCategory);

export default router;
