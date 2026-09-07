import express from 'express';
import {
  getPublicPhotos,
  getAdminPhotos,
  addPhoto,
  updatePhoto,
  deletePhoto
} from '../controllers/photoController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getPublicPhotos);

// Owner protected routes
router.get('/admin', protect, authorize('owner'), getAdminPhotos);
router.post('/', protect, authorize('owner'), upload.single('image'), addPhoto);
router.put('/:id', protect, authorize('owner'), upload.single('image'), updatePhoto);
router.delete('/:id', protect, authorize('owner'), deletePhoto);

export default router;
