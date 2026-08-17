import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { setTenantDirectly } from '../store/slices/tenantSlice';
import { fetchProducts, addProduct, updateProduct, deleteProduct } from '../store/slices/productSlice';
import { 
  DollarSign, ShoppingBag, Users, Palette, Settings, LayoutDashboard, 
  CheckCircle, RefreshCw, Package, Plus, Trash2, Edit, X, Upload, Eye 
} from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function VendorDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, vendorStore, token } = useSelector((state) => state.auth);
  const { products, loading: productsLoading } = useSelector((state) => state.products);

  // Tab: overview, inventory, settings
  const [activeTab, setActiveTab] = useState('overview');

  // Overview Mock Metrics
  const mockRevenue = products.reduce((acc, p) => acc + (p.price * (15 - (p.inventory % 10))), 0) + 1240;
  const mockOrders = Math.floor(mockRevenue / 85);
  const mockCustomers = Math.floor(mockOrders * 0.8);

  const [analytics, setAnalytics] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);

  // Fetch real analytics data
  useEffect(() => {
    if (activeTab === 'overview' && token) {
      setLoadingAnalytics(true);
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      fetch(`${API_URL}/api/analytics/vendor`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setAnalytics(data);
          }
        })
        .catch((err) => console.error('Error fetching analytics:', err))
        .finally(() => setLoadingAnalytics(false));
    }
  }, [activeTab, token]);

  // Form states for Store Customization
  const [storeName, setStoreName] = useState('');
  const [storeDescription, setStoreDescription] = useState('');
  const [primaryColor, setPrimaryColor] = useState('');
  const [secondaryColor, setSecondaryColor] = useState('');
  const [accentColor, setAccentColor] = useState('');

  // Form states for Product CRUD
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodInventory, setProdInventory] = useState('');
  const [prodDescription, setProdDescription] = useState('');
  const [prodImageBase64, setProdImageBase64] = useState('');
  const [prodImageUrl, setProdImageUrl] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [variantName, setVariantName] = useState('');
  const [variantValues, setVariantValues] = useState('');

  // Editing state
  const [editingProductId, setEditingProductId] = useState(null);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [updating, setUpdating] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'vendor') {
      navigate('/login');
      return;
    }

    if (vendorStore) {
      setStoreName(vendorStore.name || '');
      setStoreDescription(vendorStore.description || '');
      setPrimaryColor(vendorStore.theme?.primaryColor || '#4f46e5');
      setSecondaryColor(vendorStore.theme?.secondaryColor || '#0f172a');
      setAccentColor(vendorStore.theme?.accentColor || '#f59e0b');
      
      // Fetch products for vendor's store
      dispatch(fetchProducts(vendorStore._id));
    }
  }, [user, vendorStore, navigate, dispatch]);

  const handleImageFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setProdImageBase64(reader.result);
      // Automatically trigger simulated/Cloudinary upload when selected
      handleImageUpload(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleImageUpload = async (base64Data) => {
    setUploadingImage(true);
    setErrorMsg('');
    
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    try {
      const response = await fetch(`${API_URL}/api/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          image: base64Data,
          category: prodCategory || 'general'
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to upload image');
      }

      setProdImageUrl(data.url);
    } catch (err) {
      setErrorMsg(`Image upload notice: ${err.message}`);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleCreateProduct = (e) => {
    e.preventDefault();
    setUpdating(true);
    setSuccessMsg('');
    setErrorMsg('');

    const productData = {
      name: prodName,
      description: prodDescription,
      price: parseFloat(prodPrice),
      inventory: parseInt(prodInventory),
      category: prodCategory || 'General',
      images: prodImageUrl ? [prodImageUrl] : [],
      variants: variantName ? [{ name: variantName, values: variantValues.split(',').map(v => v.trim()) }] : [],
    };

    dispatch(addProduct({ productData, tenantId: vendorStore._id }))
      .unwrap()
      .then(() => {
        setSuccessMsg('Product added successfully!');
        resetProductForm();
        setIsAddOpen(false);
      })
      .catch((err) => {
        setErrorMsg(err);
      })
      .finally(() => {
        setUpdating(false);
      });
  };

  const handleUpdateProductSubmit = (e, productId) => {
    e.preventDefault();
    setUpdating(true);
    setSuccessMsg('');
    setErrorMsg('');

    const productData = {
      name: prodName,
      description: prodDescription,
      price: parseFloat(prodPrice),
      inventory: parseInt(prodInventory),
      category: prodCategory || 'General',
      images: prodImageUrl ? [prodImageUrl] : [],
      variants: variantName ? [{ name: variantName, values: variantValues.split(',').map(v => v.trim()) }] : [],
    };

    dispatch(updateProduct({ productId, productData }))
      .unwrap()
      .then(() => {
        setSuccessMsg('Product updated successfully!');
        resetProductForm();
        setEditingProductId(null);
      })
      .catch((err) => {
        setErrorMsg(err);
      })
      .finally(() => {
        setUpdating(false);
      });
  };

  const startEditProduct = (product) => {
    setEditingProductId(product._id);
    setProdName(product.name);
    setProdCategory(product.category || '');
    setProdPrice(product.price);
    setProdInventory(product.inventory);
    setProdDescription(product.description || '');
    setProdImageUrl(product.images?.[0] || '');
    if (product.variants?.length > 0) {
      setVariantName(product.variants[0].name);
      setVariantValues(product.variants[0].values.join(', '));
    } else {
      setVariantName('');
      setVariantValues('');
    }
  };

  const handleDeleteProduct = (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      dispatch(deleteProduct(productId))
        .unwrap()
        .then(() => {
          setSuccessMsg('Product deleted.');
        })
        .catch((err) => {
          setErrorMsg(err);
        });
    }
  };

  const resetProductForm = () => {
    setProdName('');
    setProdCategory('');
    setProdPrice('');
    setProdInventory('');
    setProdDescription('');
    setProdImageBase64('');
    setProdImageUrl('');
    setVariantName('');
    setVariantValues('');
  };

  const handleSaveStoreSettings = async (e) => {
    e.preventDefault();
    setUpdating(true);
    setSuccessMsg('');
    setErrorMsg('');

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    try {
      const response = await fetch(`${API_URL}/api/store/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: storeName,
          description: storeDescription,
          theme: {
            primaryColor,
            secondaryColor,
            accentColor,
          },
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to update store settings');
      }

      setSuccessMsg('Store settings saved successfully!');
      dispatch(setTenantDirectly(data.store));
    } catch (error) {
      setErrorMsg(error.message);
    } finally {
      setUpdating(false);
    }
  };

  if (!user || !vendorStore) return null;

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Sidebar navigation */}
      <aside className="w-full md:w-64 bg-slate-900 border-r border-slate-800 shrink-0">
        <div className="p-6 border-b border-slate-800">
          <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <LayoutDashboard className="h-5 w-5 text-indigo-400" />
            Vendor Panel
          </h2>
          <p className="text-slate-500 text-xs mt-1 truncate">{vendorStore.name}</p>
        </div>

        <nav className="p-4 space-y-1">
          <button
            onClick={() => { setActiveTab('overview'); resetProductForm(); setEditingProductId(null); setIsAddOpen(false); }}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2.5 transition-all ${
              activeTab === 'overview'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <LayoutDashboard className="h-4.5 w-4.5" />
            Overview
          </button>

          <button
            onClick={() => { setActiveTab('inventory'); resetProductForm(); setEditingProductId(null); setIsAddOpen(false); }}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2.5 transition-all ${
              activeTab === 'inventory'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <Package className="h-4.5 w-4.5" />
            Manage Catalog
          </button>
          
          <button
            onClick={() => { setActiveTab('settings'); resetProductForm(); setEditingProductId(null); setIsAddOpen(false); }}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2.5 transition-all ${
              activeTab === 'settings'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <Palette className="h-4.5 w-4.5" />
            Customize Theme
          </button>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 bg-slate-950 p-6 md:p-10 relative overflow-hidden">
        {successMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs px-4 py-3 rounded-lg mb-6 flex items-center gap-2 max-w-3xl">
            <CheckCircle className="h-4.5 w-4.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-lg mb-6 max-w-3xl">
            {errorMsg}
          </div>
        )}

        {/* Tab 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div>
            <div className="mb-8">
              <h1 className="text-3xl font-extrabold text-white">Dashboard Overview</h1>
              <p className="text-slate-400 text-sm mt-1">Real-time metrics for {vendorStore.name}</p>
            </div>

            {loadingAnalytics ? (
              <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                <RefreshCw className="h-7 w-7 text-slate-700 animate-spin mb-3" />
                <span className="text-sm">Aggregating shop metrics...</span>
              </div>
            ) : (
              <>
                {/* Stat Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
                  <div className="glass p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">Total Sales</span>
                      <h3 className="text-2xl font-black text-white mt-1">
                        ${(analytics?.summary?.totalSales || 0).toFixed(2)}
                      </h3>
                      <p className="text-emerald-400 text-[10px] font-semibold mt-1">Gross paid revenue</p>
                    </div>
                    <div className="h-12 w-12 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl flex items-center justify-center">
                      <DollarSign className="h-6 w-6" />
                    </div>
                  </div>

                  <div className="glass p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">Orders</span>
                      <h3 className="text-2xl font-black text-white mt-1">
                        {analytics?.summary?.totalOrders || 0}
                      </h3>
                      <p className="text-indigo-400 text-[10px] font-semibold mt-1">Completed purchases</p>
                    </div>
                    <div className="h-12 w-12 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-xl flex items-center justify-center">
                      <ShoppingBag className="h-6 w-6" />
                    </div>
                  </div>

                  <div className="glass p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">Customers</span>
                      <h3 className="text-2xl font-black text-white mt-1">
                        {analytics?.summary?.totalCustomers || 0}
                      </h3>
                      <p className="text-pink-400 text-[10px] font-semibold mt-1">Registered tenant profiles</p>
                    </div>
                    <div className="h-12 w-12 bg-pink-500/10 text-pink-400 border border-pink-500/20 rounded-xl flex items-center justify-center">
                      <Users className="h-6 w-6" />
                    </div>
                  </div>
                </div>

                {/* Recharts Graphs Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
                  {/* Daily Revenue Area Chart */}
                  <div className="glass p-6 rounded-2xl border border-slate-800">
                    <h3 className="text-sm font-bold text-white mb-4">Daily Sales Revenue (Last 7 Days)</h3>
                    <div className="h-72 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={analytics?.dailyTrend || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <defs>
                            <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor={primaryColor} stopOpacity={0.4}/>
                              <stop offset="95%" stopColor={primaryColor} stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                          <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} />
                          <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }} 
                            labelStyle={{ color: '#fff', fontSize: '11px', fontWeight: 'bold' }}
                            itemStyle={{ color: '#818cf8', fontSize: '11px' }}
                          />
                          <Area type="monotone" dataKey="revenue" name="Sales ($)" stroke={primaryColor} strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Daily Volume Bar Chart */}
                  <div className="glass p-6 rounded-2xl border border-slate-800">
                    <h3 className="text-sm font-bold text-white mb-4">Daily Order Volume</h3>
                    <div className="h-72 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={analytics?.dailyTrend || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                          <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} />
                          <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                            labelStyle={{ color: '#fff', fontSize: '11px', fontWeight: 'bold' }}
                            itemStyle={{ color: '#f59e0b', fontSize: '11px' }}
                          />
                          <Bar dataKey="orders" name="Orders" fill={accentColor} radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* Sub panels: Top Selling & Alerts */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Top Selling Products */}
                  <div className="glass p-6 rounded-2xl border border-slate-800 lg:col-span-2">
                    <h3 className="text-sm font-bold text-white mb-4">Top Performing Products</h3>
                    {analytics?.topProducts?.length === 0 ? (
                      <div className="text-xs text-slate-500 py-6 text-center">No sales logged yet</div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs text-slate-400">
                          <thead>
                            <tr className="border-b border-slate-900 pb-2 text-slate-500 uppercase tracking-wider text-[10px]">
                              <th className="pb-2">Product</th>
                              <th className="pb-2 text-center">Units Sold</th>
                              <th className="pb-2 text-right">Revenue</th>
                            </tr>
                          </thead>
                          <tbody>
                            {analytics?.topProducts?.map((p, idx) => (
                              <tr key={idx} className="border-b border-slate-900/60 last:border-0">
                                <td className="py-3 font-semibold text-slate-200">{p.name || 'Unknown Item'}</td>
                                <td className="py-3 text-center text-slate-300 font-semibold">{p.sold}</td>
                                <td className="py-3 text-right text-emerald-450 font-bold">${p.revenue.toFixed(2)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Stock Warnings */}
                  <div className="glass p-6 rounded-2xl border border-slate-800">
                    <h3 className="text-sm font-bold text-white mb-4">Stock Alerts</h3>
                    {analytics?.lowStockAlerts?.length === 0 ? (
                      <div className="text-xs text-emerald-400/80 py-6 text-center font-medium bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
                        All items fully stocked!
                      </div>
                    ) : (
                      <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                        {analytics?.lowStockAlerts?.map((p, idx) => (
                          <div key={idx} className="flex justify-between items-center bg-slate-950/65 border border-slate-900 p-3 rounded-xl">
                            <div>
                              <div className="text-xs font-bold text-white truncate max-w-[140px]">{p.name}</div>
                              <div className="text-[10px] text-slate-500 mt-0.5">${p.price.toFixed(2)}</div>
                            </div>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                              p.inventory === 0 
                                ? 'text-red-500 bg-red-500/10 border-red-500/10' 
                                : 'text-amber-500 bg-amber-500/10 border-amber-500/10'
                            }`}>
                              {p.inventory === 0 ? 'Out of Stock' : `Low (${p.inventory})`}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Tab 2: INVENTORY CATALOG */}
        {activeTab === 'inventory' && (
          <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
              <div>
                <h1 className="text-3xl font-extrabold text-white">Product Catalog</h1>
                <p className="text-slate-400 text-sm mt-1">Manage pricing, variants, and stock levels</p>
              </div>
              
              {!isAddOpen && !editingProductId && (
                <button
                  onClick={() => { resetProductForm(); setIsAddOpen(true); }}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-lg shadow-indigo-600/15"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Product</span>
                </button>
              )}
            </div>

            {/* CREATE OR EDIT PRODUCT FORM */}
            {(isAddOpen || editingProductId) && (
              <div className="glass p-8 rounded-2xl border border-slate-800 mb-10 max-w-3xl">
                <div className="flex justify-between items-center pb-4 border-b border-slate-900/60 mb-6">
                  <h3 className="text-lg font-bold text-white">
                    {editingProductId ? 'Edit Store Product' : 'Add New Store Product'}
                  </h3>
                  <button 
                    onClick={() => { setIsAddOpen(false); setEditingProductId(null); resetProductForm(); }}
                    className="p-1.5 text-slate-500 hover:text-slate-300 rounded-lg hover:bg-slate-900/50"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <form onSubmit={editingProductId ? (e) => handleUpdateProductSubmit(e, editingProductId) : handleCreateProduct} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                        Product Name
                      </label>
                      <input
                        type="text"
                        required
                        value={prodName}
                        onChange={(e) => setProdName(e.target.value)}
                        placeholder="e.g. Pro Leather Runner"
                        className="bg-slate-950 border border-slate-800 focus:border-indigo-500/50 rounded-xl block w-full px-4 py-3 text-slate-100 placeholder-slate-600 focus:outline-none text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                        Category
                      </label>
                      <input
                        type="text"
                        required
                        value={prodCategory}
                        onChange={(e) => setProdCategory(e.target.value)}
                        placeholder="e.g. Shoes, Apparel"
                        className="bg-slate-950 border border-slate-800 focus:border-indigo-500/50 rounded-xl block w-full px-4 py-3 text-slate-100 placeholder-slate-600 focus:outline-none text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                        Price (USD)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={prodPrice}
                        onChange={(e) => setProdPrice(e.target.value)}
                        placeholder="99.99"
                        className="bg-slate-950 border border-slate-800 focus:border-indigo-500/50 rounded-xl block w-full px-4 py-3 text-slate-100 placeholder-slate-600 focus:outline-none text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                        Inventory Count
                      </label>
                      <input
                        type="number"
                        required
                        value={prodInventory}
                        onChange={(e) => setProdInventory(e.target.value)}
                        placeholder="25"
                        className="bg-slate-950 border border-slate-800 focus:border-indigo-500/50 rounded-xl block w-full px-4 py-3 text-slate-100 placeholder-slate-600 focus:outline-none text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Description
                    </label>
                    <textarea
                      value={prodDescription}
                      onChange={(e) => setProdDescription(e.target.value)}
                      rows="3"
                      placeholder="Add product specifications, materials..."
                      className="bg-slate-950 border border-slate-800 focus:border-indigo-500/50 rounded-xl block w-full px-4 py-3 text-slate-100 placeholder-slate-600 focus:outline-none text-sm"
                    />
                  </div>

                  {/* Image Upload Block */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                        Product Photo
                      </label>
                      <div className="flex items-center justify-center bg-slate-950 border-2 border-dashed border-slate-800 hover:border-indigo-500/30 rounded-xl p-4 transition-all">
                        <label className="flex flex-col items-center justify-center cursor-pointer text-center w-full">
                          <Upload className="h-6 w-6 text-slate-500 mb-2" />
                          <span className="text-xs text-slate-400 font-semibold">Select local photo</span>
                          <span className="text-[10px] text-slate-600 mt-1">PNG, JPG, JPEG</span>
                          <input 
                            type="file" 
                            accept="image/*"
                            onChange={handleImageFileChange}
                            className="hidden" 
                          />
                        </label>
                      </div>
                    </div>

                    <div className="flex flex-col items-center justify-center p-4 bg-slate-950/40 border border-slate-900 rounded-xl h-36">
                      {uploadingImage ? (
                        <div className="flex flex-col items-center justify-center">
                          <RefreshCw className="h-5 w-5 text-indigo-400 animate-spin mb-1.5" />
                          <span className="text-[10px] text-slate-500 font-semibold">Uploading base64 to server...</span>
                        </div>
                      ) : prodImageUrl ? (
                        <div className="relative group">
                          <img 
                            src={prodImageUrl} 
                            alt="Uploaded preview" 
                            className="h-28 w-28 object-cover rounded-lg border border-slate-800" 
                          />
                          <div className="absolute inset-0 bg-black/60 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="text-[9px] text-white font-bold uppercase tracking-wider">Uploaded</span>
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-600 italic">No image uploaded</span>
                      )}
                    </div>
                  </div>

                  {/* Variants Config */}
                  <div className="pt-4 border-t border-slate-900/60">
                    <h4 className="text-xs font-bold text-white mb-3">Add Custom Variant Option (Optional)</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Variant Name</label>
                        <input
                          type="text"
                          value={variantName}
                          onChange={(e) => setVariantName(e.target.value)}
                          placeholder="e.g. Size, Color"
                          className="bg-slate-950 border border-slate-850 rounded-xl block w-full px-3 py-2 text-slate-100 text-xs focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Options (comma separated)</label>
                        <input
                          type="text"
                          value={variantValues}
                          onChange={(e) => setVariantValues(e.target.value)}
                          placeholder="S, M, L or Black, Blue, Red"
                          className="bg-slate-950 border border-slate-850 rounded-xl block w-full px-3 py-2 text-slate-100 text-xs focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t border-slate-900/60">
                    <button
                      type="button"
                      onClick={() => { setIsAddOpen(false); setEditingProductId(null); resetProductForm(); }}
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-850 text-slate-300 rounded-xl text-xs font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={updating || uploadingImage}
                      className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
                    >
                      {updating ? (
                        <>
                          <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                          <span>Saving...</span>
                        </>
                      ) : (
                        <span>{editingProductId ? 'Update Product' : 'Create Product'}</span>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* PRODUCTS LIST TABLE */}
            {productsLoading ? (
              <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                <RefreshCw className="h-7 w-7 text-slate-700 animate-spin mb-3" />
                <span className="text-sm">Loading product catalog...</span>
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20 glass border border-slate-800 rounded-3xl p-10 max-w-lg mx-auto">
                <Package className="h-12 w-12 text-slate-600 mx-auto mb-4" />
                <h3 className="text-base font-bold text-white mb-1">Inventory Empty</h3>
                <p className="text-slate-400 text-xs mb-6">
                  You haven't listed any items in your store yet. Click the "Add Product" button above to get started.
                </p>
              </div>
            ) : (
              <div className="glass rounded-2xl border border-slate-800 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-300">
                    <thead className="bg-slate-900/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-850">
                      <tr>
                        <th className="py-4 px-6">Product</th>
                        <th className="py-4 px-6">Category</th>
                        <th className="py-4 px-6">Price</th>
                        <th className="py-4 px-6">Stock</th>
                        <th className="py-4 px-6">Variants</th>
                        <th className="py-4 px-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-850">
                      {products.map((product) => (
                        <tr key={product._id} className="hover:bg-slate-900/30 transition-colors">
                          <td className="py-4 px-6 flex items-center gap-3">
                            <img
                              src={product.images?.[0] || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=100'}
                              alt={product.name}
                              className="h-10 w-10 object-cover rounded-lg border border-slate-800"
                            />
                            <div className="font-semibold text-white text-sm">{product.name}</div>
                          </td>
                          <td className="py-4 px-6 text-xs">{product.category || 'General'}</td>
                          <td className="py-4 px-6 text-xs font-medium text-slate-200">${product.price.toFixed(2)}</td>
                          <td className="py-4 px-6">
                            {product.inventory === 0 ? (
                              <span className="text-[10px] text-red-500 font-bold bg-red-500/10 px-2 py-0.5 rounded border border-red-500/10">Out of Stock</span>
                            ) : product.inventory <= 3 ? (
                              <span className="text-[10px] text-amber-500 font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/10">Low ({product.inventory})</span>
                            ) : (
                              <span className="text-xs">{product.inventory} units</span>
                            )}
                          </td>
                          <td className="py-4 px-6 text-xs">
                            {product.variants?.map((v, i) => (
                              <div key={i} className="text-slate-400">
                                <span className="font-semibold">{v.name}:</span> {v.values.join(', ')}
                              </div>
                            )) || <span className="text-slate-600">-</span>}
                          </td>
                          <td className="py-4 px-6 text-right space-x-1.5">
                            <button
                              onClick={() => startEditProduct(product)}
                              className="p-1.5 hover:bg-slate-800 hover:text-white rounded-lg text-slate-400 transition-colors"
                              title="Edit item"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(product._id)}
                              className="p-1.5 hover:bg-red-500/15 hover:text-red-500 rounded-lg text-slate-400 transition-colors"
                              title="Delete item"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: BRANDING SETTINGS */}
        {activeTab === 'settings' && (
          <div>
            <div className="mb-8">
              <h1 className="text-3xl font-extrabold text-white">Store Customize & Settings</h1>
              <p className="text-slate-400 text-sm mt-1">Modify branding parameters for your storefront</p>
            </div>

            <form onSubmit={handleSaveStoreSettings} className="glass p-8 rounded-2xl border border-slate-800 space-y-6 max-w-3xl">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Store Name
                  </label>
                  <input
                    type="text"
                    required
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    className="bg-slate-950 border border-slate-800 focus:border-indigo-500/50 rounded-xl block w-full px-4 py-3 text-slate-100 placeholder-slate-600 focus:outline-none transition-all text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 font-mono text-slate-500">
                    Subdomain (Locked)
                  </label>
                  <input
                    type="text"
                    disabled
                    value={`${vendorStore.subdomain}.localhost`}
                    className="bg-slate-900 border border-slate-850 rounded-xl block w-full px-4 py-3 text-slate-500 font-mono text-sm cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Store Description
                </label>
                <textarea
                  value={storeDescription}
                  onChange={(e) => setStoreDescription(e.target.value)}
                  rows="3"
                  className="bg-slate-950 border border-slate-800 focus:border-indigo-500/50 rounded-xl block w-full px-4 py-3 text-slate-100 placeholder-slate-600 focus:outline-none transition-all text-sm"
                  placeholder="Tell customers about your storefront boutique..."
                />
              </div>

              {/* Theme Customizer */}
              <div className="pt-6 border-t border-slate-900/60">
                <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-1.5">
                  <Palette className="h-4.5 w-4.5 text-indigo-400" />
                  Visual Branding Colors
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Primary Theme Color
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="h-10 w-10 border-0 bg-transparent rounded cursor-pointer"
                      />
                      <input
                        type="text"
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono w-24 text-slate-300"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Secondary (Banner) Color
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={secondaryColor}
                        onChange={(e) => setSecondaryColor(e.target.value)}
                        className="h-10 w-10 border-0 bg-transparent rounded cursor-pointer"
                      />
                      <input
                        type="text"
                        value={secondaryColor}
                        onChange={(e) => setSecondaryColor(e.target.value)}
                        className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono w-24 text-slate-300"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Accent Color
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={accentColor}
                        onChange={(e) => setAccentColor(e.target.value)}
                        className="h-10 w-10 border-0 bg-transparent rounded cursor-pointer"
                      />
                      <input
                        type="text"
                        value={accentColor}
                        onChange={(e) => setAccentColor(e.target.value)}
                        className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono w-24 text-slate-300"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit */}
              <div className="flex justify-end pt-4">
                <button
                  type="submit"
                  disabled={updating}
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg hover:shadow-indigo-600/10"
                >
                  {updating ? (
                    <>
                      <RefreshCw className="h-4.5 w-4.5 animate-spin" />
                      <span>Saving Changes...</span>
                    </>
                  ) : (
                    <span>Save Brand Settings</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
