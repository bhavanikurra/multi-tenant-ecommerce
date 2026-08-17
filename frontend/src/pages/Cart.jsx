import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { removeFromCart, updateQuantity, clearCart } from '../store/slices/cartSlice';
import { Trash2, Plus, Minus, ArrowLeft, CreditCard, ShieldCheck, Mail } from 'lucide-react';

export default function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { store } = useSelector((state) => state.tenant);
  const { items } = useSelector((state) => state.cart);
  const { isAuthenticated, user, token } = useSelector((state) => state.auth);

  // Shipping Address States
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('');

  const [checkingOut, setCheckingOut] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const primaryColor = store?.theme?.primaryColor || '#4f46e5';
  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const handleQuantityChange = (productId, selectedVariants, newQty) => {
    if (newQty > 0) {
      dispatch(updateQuantity({ productId, selectedVariants, quantity: newQty }));
    }
  };

  const handleRemoveItem = (productId, selectedVariants) => {
    dispatch(removeFromCart({ productId, selectedVariants }));
  };

  const validateShippingForm = () => {
    if (!addressLine1 || !city || !state || !postalCode || !country) {
      setErrorMsg('Please fill in all required shipping address fields.');
      return false;
    }
    return true;
  };

  const handleStripeCheckout = async () => {
    if (!validateShippingForm()) return;
    setCheckingOut(true);
    setErrorMsg('');

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    try {
      const response = await fetch(`${API_URL}/api/orders/checkout-session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'x-tenant-id': store._id,
        },
        body: JSON.stringify({
          items: items.map(it => ({
            productId: it.productId,
            name: it.name,
            price: it.price,
            quantity: it.quantity
          })),
          shippingAddress: {
            addressLine1,
            addressLine2,
            city,
            state,
            postalCode,
            country
          },
          successUrl: `${window.location.origin}/success`,
          cancelUrl: window.location.href,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Stripe Checkout Session initialization failed.');
      }

      // Redirect to Stripe Checkout page
      window.location.href = data.url;
    } catch (err) {
      setErrorMsg(err.message);
      setCheckingOut(false);
    }
  };

  const handleMockCheckout = async () => {
    if (!validateShippingForm()) return;
    setCheckingOut(true);
    setErrorMsg('');

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    try {
      const response = await fetch(`${API_URL}/api/orders/mock-checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'x-tenant-id': store._id,
        },
        body: JSON.stringify({
          items: items.map(it => ({
            productId: it.productId,
            name: it.name,
            price: it.price,
            quantity: it.quantity
          })),
          shippingAddress: {
            addressLine1,
            addressLine2,
            city,
            state,
            postalCode,
            country
          }
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Checkout process error.');
      }

      // Successful order: clear cart & redirect
      dispatch(clearCart());
      navigate(`/success?order_id=${data.order._id}`);
    } catch (err) {
      setErrorMsg(err.message);
      setCheckingOut(false);
    }
  };

  if (!store) return null;

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div className="glass p-10 rounded-3xl border border-slate-800 max-w-md w-full">
          <ShoppingBagIcon className="h-16 w-16 text-slate-600 mx-auto mb-6" />
          <h2 className="text-xl font-bold text-white mb-2">Your Cart is Empty</h2>
          <p className="text-slate-400 text-xs mb-8">
            You haven't added any products to your cart yet. Explore our storefront and pick your favorites.
          </p>
          <Link
            to="/"
            className="px-6 py-3 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 hover:scale-105 transition-all shadow-lg"
            style={{ backgroundColor: primaryColor }}
          >
            <ArrowLeft className="h-4.5 w-4.5" />
            <span>Go Back Shopping</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center gap-2 mb-8">
        <Link to="/" className="text-slate-400 hover:text-white transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-3xl font-extrabold text-white">Your Shopping Basket</h1>
      </div>

      {errorMsg && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-lg mb-8 max-w-4xl">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Items & Shipping details */}
        <div className="lg:col-span-2 space-y-8">
          {/* Cart Items list */}
          <div className="glass border border-slate-800 rounded-2xl divide-y divide-slate-850 overflow-hidden">
            {items.map((item, idx) => (
              <div key={`${item.productId}-${idx}`} className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <img
                    src={item.image || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=100'}
                    alt={item.name}
                    className="h-16 w-16 object-cover rounded-lg border border-slate-805"
                  />
                  <div>
                    <h3 className="font-bold text-white text-sm">{item.name}</h3>
                    {Object.entries(item.selectedVariants).map(([name, val]) => (
                      <span key={name} className="inline-block text-[10px] text-slate-400 font-semibold bg-slate-900 border border-slate-800/80 px-1.5 py-0.5 rounded mt-1.5 mr-1">
                        {name}: {val}
                      </span>
                    ))}
                    <div className="text-slate-400 text-xs mt-1">${item.price.toFixed(2)}</div>
                  </div>
                </div>

                <div className="flex items-center gap-6 self-stretch sm:self-auto justify-between">
                  {/* Quantity adjustments */}
                  <div className="flex items-center border border-slate-800 rounded-lg bg-slate-950 overflow-hidden">
                    <button
                      onClick={() => handleQuantityChange(item.productId, item.selectedVariants, item.quantity - 1)}
                      className="p-2 text-slate-400 hover:text-white transition-colors hover:bg-slate-900"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="px-3 text-xs font-semibold text-white">{item.quantity}</span>
                    <button
                      onClick={() => handleQuantityChange(item.productId, item.selectedVariants, item.quantity + 1)}
                      className="p-2 text-slate-400 hover:text-white transition-colors hover:bg-slate-900"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <div className="text-right flex items-center gap-4">
                    <div className="font-bold text-white text-sm">
                      ${(item.price * item.quantity).toFixed(2)}
                    </div>
                    <button
                      onClick={() => handleRemoveItem(item.productId, item.selectedVariants)}
                      className="text-slate-500 hover:text-red-400 p-1 transition-colors"
                      title="Remove Item"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Shipping Details form */}
          <div className="glass border border-slate-800 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-white mb-4">Shipping Destination</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Street Address *</label>
                <input
                  type="text"
                  required
                  placeholder="123 Main St"
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  className="bg-slate-950 border border-slate-850 focus:border-indigo-500/50 rounded-xl block w-full px-4 py-2.5 text-slate-100 text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Apt, Suite, Unit (Optional)</label>
                <input
                  type="text"
                  placeholder="Apt 4B"
                  value={addressLine2}
                  onChange={(e) => setAddressLine2(e.target.value)}
                  className="bg-slate-950 border border-slate-850 focus:border-indigo-500/50 rounded-xl block w-full px-4 py-2.5 text-slate-100 text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">City *</label>
                  <input
                    type="text"
                    required
                    placeholder="New York"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="bg-slate-950 border border-slate-850 focus:border-indigo-500/50 rounded-xl block w-full px-4 py-2.5 text-slate-100 text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">State / Province *</label>
                  <input
                    type="text"
                    required
                    placeholder="NY"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="bg-slate-950 border border-slate-850 focus:border-indigo-500/50 rounded-xl block w-full px-4 py-2.5 text-slate-100 text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Postal / ZIP Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="10001"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="bg-slate-950 border border-slate-850 focus:border-indigo-500/50 rounded-xl block w-full px-4 py-2.5 text-slate-100 text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Country *</label>
                  <input
                    type="text"
                    required
                    placeholder="United States"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="bg-slate-950 border border-slate-850 focus:border-indigo-500/50 rounded-xl block w-full px-4 py-2.5 text-slate-100 text-xs focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Order Summary & Pay options */}
        <div>
          <div className="glass border border-slate-800 rounded-2xl p-6 sticky top-24">
            <h2 className="text-lg font-bold text-white mb-6">Order Summary</h2>

            <div className="space-y-3.5 pb-6 border-b border-slate-900">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-200">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-400">
                <span>Shipping</span>
                <span className="text-emerald-400 font-semibold uppercase text-[10px]">Free</span>
              </div>
            </div>

            <div className="flex justify-between items-center py-6 text-white font-extrabold text-lg mb-6">
              <span>Total</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>

            {/* Check Authorization status */}
            {!isAuthenticated ? (
              <div className="bg-slate-950 border border-slate-800/80 p-4 rounded-xl text-center space-y-3">
                <p className="text-xs text-slate-400">
                  Please log in or register a customer account to finalize your checkout.
                </p>
                <Link
                  to="/login"
                  className="w-full text-white py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all hover:opacity-95"
                  style={{ backgroundColor: primaryColor }}
                >
                  Log In to Checkout
                </Link>
              </div>
            ) : user.role !== 'customer' ? (
              <div className="bg-amber-500/5 border border-amber-500/10 p-4 rounded-xl text-center">
                <p className="text-xs text-amber-500">
                  Accounts with role <span className="font-bold font-mono">{user.role}</span> cannot checkout storefront products. Please log in as a Customer.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Stripe Checkout */}
                <button
                  onClick={handleStripeCheckout}
                  disabled={checkingOut}
                  className="w-full text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-95 transition-all text-xs shadow-lg shadow-indigo-600/5 disabled:opacity-50"
                  style={{ backgroundColor: primaryColor }}
                >
                  <CreditCard className="h-4 w-4" />
                  <span>{checkingOut ? 'Initializing...' : 'Checkout with Stripe'}</span>
                </button>

                {/* Sandbox Mock Checkout */}
                <button
                  onClick={handleMockCheckout}
                  disabled={checkingOut}
                  className="w-full bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-300 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all text-xs disabled:opacity-50"
                >
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  <span>Sandbox Test Checkout</span>
                </button>

                <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-500 pt-2 select-none">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Checkout is fully isolated and secure.</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Inline fallback for missing lucide icon
function ShoppingBagIcon(props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}
