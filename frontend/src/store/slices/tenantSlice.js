import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Fetch details for the current storefront
export const fetchStoreDetails = createAsyncThunk(
  'tenant/fetchStoreDetails',
  async (tenantId, { rejectWithValue }) => {
    try {
      const headers = {};
      if (tenantId) {
        headers['x-tenant-id'] = tenantId;
      } else {
        // Fallback: detect subdomain from window.location
        const host = window.location.host;
        const parts = host.split('.');
        if (parts.length > 1 && !parts[0].includes('localhost') && parts[0] !== 'www') {
          headers['x-tenant-id'] = parts[0];
        }
      }

      // We will point to port 5000 in development, using dynamic host checks
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await fetch(`${API_URL}/api/store/current`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
      });

      const data = await response.json();
      if (!response.ok) {
        return rejectWithValue(data.error || 'Failed to fetch store details');
      }
      return data.store;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  store: null,
  loading: false,
  error: null,
};

const tenantSlice = createSlice({
  name: 'tenant',
  initialState,
  reducers: {
    clearTenant: (state) => {
      state.store = null;
      state.error = null;
    },
    setTenantDirectly: (state, action) => {
      state.store = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStoreDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStoreDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.store = action.payload;
      })
      .addCase(fetchStoreDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.store = null;
      });
  },
});

export const { clearTenant, setTenantDirectly } = tenantSlice.actions;
export default tenantSlice.reducer;
