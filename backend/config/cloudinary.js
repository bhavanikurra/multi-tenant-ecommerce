const cloudinary = require('cloudinary').v2;

const isConfigured = 
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET;

if (isConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  console.log('Cloudinary Configured: SUCCESS');
} else {
  console.warn('Cloudinary environment variables missing. Falling back to Mock Unsplash image uploads.');
}

/**
 * Uploads a base64 image string to Cloudinary or returns a mock URL.
 * @param {string} fileStr - base64 string or file path
 * @param {string} category - product category to select relevant mock images
 * @returns {Promise<{ url: string, public_id: string }>}
 */
const uploadImage = async (fileStr, category = 'general') => {
  if (isConfigured) {
    try {
      const uploadResponse = await cloudinary.uploader.upload(fileStr, {
        upload_preset: 'ml_default', // standard default preset
        folder: 'multi-tenant-saas',
      });
      return {
        url: uploadResponse.secure_url,
        public_id: uploadResponse.public_id,
      };
    } catch (error) {
      console.error('Cloudinary upload failure, using mock fallback:', error);
      // Fallback in case Cloudinary API fails dynamically
      return getMockImage(category);
    }
  } else {
    // Simulated upload delay
    await new Promise((resolve) => setTimeout(resolve, 800));
    return getMockImage(category);
  }
};

// Curated list of high-quality mock product image categories
const getMockImage = (category) => {
  const normalizedCat = category.toLowerCase();
  
  const mockImages = {
    shoes: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&q=80&w=600'
    ],
    apparel: [
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=600'
    ],
    electronics: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&q=80&w=600'
    ]
  };

  let chosenList = mockImages.apparel;
  if (normalizedCat.includes('shoe')) {
    chosenList = mockImages.shoes;
  } else if (normalizedCat.includes('elect') || normalizedCat.includes('gadg') || normalizedCat.includes('phone')) {
    chosenList = mockImages.electronics;
  }

  // Return a random image from the category list
  const randomIndex = Math.floor(Math.random() * chosenList.length);
  return {
    url: chosenList[randomIndex],
    public_id: `mock_asset_${Math.random().toString(36).substring(7)}`,
  };
};

module.exports = { uploadImage };
