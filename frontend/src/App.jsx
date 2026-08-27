// Frontend routing configurations - Member 2 (Frontend Lead)
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { fetchCurrentUser } from './store/slices/authSlice';
import { fetchStoreDetails } from './store/slices/tenantSlice';

// Components & Pages
import Navbar from './components/Navbar';
import DevTenantBanner from './components/DevTenantBanner';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import Storefront from './pages/Storefront';
import VendorDashboard from './pages/VendorDashboard';
import Cart from './pages/Cart';
import Success from './pages/Success';

export default function App() {
  const dispatch = useDispatch();
  const { store } = useSelector((state) => state.tenant);
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  // Initialize Auth & Tenant Session
  useEffect(() => {
    dispatch(fetchCurrentUser());
    
    // Check if accessing via subdomain on load
    const host = window.location.host;
    const parts = host.split('.');
    if (parts.length > 1 && !parts[0].includes('localhost') && parts[0] !== 'www') {
      dispatch(fetchStoreDetails(parts[0]));
    }
  }, [dispatch]);

  // Dynamically set page title and font family based on resolved tenant store
  useEffect(() => {
    if (store) {
      document.title = `${store.name} | Powered by Zaalima`;
    } else {
      document.title = 'Zaalima Multi-Tenant E-Commerce SaaS';
    }
  }, [store]);

  return (
    <Router>
      <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 transition-colors duration-300">
        {/* Developer Toolbar to Switch Storefronts Easily */}
        <DevTenantBanner />
        
        {/* Core Nav */}
        <Navbar />

        {/* Dynamic Route Content */}
        <div className="flex-grow">
          <Routes>
            {/* If a store context is resolved, '/' points to the Storefront. 
                Otherwise, it points to the general platform Landing Page. */}
            <Route 
              path="/" 
              element={store ? <Storefront /> : <LandingPage />} 
            />

            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/success" element={<Success />} />
            
            {/* Vendor panel protected routing */}
            <Route 
              path="/vendor/dashboard" 
              element={
                isAuthenticated && user?.role === 'vendor' ? (
                  <VendorDashboard />
                ) : (
                  <Navigate to="/login" replace />
                )
              } 
            />

            {/* Fallback route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}
