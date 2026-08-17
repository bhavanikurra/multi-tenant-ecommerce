import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Fetch current user details
export const fetchCurrentUser = createAsyncThunk(
  'auth/fetchCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return null;

      const response = await fetch(`${API_URL}/api/auth/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!response.ok) {
        localStorage.removeItem('token');
        return rejectWithValue(data.error || 'Failed to authenticate token');
      }
      return data; // returns { user, store }
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Login User (Customer or Vendor/Admin)
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password, tenantId }, { rejectWithValue }) => {
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (tenantId) {
        headers['x-tenant-id'] = tenantId;
      }

      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        return rejectWithValue(data.error || 'Invalid credentials');
      }

      localStorage.setItem('token', data.token);
      return data; // returns { token, user, store }
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Register Vendor
export const registerVendor = createAsyncThunk(
  'auth/registerVendor',
  async ({ name, email, password, storeName, subdomain }, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/api/auth/register-vendor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, storeName, subdomain }),
      });

      const data = await response.json();
      if (!response.ok) {
        return rejectWithValue(data.error || 'Registration failed');
      }

      localStorage.setItem('token', data.token);
      return data; // returns { token, user, store }
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Register Customer
export const registerCustomer = createAsyncThunk(
  'auth/registerCustomer',
  async ({ name, email, password, tenantId }, { rejectWithValue }) => {
    try {
      if (!tenantId) {
        return rejectWithValue('Cannot register customer outside of a storefront context.');
      }

      const response = await fetch(`${API_URL}/api/auth/register-customer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-tenant-id': tenantId,
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        return rejectWithValue(data.error || 'Registration failed');
      }

      localStorage.setItem('token', data.token);
      return data; // returns { token, user }
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  user: null,
  vendorStore: null, // If the logged-in user is a vendor, their store settings
  token: localStorage.getItem('token') || null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      localStorage.removeItem('token');
      state.user = null;
      state.vendorStore = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Current User
    builder
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.user = action.payload.user;
          state.vendorStore = action.payload.store || null;
          state.isAuthenticated = true;
        } else {
          state.user = null;
          state.isAuthenticated = false;
        }
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        state.loading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
      });

    // Login
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.vendorStore = action.payload.store || null;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Register Vendor
    builder
      .addCase(registerVendor.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerVendor.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.vendorStore = action.payload.store || null;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(registerVendor.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Register Customer
    builder
      .addCase(registerCustomer.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerCustomer.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(registerCustomer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
