import React from 'react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchStoreDetails } from '../store/slices/tenantSlice';
import { ShoppingBag, ArrowRight, Zap, Shield, CreditCard, BarChart3, Users } from 'lucide-react';

export default function LandingPage() {
  const dispatch = useDispatch();

  const handleSimulateTenant = (subdomain) => {
    dispatch(fetchStoreDetails(subdomain));
  };

  return (
    <div className="relative overflow-hidden min-height-screen flex flex-col justify-between">
      {/* Background blobs for premium styling */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-24 text-center relative z-10">
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white mb-6">
          Deploy Your Digital Storefront <br />
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            In Seconds, Globally.
          </span>
        </h1>
        
        <p className="max-w-2xl mx-auto text-base md:text-lg text-slate-400 mb-10 leading-relaxed">
          The ultimate multi-tenant SaaS e-commerce framework. Register, configure your catalog, customize your theme, and accept Stripe payments directly under your own custom domain.
        </p>

        <div className="flex flex-wrap justify-center gap-4 mb-20">
          <Link
            to="/register"
            className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-lg shadow-indigo-600/25 transition-all duration-300 hover:scale-105 flex items-center gap-2"
          >
            <span>Launch Your Store</span>
            <ArrowRight className="h-5 w-5" />
          </Link>
          <a
            href="#explore-tenants"
            className="px-8 py-3.5 bg-slate-905 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-slate-700 rounded-xl font-semibold transition-all"
          >
            Explore Demo Stores
          </a>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24">
          <div className="glass p-8 rounded-2xl text-left border border-slate-800">
            <div className="h-12 w-12 bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 rounded-xl flex items-center justify-center mb-6">
              <Shield className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Isolated Storefronts</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Your store's settings, database query scoping, customers, and inventory are strictly isolated. No cross-tenant data leaks.
            </p>
          </div>

          <div className="glass p-8 rounded-2xl text-left border border-slate-800">
            <div className="h-12 w-12 bg-purple-500/10 text-purple-400 border border-purple-500/25 rounded-xl flex items-center justify-center mb-6">
              <CreditCard className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Stripe Checkout</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Accept credit card payments securely. Orders are routed and tracked via direct Stripe integration.
            </p>
          </div>

          <div className="glass p-8 rounded-2xl text-left border border-slate-800">
            <div className="h-12 w-12 bg-pink-500/10 text-pink-400 border border-pink-500/25 rounded-xl flex items-center justify-center mb-6">
              <BarChart3 className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Detailed Analytics</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Track revenue, product performance, customer growth, and transactional metrics through our customized dashboards.
            </p>
          </div>
        </div>

        {/* Tenant Switcher / Interactive Exploration */}
        <section id="explore-tenants" className="max-w-4xl mx-auto">
          <div className="glass border border-slate-800 rounded-3xl p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>
            <div className="relative z-10">
              <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-3">
                Simulated Tenant Stores
              </h2>
              <p className="text-slate-400 text-sm mb-8 max-w-xl mx-auto">
                Test the multi-tenant architecture. Click below to load the context of predefined tenant storefronts. You will notice the navbar name, colors, and layout update instantly.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Alice's Shoes */}
                <button
                  onClick={() => handleSimulateTenant('test-subdomain-alice')}
                  className="glass-hover border border-slate-800 bg-slate-900/40 p-5 rounded-2xl text-left flex items-start gap-4 transition-all"
                >
                  <div className="h-10 w-10 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg flex items-center justify-center shrink-0">
                    <ShoppingBag className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-white">Alice Shoes Store</h4>
                    <p className="text-xs text-slate-400 mt-1 mb-2">Subdomain: `test-subdomain-alice`</p>
                    <span className="text-xs text-emerald-400 font-semibold px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded-md">
                      Theme: Emerald & Dark
                    </span>
                  </div>
                </button>

                {/* Bob's Apparel */}
                <button
                  onClick={() => handleSimulateTenant('test-subdomain-bob')}
                  className="glass-hover border border-slate-800 bg-slate-900/40 p-5 rounded-2xl text-left flex items-start gap-4 transition-all"
                >
                  <div className="h-10 w-10 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-lg flex items-center justify-center shrink-0">
                    <ShoppingBag className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-white">Bob Apparel Store</h4>
                    <p className="text-xs text-slate-400 mt-1 mb-2">Subdomain: `test-subdomain-bob`</p>
                    <span className="text-xs text-amber-400 font-semibold px-2 py-0.5 bg-amber-500/10 border border-amber-500/20 rounded-md">
                      Theme: Amber & Slate
                    </span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-600">
        <p>&copy; 2026 Zaalima SaaS Inc. All rights reserved.</p>
      </footer>
    </div>
  );
}
