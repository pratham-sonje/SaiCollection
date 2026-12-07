import express from 'express';
import multer from 'multer';
import { deleteUploadedImage, uploadProductImages } from '../controllers/uploadController.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 10 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, JPEG, PNG, and WEBP images are supported.'));
    }
  },
});

router.post('/', requireAdmin, upload.array('images', 10), uploadProductImages);
router.delete('/', requireAdmin, deleteUploadedImage);

export default router;
