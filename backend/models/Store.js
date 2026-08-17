const mongoose = require('mongoose');

const StoreSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Store name is required'],
      trim: true,
    },
    subdomain: {
      type: String,
      required: [true, 'Store subdomain is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[a-z0-9-]+$/, 'Subdomain can only contain alphanumeric characters and hyphens'],
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Store owner (vendor) is required'],
    },
    description: {
      type: String,
      default: '',
    },
    logo: {
      type: String,
      default: '',
    },
    theme: {
      primaryColor: {
        type: String,
        default: '#4f46e5', // Indigo-600
      },
      secondaryColor: {
        type: String,
        default: '#0f172a', // Slate-900
      },
      accentColor: {
        type: String,
        default: '#f59e0b', // Amber-500
      },
      font: {
        type: String,
        default: 'Inter',
      },
    },
    status: {
      type: String,
      enum: ['active', 'suspended', 'maintenance'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Store', StoreSchema);
