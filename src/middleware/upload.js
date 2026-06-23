import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import cloudinary from '../config/cloudinary.js';

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    if (!req.folder) {
      throw new Error('Upload folder is required');
    }

    return {
      folder: req.folder,
      resource_type: 'auto',
      public_id: `${Date.now()}-${file.originalname
        .split('.')[0]
        .replace(/\s+/g, '-')}`,
    };
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'application/pdf',
  ];

  if (!allowedTypes.includes(file.mimetype)) {
    return cb(
      new Error(
        'Only JPG, JPEG, PNG, WEBP images and PDF files are allowed'
      ),
      false
    );
  }

  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 20 * 1024 * 1024, // 20 MB
  },
});

export default upload;