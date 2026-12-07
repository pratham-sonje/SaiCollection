import { v2 as cloudinary } from 'cloudinary';

const PLACEHOLDER_VALUES = new Set([
  '',
  'your_cloud_name',
  'your_api_key',
  'your_api_secret',
]);

export function configureCloudinary() {
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();

  const isRealConfig =
    !PLACEHOLDER_VALUES.has(cloudName) &&
    !PLACEHOLDER_VALUES.has(apiKey) &&
    !PLACEHOLDER_VALUES.has(apiSecret);

  if (isRealConfig) {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });
    return true;
  }
  return false;
}

export { cloudinary };
