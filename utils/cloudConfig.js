require('dotenv').config();

const cloudinary = require('cloudinary').v2;
const cloudinaryStorageModule = require('multer-storage-cloudinary');
const CloudinaryStorage =
  cloudinaryStorageModule.CloudinaryStorage ||
  cloudinaryStorageModule.default ||
  cloudinaryStorageModule;
const multer = require('multer');

const readEnv = (...keys) => {
  for (const key of keys) {
    const rawValue = process.env[key];
    if (typeof rawValue === 'string' && rawValue.trim()) {
      return rawValue.trim().replace(/;+$/, '');
    }
  }
  return undefined;
};

const cloudName = readEnv('CLOUDINARY_CLOUD_NAME', 'CLOUD_NAME');
const apiKey = readEnv('CLOUDINARY_API_KEY', 'API_KEY');
const apiSecret = readEnv('CLOUDINARY_API_SECRET', 'API_SECRET');

if (!cloudName || !apiKey || !apiSecret) {
  throw new Error('Cloudinary credentials are missing. Set CLOUDINARY_CLOUD_NAME/CLOUDINARY_API_KEY/CLOUDINARY_API_SECRET or CLOUD_NAME/API_KEY/API_SECRET in .env.');
}

cloudinary.config({
  cloud_name: cloudName,
  api_key: apiKey,
  api_secret: apiSecret,
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'wanderlust_listings',
    allowed_formats: ['jpeg', 'jpg', 'png', 'webp'],
  },
});

const upload = multer({ storage });

module.exports = {
  cloudinary,
  upload,
};