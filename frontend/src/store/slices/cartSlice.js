import { createSlice } from '@reduxjs/toolkit';

const loadCartFromStorage = () => {
  try {
    const serializedCart = localStorage.getItem('saas_cart');
    if (serializedCart) {
      return JSON.parse(serializedCart);
    }
  } catch (err) {
    console.error('Error loading cart from storage:', err);
  }
  return { items: [], storeId: null };
};

const saveCartToStorage = (state) => {
  try {
    localStorage.setItem('saas_cart', JSON.stringify({
      items: state.items,
      storeId: state.storeId
    }));
  } catch (err) {
    console.error('Error saving cart to storage:', err);
  }
};

const initialState = loadCartFromStorage();

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const { product, quantity, selectedVariants, storeId } = action.payload;

      // Multi-Tenant Isolation Check:
      // If adding an item from a different store, reset the cart to prevent mixing tenant purchases
      if (state.storeId && state.storeId !== storeId) {
        state.items = [];
      }
      state.storeId = storeId;

      // Unique identifier for items matching same variants
      const variantKey = selectedVariants ? JSON.stringify(selectedVariants) : '';
      const existingItemIndex = state.items.findIndex(
        (item) => item.productId === product._id && JSON.stringify(item.selectedVariants || {}) === variantKey
      );

      if (existingItemIndex > -1) {
        state.items[existingItemIndex].quantity += quantity;
      } else {
        state.items.push({
          productId: product._id,
          name: product.name,
          price: product.price,
          quantity,
          image: product.images?.[0] || '',
          selectedVariants: selectedVariants || {},
        });
      }

      saveCartToStorage(state);
    },
    removeFromCart: (state, action) => {
      const { productId, selectedVariants } = action.payload;
      const variantKey = selectedVariants ? JSON.stringify(selectedVariants) : '';
      
      state.items = state.items.filter(
        (item) => !(item.productId === productId && JSON.stringify(item.selectedVariants || {}) === variantKey)
      );

      if (state.items.length === 0) {
        state.storeId = null;
      }

      saveCartToStorage(state);
    },
    updateQuantity: (state, action) => {
      const { productId, selectedVariants, quantity } = action.payload;
      const variantKey = selectedVariants ? JSON.stringify(selectedVariants) : '';
      
      const itemIndex = state.items.findIndex(
        (item) => item.productId === productId && JSON.stringify(item.selectedVariants || {}) === variantKey
      );

      if (itemIndex > -1 && quantity > 0) {
        state.items[itemIndex].quantity = quantity;
      }

      saveCartToStorage(state);
    },
    clearCart: (state) => {
      state.items = [];
      state.storeId = null;
      saveCartToStorage(state);
    },
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
