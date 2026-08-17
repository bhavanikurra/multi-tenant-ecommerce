import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { logout } from '../store/slices/authSlice';
import { ShoppingBag, LogOut, User, LayoutDashboard, Settings } from 'lucide-react';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { store } = useSelector((state) => state.tenant);
  const cartItems = useSelector((state) => state.cart.items);
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  // Resolve styles dynamically based on tenant store settings
  const primaryColor = store?.theme?.primaryColor || '#4f46e5'; // default indigo-600
  const headerBg = store ? 'bg-slate-900/80' : 'bg-slate-950/80';
  
  return (
    <header className={`${headerBg} backdrop-blur-md border-b border-slate-800/80 sticky top-0 z-40 transition-all duration-300`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo / Title */}
          <div className="flex items-center">
            {store ? (
              <Link to="/" className="flex items-center gap-2">
                {store.logo ? (
                  <img src={store.logo} alt={store.name} className="h-8 w-auto rounded-md" />
                ) : (
                  <div 
                    className="h-8 w-8 rounded-lg flex items-center justify-center text-white font-black"
                    style={{ backgroundColor: primaryColor }}
                  >
                    {store.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="text-xl font-bold tracking-tight text-white hover:opacity-95 transition-all">
                  {store.name}
                </span>
              </Link>
            ) : (
              <Link to="/" className="flex items-center gap-2.5">
                <div className="h-9 w-9 bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                  <ShoppingBag className="h-5 w-5 text-white" />
                </div>
                <span className="text-2xl font-black bg-gradient-to-r from-white via-indigo-200 to-indigo-400 bg-clip-text text-transparent tracking-tight">
                  Zaalima<span className="text-indigo-400 font-medium text-sm align-super ml-0.5">SaaS</span>
                </span>
              </Link>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-4">
            {store && (
              <Link to="/cart" className="relative p-2 text-slate-400 hover:text-slate-200 transition-colors" title="View Cart">
                <ShoppingBag className="h-5.5 w-5.5" />
                {cartCount > 0 && (
                  <span 
                    className="absolute -top-0.5 -right-0.5 h-4.5 w-4.5 rounded-full text-[9px] font-black text-white flex items-center justify-center border border-slate-950 animate-pulse"
                    style={{ backgroundColor: primaryColor }}
                  >
                    {cartCount}
                  </span>
                )}
              </Link>
            )}

            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-sm font-medium text-slate-200">{user.name}</span>
                  <span className="text-xs text-slate-400 capitalize">{user.role.replace('_', ' ')}</span>
                </div>
                
                {/* Vendor Dashboard Button */}
                {user.role === 'vendor' && (
                  <Link
                    to="/vendor/dashboard"
                    className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 hover:border-slate-600 rounded-lg text-sm font-medium transition-all"
                  >
                    <LayoutDashboard className="h-4 w-4 text-indigo-400" />
                    <span className="hidden md:inline">Dashboard</span>
                  </Link>
                )}

                <button
                  onClick={handleLogout}
                  className="p-2 text-slate-400 hover:text-red-400 transition-colors rounded-lg hover:bg-slate-800/50"
                  title="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="text-sm font-semibold text-slate-300 hover:text-white px-4 py-2 transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-semibold text-white px-4 py-2 rounded-lg transition-all duration-300 hover:shadow-lg"
                  style={{
                    backgroundColor: primaryColor,
                    boxShadow: `0 4px 12px ${primaryColor}20`
                  }}
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
