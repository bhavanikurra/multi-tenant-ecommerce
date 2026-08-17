import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Fetch products for the current tenant storefront
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (tenantId, { rejectWithValue }) => {
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (tenantId) {
        headers['x-tenant-id'] = tenantId;
      }

      const response = await fetch(`${API_URL}/api/products`, {
        method: 'GET',
        headers,
      });

      const data = await response.json();
      if (!response.ok) {
        return rejectWithValue(data.error || 'Failed to fetch products');
      }
      return data.products; // returns array of products
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Create Product (Vendor only)
export const addProduct = createAsyncThunk(
  'products/addProduct',
  async ({ productData, tenantId }, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState();
      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${auth.token}`,
      };
      if (tenantId) {
        headers['x-tenant-id'] = tenantId;
      }

      const response = await fetch(`${API_URL}/api/products`, {
        method: 'POST',
        headers,
        body: JSON.stringify(productData),
      });

      const data = await response.json();
      if (!response.ok) {
        return rejectWithValue(data.error || 'Failed to create product');
      }
      return data.product;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Update Product (Vendor only)
export const updateProduct = createAsyncThunk(
  'products/updateProduct',
  async ({ productId, productData }, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState();
      const response = await fetch(`${API_URL}/api/products/${productId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${auth.token}`,
        },
        body: JSON.stringify(productData),
      });

      const data = await response.json();
      if (!response.ok) {
        return rejectWithValue(data.error || 'Failed to update product');
      }
      return data.product;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Delete Product (Vendor only)
export const deleteProduct = createAsyncThunk(
  'products/deleteProduct',
  async (productId, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState();
      const response = await fetch(`${API_URL}/api/products/${productId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${auth.token}`,
        },
      });

      const data = await response.json();
      if (!response.ok) {
        return rejectWithValue(data.error || 'Failed to delete product');
      }
      return productId; // Return deleted ID to filter state
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  products: [],
  loading: false,
  error: null,
};

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearProductError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Products
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Add Product
      .addCase(addProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.products.unshift(action.payload);
      })
      .addCase(addProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Update Product
      .addCase(updateProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.products.findIndex((p) => p._id === action.payload._id);
        if (index !== -1) {
          state.products[index] = action.payload;
        }
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Delete Product
      .addCase(deleteProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.products = state.products.filter((p) => p._id !== action.payload);
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearProductError } = productSlice.actions;
export default productSlice.reducer;
