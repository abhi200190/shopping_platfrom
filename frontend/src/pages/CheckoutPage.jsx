import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, CreditCard, Lock, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { FashionImage } from '../components/FashionImage';
import { EmptyState } from '../components/EmptyState';

export function CheckoutPage() {
  const navigate = useNavigate();
  const { items, subtotal, deliveryCharge, discount, total, clearCart } = useCart();
  const { user, addresses } = useAuth();
  const { placeOrder } = useStore();
  const { showToast } = useToast();

  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];

  const [form, setForm] = useState({
    fullName: user?.name || defaultAddr?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || defaultAddr?.phone || '',
    line1: defaultAddr?.line1 || '',
    city: defaultAddr?.city || '',
    state: defaultAddr?.state || '',
    postalCode: defaultAddr?.postalCode || '',
    country: defaultAddr?.country || 'United States',
    paymentMethod: 'online',
    cardNumber: '',
    cardExpiry: '',
    cardCvc: '',
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const handleSavedAddressSelect = (addr) => {
    setForm((prev) => ({
      ...prev,
      fullName: addr.fullName,
      phone: addr.phone,
      line1: addr.line1,
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      country: addr.country,
    }));
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Full name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      next.email = 'Valid email is required.';
    if (!form.phone.trim() || form.phone.trim().length < 7)
      next.phone = 'Valid phone number is required.';
    if (!form.line1.trim()) next.line1 = 'Street address is required.';
    if (!form.city.trim()) next.city = 'City is required.';
    if (!form.state.trim()) next.state = 'State is required.';
    if (!form.postalCode.trim()) next.postalCode = 'Postal code is required.';

    if (form.paymentMethod === 'online') {
      const digits = form.cardNumber.replace(/\s+/g, '');
      if (digits.length < 12) next.cardNumber = 'Enter a valid 16-digit card number (demo).';
      if (!/^\d{2}\/\d{2}$/.test(form.cardExpiry.trim()))
        next.cardExpiry = 'Use MM/YY format.';
      if (!/^\d{3,4}$/.test(form.cardCvc.trim())) next.cardCvc = 'Enter 3–4 digit CVC.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);

    try {
      const order = await placeOrder({
        customerName: form.fullName.trim(),
        customerEmail: form.email.trim(),
        paymentMethod:
          form.paymentMethod === 'cod'
            ? 'Cash on Delivery'
            : 'Online Payment (Card)',
        shippingAddress: {
          fullName: form.fullName.trim(),
          phone: form.phone.trim(),
          line1: form.line1.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          postalCode: form.postalCode.trim(),
          country: form.country.trim(),
        },
        items: items.map((i) => ({
          productId: i.productId,
          name: i.name,
          size: i.size,
          color: i.color,
          price: i.price,
          quantity: i.quantity,
          image: i.image,
        })),
        subtotal,
        deliveryCharge,
        discount,
        total,
      });

      clearCart();
      setConfirmedOrder(order);
      showToast(`Order ${order.id} placed successfully!`);
    } catch (err) {
      showToast(err.message || 'Unable to place order.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="container-narrow section-pad">
        <div
          style={{
            backgroundColor: 'var(--color-bg-soft)',
            border: '1px solid var(--color-border)',
            padding: 'clamp(2rem, 5vw, 3.5rem)',
            textAlign: 'center',
          }}
        >
          <CheckCircle2
            size={48}
            strokeWidth={1.3}
            style={{ margin: '0 auto 1rem', color: 'var(--color-success)' }}
          />
          <span className="eyebrow">Order Confirmed</span>
          <h1 className="section-heading" style={{ marginTop: '0.45rem' }}>
            Thank you, {confirmedOrder.customerName}
          </h1>
          <p style={{ color: 'var(--color-ink-secondary)', marginTop: '0.75rem', maxWidth: '520px', marginInline: 'auto' }}>
            Your order <strong>{confirmedOrder.id}</strong> has been received. Tracking reference{' '}
            <strong>{confirmedOrder.trackingNumber}</strong> is ready in your account.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0.85rem', marginTop: '2rem' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/account?tab=orders')}
            >
              Track My Order
            </button>
            <Link to="/shop" className="btn btn-secondary">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container section-pad">
        <EmptyState
          title="Your bag is empty"
          description="Add pieces to your shopping bag before proceeding to checkout."
          ctaLabel="Explore Collections"
          ctaTo="/shop"
        />
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ paddingTop: '2.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--color-border)' }}>
        <span className="eyebrow">Secure Checkout</span>
        <h1 className="section-heading" style={{ marginTop: '0.35rem' }}>
          Delivery &amp; Payment
        </h1>
      </div>

      <form className="cart-layout" onSubmit={handleSubmit} noValidate>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Saved Address Quick Picker */}
          {addresses.length > 0 && (
            <div>
              <p className="form-label" style={{ marginBottom: '0.75rem' }}>
                Saved Addresses
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
                {addresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => handleSavedAddressSelect(addr)}
                    style={{
                      textAlign: 'left',
                      padding: '1rem',
                      border: '1px solid var(--color-border)',
                      backgroundColor: 'var(--color-bg-soft)',
                    }}
                  >
                    <span className="eyebrow">{addr.label}</span>
                    <p style={{ fontWeight: 600, fontSize: '0.9rem', marginTop: '0.25rem' }}>
                      {addr.fullName}
                    </p>
                    <p style={{ fontSize: '0.82rem', color: 'var(--color-ink-secondary)' }}>
                      {addr.line1}, {addr.city}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Customer Information */}
          <div>
            <h2 className="font-serif" style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>
              1. Customer &amp; Shipping Information
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="co-name">Full Name</label>
                <input
                  id="co-name"
                  className={`form-input ${errors.fullName ? 'is-error' : ''}`}
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                />
                {errors.fullName && <span className="form-error">{errors.fullName}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="co-email">Email Address</label>
                <input
                  id="co-email"
                  type="email"
                  className={`form-input ${errors.email ? 'is-error' : ''}`}
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="co-phone">Phone Number</label>
                <input
                  id="co-phone"
                  className={`form-input ${errors.phone ? 'is-error' : ''}`}
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
                {errors.phone && <span className="form-error">{errors.phone}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="co-country">Country</label>
                <input
                  id="co-country"
                  className="form-input"
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label" htmlFor="co-line1">Street Address</label>
                <input
                  id="co-line1"
                  className={`form-input ${errors.line1 ? 'is-error' : ''}`}
                  value={form.line1}
                  onChange={(e) => setForm({ ...form, line1: e.target.value })}
                />
                {errors.line1 && <span className="form-error">{errors.line1}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="co-city">City</label>
                <input
                  id="co-city"
                  className={`form-input ${errors.city ? 'is-error' : ''}`}
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
                {errors.city && <span className="form-error">{errors.city}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="co-state">State &amp; Postal Code</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                  <input
                    id="co-state"
                    placeholder="State"
                    className={`form-input ${errors.state ? 'is-error' : ''}`}
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                  />
                  <input
                    aria-label="Postal Code"
                    placeholder="ZIP"
                    className={`form-input ${errors.postalCode ? 'is-error' : ''}`}
                    value={form.postalCode}
                    onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                  />
                </div>
                {(errors.state || errors.postalCode) && (
                  <span className="form-error">{errors.state || errors.postalCode}</span>
                )}
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <h2 className="font-serif" style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>
              2. Payment Selection
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem', marginBottom: '1rem' }}>
              <label
                style={{
                  border: `1px solid ${form.paymentMethod === 'online' ? 'var(--color-ink)' : 'var(--color-border)'}`,
                  padding: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                  cursor: 'pointer',
                  backgroundColor: form.paymentMethod === 'online' ? 'var(--color-bg-soft)' : '#fff',
                }}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={form.paymentMethod === 'online'}
                  onChange={() => setForm({ ...form, paymentMethod: 'online' })}
                />
                <CreditCard size={18} />
                <div>
                  <p style={{ fontWeight: 600, fontSize: '0.88rem' }}>Online Payment</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-ink-muted)' }}>
                    Card / UPI Gateway Placeholder
                  </p>
                </div>
              </label>

              <label
                style={{
                  border: `1px solid ${form.paymentMethod === 'cod' ? 'var(--color-ink)' : 'var(--color-border)'}`,
                  padding: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                  cursor: 'pointer',
                  backgroundColor: form.paymentMethod === 'cod' ? 'var(--color-bg-soft)' : '#fff',
                }}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={form.paymentMethod === 'cod'}
                  onChange={() => setForm({ ...form, paymentMethod: 'cod' })}
                />
                <Truck size={18} />
                <div>
                  <p style={{ fontWeight: 600, fontSize: '0.88rem' }}>Cash on Delivery</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-ink-muted)' }}>
                    Pay upon doorstep arrival
                  </p>
                </div>
              </label>
            </div>

            {form.paymentMethod === 'online' && (
              <div style={{ padding: '1.25rem', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-soft)' }}>
                <p style={{ fontSize: '0.8rem', color: 'var(--color-ink-secondary)', marginBottom: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Lock size={14} /> FastAPI Payment Gateway Integration Placeholder (Demo validation)
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="card-num">Card Number</label>
                    <input
                      id="card-num"
                      placeholder="4242 4242 4242 4242"
                      className={`form-input ${errors.cardNumber ? 'is-error' : ''}`}
                      value={form.cardNumber}
                      onChange={(e) => setForm({ ...form, cardNumber: e.target.value })}
                    />
                    {errors.cardNumber && <span className="form-error">{errors.cardNumber}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="card-exp">Expiry</label>
                    <input
                      id="card-exp"
                      placeholder="09/28"
                      className={`form-input ${errors.cardExpiry ? 'is-error' : ''}`}
                      value={form.cardExpiry}
                      onChange={(e) => setForm({ ...form, cardExpiry: e.target.value })}
                    />
                    {errors.cardExpiry && <span className="form-error">{errors.cardExpiry}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="card-cvc">CVC</label>
                    <input
                      id="card-cvc"
                      placeholder="842"
                      className={`form-input ${errors.cardCvc ? 'is-error' : ''}`}
                      value={form.cardCvc}
                      onChange={(e) => setForm({ ...form, cardCvc: e.target.value })}
                    />
                    {errors.cardCvc && <span className="form-error">{errors.cardCvc}</span>}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <aside className="summary-card">
          <h2 className="font-serif" style={{ fontSize: '1.6rem', fontWeight: 500, marginBottom: '1.25rem' }}>
            Order Summary
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', marginBottom: '1.5rem', maxHeight: '300px', overflowY: 'auto' }}>
            {items.map((item) => (
              <div key={item.itemKey} style={{ display: 'flex', gap: '0.85rem', alignItems: 'center' }}>
                <FashionImage
                  src={item.image}
                  alt={item.name}
                  style={{ width: '54px', aspectRatio: '3/4', objectFit: 'cover' }}
                />
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '0.88rem', fontWeight: 500 }}>{item.name}</p>
                  <p style={{ fontSize: '0.76rem', color: 'var(--color-ink-muted)' }}>
                    {item.size} · {item.color} · Qty {item.quantity}
                  </p>
                </div>
                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                  ${item.price * item.quantity}
                </span>
              </div>
            ))}
          </div>

          <div className="summary-row">
            <span>Subtotal</span>
            <span>${subtotal}</span>
          </div>
          {discount > 0 && (
            <div className="summary-row" style={{ color: 'var(--color-success)' }}>
              <span>Promo Discount</span>
              <span>-${discount}</span>
            </div>
          )}
          <div className="summary-row">
            <span>Shipping</span>
            <span>{deliveryCharge === 0 ? 'Complimentary' : `$${deliveryCharge}`}</span>
          </div>
          <div className="summary-row summary-total">
            <span>Total</span>
            <span>${total}</span>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            style={{ marginTop: '1.25rem' }}
            disabled={submitting}
          >
            {submitting ? 'Processing Order...' : `Place Order · $${total}`}
          </button>
        </aside>
      </form>
    </div>
  );
}
