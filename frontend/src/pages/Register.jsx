import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { registerVendor, registerCustomer, clearError } from '../store/slices/authSlice';
import { User, Mail, Lock, Store as StoreIcon, Globe, ArrowRight, Eye, EyeOff } from 'lucide-react';

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { store } = useSelector((state) => state.tenant);
  const { loading, error, isAuthenticated, user } = useSelector((state) => state.auth);

  // Core inputs
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Vendor specific inputs
  const [storeName, setStoreName] = useState('');
  const [subdomain, setSubdomain] = useState('');

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'vendor') {
        navigate('/vendor/dashboard');
      } else {
        navigate('/');
      }
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (store) {
      // Customer registration
      dispatch(registerCustomer({ name, email, password, tenantId: store._id }));
    } else {
      // Vendor registration
      dispatch(registerVendor({ name, email, password, storeName, subdomain }));
    }
  };

  const primaryColor = store?.theme?.primaryColor || '#4f46e5';

  return (
    <div className="flex items-center justify-center min-height-screen py-16 px-4 relative">
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="glass max-w-lg w-full p-8 rounded-2xl border border-slate-800 shadow-2xl relative z-10">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-white">
            {store ? `Create account at ${store.name}` : 'Start Selling Today'}
          </h2>
          <p className="text-slate-400 text-sm mt-2">
            {store 
              ? 'Join as a customer to track orders and save your details' 
              : 'Launch your independent multi-tenant storefront'
            }
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* User Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Full Name
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <User className="h-4.5 w-4.5" />
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="bg-slate-950 border border-slate-800 focus:border-indigo-500/50 rounded-xl block w-full pl-10 pr-4 py-3 text-slate-100 placeholder-slate-600 focus:outline-none transition-all text-sm"
              />
            </div>
          </div>

          {/* Email Address */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <Mail className="h-4.5 w-4.5" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="john@example.com"
                className="bg-slate-950 border border-slate-800 focus:border-indigo-500/50 rounded-xl block w-full pl-10 pr-4 py-3 text-slate-100 placeholder-slate-600 focus:outline-none transition-all text-sm"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <Lock className="h-4.5 w-4.5" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="•••••••• (Min 6 chars)"
                className="bg-slate-950 border border-slate-800 focus:border-indigo-500/50 rounded-xl block w-full pl-10 pr-10 py-3 text-slate-100 placeholder-slate-600 focus:outline-none transition-all text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300"
              >
                {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
              </button>
            </div>
          </div>

          {/* Vendor Specific Store Configurations */}
          {!store && (
            <div className="pt-4 mt-4 border-t border-slate-900 space-y-5">
              <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-1.5">
                <StoreIcon className="h-4 w-4 text-indigo-400" />
                Store Configuration
              </h3>

              {/* Store Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Storefront Name
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                    <StoreIcon className="h-4.5 w-4.5" />
                  </span>
                  <input
                    type="text"
                    required={!store}
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    placeholder="Alice's Vintage Boots"
                    className="bg-slate-950 border border-slate-800 focus:border-indigo-500/50 rounded-xl block w-full pl-10 pr-4 py-3 text-slate-100 placeholder-slate-600 focus:outline-none transition-all text-sm"
                  />
                </div>
              </div>

              {/* Subdomain */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Store Subdomain
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                    <Globe className="h-4.5 w-4.5" />
                  </span>
                  <input
                    type="text"
                    required={!store}
                    value={subdomain}
                    onChange={(e) => setSubdomain(e.target.value.replace(/[^a-zA-Z0-9-]/g, '').toLowerCase())}
                    placeholder="vintage-boots"
                    className="bg-slate-950 border border-slate-800 focus:border-indigo-500/50 rounded-xl block w-full pl-10 pr-24 py-3 text-slate-100 placeholder-slate-600 focus:outline-none transition-all text-sm font-mono"
                  />
                  <span className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 text-xs font-semibold select-none border-l border-slate-800/80 pl-3 bg-slate-900/50 rounded-r-xl">
                    .localhost
                  </span>
                </div>
                <p className="text-slate-500 text-xs mt-1.5 pl-1">
                  Only lowercase letters, numbers, and hyphens allowed.
                </p>
              </div>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all duration-300 shadow-lg hover:shadow-indigo-500/10 disabled:opacity-50"
            style={{
              backgroundColor: primaryColor,
            }}
          >
            {loading ? 'Creating Account...' : (store ? 'Register Now' : 'Create Store')}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-900 text-center text-xs text-slate-500">
          <p>
            Already have an account?{' '}
            <Link to="/login" className="font-semibold transition-colors hover:text-white" style={{ color: primaryColor }}>
              Log in instead
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
