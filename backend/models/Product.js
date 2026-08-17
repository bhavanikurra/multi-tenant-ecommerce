const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Store',
      required: [true, 'Store reference (tenant key) is required'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price cannot be negative'],
    },
    images: {
      type: [String],
      default: [],
    },
    category: {
      type: String,
      trim: true,
      default: 'General',
    },
    inventory: {
      type: Number,
      required: [true, 'Inventory count is required'],
      min: [0, 'Inventory cannot be negative'],
      default: 0,
    },
    variants: [
      {
        name: { type: String, required: true }, // e.g. "Size", "Color"
        values: [{ type: String, required: true }], // e.g. ["S", "M", "L"]
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Indexing optimizations for multi-tenant query speeds
ProductSchema.index({ storeId: 1, category: 1 });

module.exports = mongoose.model('Product', ProductSchema);
