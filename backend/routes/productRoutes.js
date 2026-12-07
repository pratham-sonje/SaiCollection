import express from 'express';
import {
  createProduct,
  deleteProduct,
  getAdminDashboardData,
  getPublicProductById,
  getPublicProducts,
  updateProduct,
} from '../controllers/productController.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getPublicProducts);
router.get('/admin/dashboard', requireAdmin, getAdminDashboardData);
router.get('/:id', getPublicProductById);
router.post('/', requireAdmin, createProduct);
router.put('/:id', requireAdmin, updateProduct);
router.delete('/:id', requireAdmin, deleteProduct);

export default router;
