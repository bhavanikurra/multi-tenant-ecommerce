import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../store/slices/productSlice';
import { addToCart } from '../store/slices/cartSlice';
import { ShoppingCart, Star, Filter, Heart, ArrowRight, Package } from 'lucide-react';

export default function Storefront() {
  const dispatch = useDispatch();
  const { store } = useSelector((state) => state.tenant);
  const { products, loading } = useSelector((state) => state.products);
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    if (store?._id) {
      dispatch(fetchProducts(store._id));
    }
  }, [dispatch, store]);

  const handleAddToCart = (product) => {
    const selectedVariants = {};
    if (product.variants && product.variants.length > 0) {
      product.variants.forEach(v => {
        if (v.values && v.values.length > 0) {
          selectedVariants[v.name] = v.values[0];
        }
      });
    }
    dispatch(addToCart({ product, quantity: 1, selectedVariants, storeId: store._id }));
  };

  if (!store) return null;

  const primaryColor = store.theme?.primaryColor || '#4f46e5';
  const secondaryColor = store.theme?.secondaryColor || '#0f172a';
  const accentColor = store.theme?.accentColor || '#f59e0b';

  const categories = ['All', ...new Set(products.map(p => p.category || 'General'))];
  
  const filteredProducts = selectedCategory === 'All' 
    ? products 
    : products.filter(p => p.category === selectedCategory);

  return (
    <div className="min-h-screen pb-20">
      {/* Hero Banner Section */}
      <section 
        className="relative overflow-hidden py-24 px-4 text-center border-b border-slate-900"
        style={{ backgroundColor: `${secondaryColor}dd` }}
      >
        <div className="absolute inset-0 bg-grid-white/[0.02] pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[250px] rounded-full blur-3xl opacity-30 pointer-events-none" style={{ backgroundColor: primaryColor }} />
        
        <div className="relative z-10 max-w-4xl mx-auto">
          <span 
            className="text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-slate-900/60 border border-slate-800/80"
            style={{ color: primaryColor }}
          >
            Welcome to Our Store
          </span>
          <h1 className="text-4xl sm:text-6xl font-black text-white mt-4 mb-6 leading-tight">
            {store.name}
          </h1>
          <p className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed mb-8">
            {store.description || 'Welcome to our shop! Browse our handpicked premium collections and enjoy isolated, secure checkout integrations.'}
          </p>
          <div className="flex justify-center">
            <a 
              href="#catalog"
              className="px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:scale-105 text-white transition-all shadow-lg"
              style={{ backgroundColor: primaryColor }}
            >
              <span>Explore Collection</span>
              <ArrowRight className="h-4.5 w-4.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Catalog Grid */}
      <main id="catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 mb-4" style={{ borderColor: primaryColor }}></div>
            <span>Fetching catalog items...</span>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-24 glass border border-slate-800 rounded-3xl p-10 max-w-lg mx-auto">
            <div className="h-16 w-16 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Package className="h-8 w-8 text-slate-500" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">No Products Yet</h3>
            <p className="text-slate-400 text-sm mb-6">
              This merchant hasn't published any items to their digital storefront yet. Check back soon!
            </p>
          </div>
        ) : (
          <>
            {/* Header / Category Filters */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-900 pb-6 mb-8 gap-4">
              <div>
                <h2 className="text-2xl font-bold text-white">Catalog</h2>
                <p className="text-slate-505 text-xs mt-1">Showing {filteredProducts.length} premium products</p>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                      selectedCategory === cat
                        ? 'text-white border-transparent'
                        : 'text-slate-400 bg-slate-950 border-slate-800 hover:text-white hover:border-slate-700'
                    }`}
                    style={{
                      backgroundColor: selectedCategory === cat ? primaryColor : undefined
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <div 
                  key={product._id} 
                  className="glass rounded-2xl overflow-hidden border border-slate-800 flex flex-col justify-between group transition-all duration-300 hover:-translate-y-1 hover:border-slate-700"
                >
                  <div className="relative overflow-hidden aspect-square bg-slate-950">
                    <img 
                      src={product.images?.[0] || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=600'} 
                      alt={product.name} 
                      className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                    />
                    <button className="absolute top-3 right-3 p-2 bg-slate-950/80 hover:bg-slate-905 text-slate-400 hover:text-rose-500 rounded-full backdrop-blur-sm transition-all border border-slate-800/50">
                      <Heart className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="p-5 flex-grow flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                        {product.category || 'General'}
                      </span>
                      <h3 className="font-bold text-white text-base mt-1 group-hover:text-slate-100 transition-colors">
                        {product.name}
                      </h3>
                      
                      {/* Inventory Count Alert */}
                      {product.inventory <= 3 && product.inventory > 0 && (
                        <span className="inline-block text-[10px] text-amber-500 font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/10 mt-1">
                          Only {product.inventory} left!
                        </span>
                      )}
                      {product.inventory === 0 && (
                        <span className="inline-block text-[10px] text-red-500 font-bold bg-red-500/10 px-2 py-0.5 rounded border border-red-500/10 mt-1">
                          Out of stock
                        </span>
                      )}

                      {/* Rating Mock */}
                      <div className="flex items-center gap-1 mt-2 mb-4">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        <span className="text-xs text-slate-200 font-semibold">4.8</span>
                        <span className="text-slate-500 text-[10px]">(Verified Customer Product)</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-900/60">
                      <span className="text-lg font-black text-white">
                        ${product.price.toFixed(2)}
                      </span>
                      <button 
                        disabled={product.inventory === 0}
                        onClick={() => handleAddToCart(product)}
                        className="p-2.5 rounded-xl hover:scale-105 text-white transition-all shadow-md flex items-center justify-center disabled:opacity-30 disabled:scale-100"
                        style={{ backgroundColor: primaryColor }}
                        title="Add to Cart"
                      >
                        <ShoppingCart className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
