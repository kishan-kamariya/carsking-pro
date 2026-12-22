import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { formatINR } from '../utils/format';

export default function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    clearCart,
    showToast,
  } = useApp();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState('cart'); // cart | checkout | success
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);
  const [shipping, setShipping] = useState({
    shipping_name: '',
    shipping_phone: '',
    shipping_address: '',
    shipping_city: 'Ahmedabad',
    shipping_pincode: '380015',
    payment_method: 'upi',
  });

  if (!cartOpen) return null;

  const discount =
    appliedPromo === 'CARSKING10'
      ? Math.round(cartSubtotal * 0.1)
      : appliedPromo === 'VIP500' && cartSubtotal >= 2500
      ? 500
      : 0;
  const taxable = Math.max(0, cartSubtotal - discount);
  const tax = Math.round(taxable * 0.18);
  const shippingFee = taxable === 0 || taxable >= 2999 ? 0 : 149;
  const grandTotal = taxable + tax + shippingFee;

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (code === 'CARSKING10') {
      setAppliedPromo(code);
      showToast('CARSKING10 applied — 10% off!', 'success');
    } else if (code === 'VIP500' && cartSubtotal >= 2500) {
      setAppliedPromo(code);
      showToast('VIP500 applied — ₹500 off!', 'success');
    } else {
      showToast('Try CARSKING10 (10% off) or VIP500 (₹2,500+)', 'info');
    }
  };

  const goCheckout = () => {
    if (!isAuthenticated) {
      setCartOpen(false);
      showToast('Please sign in to place your order', 'info');
      navigate('/login');
      return;
    }
    setShipping((prev) => ({
      ...prev,
      shipping_name: prev.shipping_name || user?.full_name || user?.username || '',
      shipping_phone: prev.shipping_phone || user?.phone || '',
      shipping_address: prev.shipping_address || user?.address || '',
      shipping_city: prev.shipping_city || user?.city || 'Ahmedabad',
      shipping_pincode: prev.shipping_pincode || user?.pin_code || '380015',
    }));
    setStep('checkout');
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const order = await api.createOrder({
        items: cart.map((item) => ({ product_id: item.id, quantity: item.quantity })),
        promo_code: appliedPromo,
        ...shipping,
      });
      setCompletedOrder(order);
      clearCart();
      setAppliedPromo('');
      setPromoInput('');
      setStep('success');
      showToast(`Order ${order.invoice_number} confirmed!`, 'success');
    } catch (err) {
      showToast(err.message || 'Could not place order', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setCartOpen(false);
    if (step === 'success') setStep('cart');
  };

  return (
    <div className="drawer-overlay" onClick={handleClose}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            padding: '20px 22px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShoppingBag size={20} color="var(--accent)" />
            <h3 style={{ fontSize: 18 }}>
              {step === 'cart' ? 'Your Cart' : step === 'checkout' ? 'Checkout' : 'Order Confirmed'}
            </h3>
          </div>
          <button className="btn btn-secondary btn-icon" onClick={handleClose}>
            <X size={17} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
          {step === 'success' && completedOrder ? (
            <div style={{ textAlign: 'center', padding: '28px 8px' }}>
              <CheckCircle2 size={58} color="var(--emerald)" style={{ margin: '0 auto 14px' }} />
              <h3 style={{ fontSize: 22, marginBottom: 8 }}>Order Confirmed!</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 18 }}>
                Invoice <strong>{completedOrder.invoice_number}</strong> has been generated for{' '}
                <strong>{formatINR(completedOrder.total_amount)}</strong>.
              </p>
              <div className="card" style={{ padding: 16, textAlign: 'left', marginBottom: 20, fontSize: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ color: 'var(--text-muted)' }}>Payment</span>
                  <strong>{completedOrder.payment_method.toUpperCase()}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ color: 'var(--text-muted)' }}>Shipping To</span>
                  <strong>{completedOrder.shipping_city}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Status</span>
                  <span className="badge badge-emerald">{completedOrder.status}</span>
                </div>
              </div>
              <button
                className="btn btn-primary"
                style={{ width: '100%' }}
                onClick={() => {
                  handleClose();
                  navigate('/dashboard?tab=orders');
                }}
              >
                View Order in Dashboard
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '64px 16px' }}>
              <ShoppingBag size={46} color="var(--text-muted)" style={{ margin: '0 auto 12px', opacity: 0.5 }} />
              <h4 style={{ marginBottom: 6 }}>Your cart is empty</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: 13.5, marginBottom: 20 }}>
                Explore premium dashcams, floor mats, EV chargers & detailing kits.
              </p>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  handleClose();
                  navigate('/store');
                }}
              >
                Browse Accessories
              </button>
            </div>
          ) : step === 'cart' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {cart.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    gap: 12,
                    padding: 12,
                    background: 'var(--surface-2)',
                    borderRadius: 14,
                    border: '1px solid var(--border)',
                  }}
                >
                  <img
                    src={item.image_url}
                    alt={item.name}
                    style={{ width: 72, height: 72, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 700 }}>{item.brand}</div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 6 }}>{item.name}</div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <strong>{formatINR(Number(item.price) * item.quantity)}</strong>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <button className="btn btn-secondary btn-icon" style={{ width: 28, height: 28 }} onClick={() => updateCartQty(item.id, -1)}>
                          <Minus size={13} />
                        </button>
                        <span style={{ fontSize: 13, fontWeight: 600, minWidth: 18, textAlign: 'center' }}>{item.quantity}</span>
                        <button className="btn btn-secondary btn-icon" style={{ width: 28, height: 28 }} onClick={() => updateCartQty(item.id, 1)}>
                          <Plus size={13} />
                        </button>
                        <button className="btn btn-ghost btn-icon" style={{ width: 28, height: 28, color: 'var(--accent)' }} onClick={() => removeFromCart(item.id)}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <input
                    className="input"
                    placeholder="Promo code (CARSKING10)"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    style={{ paddingLeft: 34 }}
                  />
                  <Tag size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                </div>
                <button className="btn btn-secondary btn-sm" onClick={applyPromo}>Apply</button>
              </div>
            </div>
          ) : (
            <form id="checkout-form" onSubmit={placeOrder} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="field">
                <label>Recipient Full Name</label>
                <input
                  className="input"
                  required
                  value={shipping.shipping_name}
                  onChange={(e) => setShipping({ ...shipping, shipping_name: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Phone Number</label>
                <input
                  className="input"
                  required
                  value={shipping.shipping_phone}
                  onChange={(e) => setShipping({ ...shipping, shipping_phone: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Delivery Address</label>
                <textarea
                  className="textarea"
                  required
                  rows={2}
                  style={{ minHeight: 70 }}
                  value={shipping.shipping_address}
                  onChange={(e) => setShipping({ ...shipping, shipping_address: e.target.value })}
                />
              </div>
              <div className="grid-2" style={{ gap: 10 }}>
                <div className="field">
                  <label>City</label>
                  <input
                    className="input"
                    required
                    value={shipping.shipping_city}
                    onChange={(e) => setShipping({ ...shipping, shipping_city: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>PIN Code</label>
                  <input
                    className="input"
                    required
                    value={shipping.shipping_pincode}
                    onChange={(e) => setShipping({ ...shipping, shipping_pincode: e.target.value })}
                  />
                </div>
              </div>
              <div className="field">
                <label>Payment Method</label>
                <select
                  className="select"
                  value={shipping.payment_method}
                  onChange={(e) => setShipping({ ...shipping, payment_method: e.target.value })}
                >
                  <option value="upi">UPI / QR Instant Pay</option>
                  <option value="card">Credit / Debit Card</option>
                  <option value="netbanking">Net Banking</option>
                  <option value="cod">Cash on Delivery</option>
                </select>
              </div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStep('cart')}>
                ← Back to Cart
              </button>
            </form>
          )}
        </div>

        {cart.length > 0 && step !== 'success' && (
          <div style={{ padding: 20, borderTop: '1px solid var(--border)', background: 'var(--bg-elevated)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Subtotal</span>
                <span>{formatINR(cartSubtotal)}</span>
              </div>
              {discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--emerald)' }}>
                  <span>Promo ({appliedPromo})</span>
                  <span>-{formatINR(discount)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>GST (18%)</span>
                <span>{formatINR(tax)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Shipping</span>
                <span>{shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 17,
                  fontWeight: 700,
                  paddingTop: 8,
                  borderTop: '1px solid var(--border)',
                }}
              >
                <span>Total</span>
                <span style={{ color: 'var(--accent)' }}>{formatINR(grandTotal)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button className="btn btn-primary" style={{ width: '100%' }} onClick={goCheckout}>
                <CreditCard size={16} /> Proceed to Checkout
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                className="btn btn-primary"
                style={{ width: '100%' }}
                disabled={submitting}
              >
                {submitting ? 'Placing Order...' : `Pay ${formatINR(grandTotal)} & Order`}
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
