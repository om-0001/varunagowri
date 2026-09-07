import express from 'express';
import { getShopInfo } from '../controllers/shopController.js';

const router = express.Router();

router.get('/', getShopInfo);

export default router;
