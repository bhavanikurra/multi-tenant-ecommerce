import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchStoreDetails, clearTenant } from '../store/slices/tenantSlice';
import { Globe, Layers, ArrowRight, X } from 'lucide-react';

export default function DevTenantBanner() {
  const dispatch = useDispatch();
  const { store, loading } = useSelector((state) => state.tenant);
  const [subdomainInput, setSubdomainInput] = useState('');
  const [isOpen, setIsOpen] = useState(true);

  const handleSwitch = (e) => {
    e.preventDefault();
    if (subdomainInput.trim()) {
      dispatch(fetchStoreDetails(subdomainInput.trim().toLowerCase()));
      setSubdomainInput('');
    }
  };

  const handleClear = () => {
    dispatch(clearTenant());
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 z-50 p-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-105"
        title="Open Dev Tenant Switcher"
      >
        <Layers className="h-5 w-5" />
      </button>
    );
  }

  return (
    <div className="bg-slate-900 border-b border-slate-800 text-xs px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-slate-300 relative z-50">
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center justify-center p-1 bg-indigo-500/10 text-indigo-400 rounded-md border border-indigo-500/20 font-bold">DEV</span>
        <div className="flex items-center gap-1.5 font-medium">
          <Globe className="h-3.5 w-3.5 text-indigo-400" />
          <span>Active Tenant Context:</span>
          {store ? (
            <span className="text-emerald-400 font-semibold px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded-md">
              {store.name} ({store.subdomain}.localhost)
            </span>
          ) : (
            <span className="text-amber-400 font-semibold px-2 py-0.5 bg-amber-500/10 border border-amber-500/20 rounded-md">
              Global Platform (Main SaaS Portal)
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <form onSubmit={handleSwitch} className="flex items-center gap-1.5">
          <input
            type="text"
            placeholder="Enter subdomain (e.g. shop1)..."
            value={subdomainInput}
            onChange={(e) => setSubdomainInput(e.target.value)}
            disabled={loading}
            className="bg-slate-950 border border-slate-700 px-2 py-1 rounded-md text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 w-44"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-3 py-1 rounded-md flex items-center gap-1 font-medium transition-all"
          >
            <span>Switch</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </form>

        {store && (
          <button
            onClick={handleClear}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1 rounded-md border border-slate-700 font-medium transition-all"
          >
            Clear Context
          </button>
        )}

        <button 
          onClick={() => setIsOpen(false)}
          className="text-slate-500 hover:text-slate-300 p-1 transition-all"
          title="Minimize Panel"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
