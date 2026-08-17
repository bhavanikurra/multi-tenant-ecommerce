import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, ShoppingBag, Mail, ArrowRight, ClipboardCheck } from 'lucide-react';

export default function Success() {
  const { store } = useSelector((state) => state.tenant);
  const { token } = useSelector((state) => state.auth);
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('order_id') || searchParams.get('session_id')?.substring(0, 15);
  
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (orderId && token && store) {
      setLoading(true);
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      
      // Fetch our order history to find this specific order detail
      fetch(`${API_URL}/api/orders/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'x-tenant-id': store._id,
        },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            const foundOrder = data.orders.find((o) => o._id === orderId || o.paymentIntentId?.includes(orderId));
            if (foundOrder) {
              setOrder(foundOrder);
            }
          }
        })
        .catch((err) => console.error('Error fetching order receipt detail:', err))
        .finally(() => setLoading(false));
    }
  }, [orderId, token, store]);

  const primaryColor = store?.theme?.primaryColor || '#4f46e5';

  return (
    <div className="flex items-center justify-center min-height-screen py-16 px-4">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="glass max-w-xl w-full p-8 rounded-3xl border border-slate-800 shadow-2xl text-center relative z-10">
        <div className="h-16 w-16 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 animate-bounce">
          <CheckCircle2 className="h-9 w-9" />
        </div>

        <h1 className="text-3xl font-black text-white mb-2">Order Confirmed!</h1>
        <p className="text-slate-400 text-sm max-w-sm mx-auto mb-8">
          Your payment was processed successfully. Thank you for shopping with {store?.name || 'us'}.
        </p>

        {/* Order Details box */}
        <div className="bg-slate-950 border border-slate-900 rounded-2xl p-6 mb-8 text-left space-y-4">
          <div className="flex items-center justify-between border-b border-slate-900 pb-3 text-xs">
            <span className="text-slate-500 font-bold uppercase tracking-wider">Transaction Info</span>
            <span className="font-mono text-slate-300 font-semibold truncate max-w-[200px]" title={orderId}>
              ID: {orderId || 'N/A'}
            </span>
          </div>

          {loading ? (
            <div className="text-center py-4 text-slate-500 text-xs">
              Fetching receipt summary...
            </div>
          ) : order ? (
            <>
              {/* Order Items Summary */}
              <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-xs">
                    <span className="text-slate-350 font-medium">
                      {item.name} <span className="text-slate-505 font-bold">x{item.quantity}</span>
                    </span>
                    <span className="font-semibold text-slate-200">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              {/* Total & Shipping details */}
              <div className="border-t border-slate-900 pt-3 flex justify-between items-center text-sm font-bold text-white">
                <span>Total Amount Paid</span>
                <span>${order.totalAmount.toFixed(2)}</span>
              </div>

              <div className="border-t border-slate-900 pt-3 text-xs space-y-1">
                <span className="text-slate-500 font-bold uppercase tracking-wider block mb-1">Delivering To</span>
                <p className="text-slate-400 leading-normal">
                  {order.shippingAddress.addressLine1}, {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
                </p>
              </div>
            </>
          ) : (
            <div className="flex items-start gap-3 text-xs text-slate-400 leading-relaxed bg-slate-900/40 p-3 rounded-lg border border-slate-800/80">
              <ClipboardCheck className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
              <span>We've generated order details. An email confirmation has been logged to the outbox for your customer profile.</span>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/"
            className="px-6 py-3 bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-200 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all"
          >
            <ShoppingBag className="h-4.5 w-4.5" />
            <span>Continue Shopping</span>
          </Link>

          <Link
            to="/"
            className="px-6 py-3 text-white rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all hover:scale-105 hover:shadow-lg"
            style={{ 
              backgroundColor: primaryColor,
              boxShadow: `0 4px 12px ${primaryColor}20` 
            }}
          >
            <span>Track Orders</span>
            <ArrowRight className="h-4.5 w-4.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
