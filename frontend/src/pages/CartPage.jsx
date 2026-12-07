import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { FashionImage } from '../components/FashionImage';
import { EmptyState } from '../components/EmptyState';

export function CartPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const {
    items,
    subtotal,
    deliveryCharge,
    discount,
    total,
    promoCode,
    setPromoCode,
    applyPromoCode,
    updateQuantity,
    removeFromCart,
    remainingForFreeShipping,
  } = useCart();

  const [couponInput, setCouponInput] = useState(promoCode || '');
  const [couponError, setCouponError] = useState('');

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (!couponInput.trim()) {
      setPromoCode('');
      setCouponError('');
      return;
    }
    const res = applyPromoCode(couponInput);
    if (res.ok) {
      setCouponError('');
      showToast(`Promo code ${res.code} applied.`);
    } else {
      setCouponError(res.message);
    }
  };

  return (
    <div className="container">
      <div style={{ paddingTop: '2.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--color-border)' }}>
        <span className="eyebrow">Your Selection</span>
        <h1 className="section-heading" style={{ marginTop: '0.35rem' }}>
          Shopping Bag
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="section-pad">
          <EmptyState
            icon={ShoppingBag}
            title="Your shopping bag is currently empty"
            description="Discover contemporary outerwear, silk dresses, and tailored essentials from our latest collections."
            ctaLabel="Continue Shopping"
            ctaTo="/shop"
          />
        </div>
      ) : (
        <div className="cart-layout">
          <div>
            {remainingForFreeShipping > 0 ? (
              <div style={{ padding: '0.9rem 1.15rem', backgroundColor: 'var(--color-bg-soft)', border: '1px solid var(--color-border)', marginBottom: '1rem', fontSize: '0.88rem' }}>
                Add <strong>${remainingForFreeShipping}</strong> more to receive complimentary express delivery.
              </div>
            ) : (
              <div style={{ padding: '0.9rem 1.15rem', backgroundColor: '#eaf4ee', color: 'var(--color-success)', marginBottom: '1rem', fontSize: '0.88rem' }}>
                Your order qualifies for complimentary express delivery.
              </div>
            )}

            {items.map((item) => (
              <div key={item.itemKey} className="cart-item-row">
                <Link to={`/product/${item.slug}`}>
                  <FashionImage src={item.image} alt={item.name} className="cart-item-img" />
                </Link>

                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <span className="eyebrow">{item.category}</span>
                    <Link to={`/product/${item.slug}`} style={{ display: 'block', fontWeight: 500, fontSize: '1.02rem', marginTop: '0.2rem' }}>
                      {item.name}
                    </Link>
                    <p style={{ fontSize: '0.84rem', color: 'var(--color-ink-muted)', marginTop: '0.25rem' }}>
                      Size: <strong>{item.size}</strong> · Color: <strong>{item.color}</strong>
                    </p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginTop: '1rem' }}>
                    <div className="pdp-qty-row">
                      <button
                        type="button"
                        className="pdp-qty-btn"
                        style={{ width: '34px', height: '34px' }}
                        onClick={() => updateQuantity(item.itemKey, item.quantity - 1)}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={13} />
                      </button>
                      <span className="pdp-qty-val" style={{ fontSize: '0.88rem' }}>
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        className="pdp-qty-btn"
                        style={{ width: '34px', height: '34px' }}
                        onClick={() => updateQuantity(item.itemKey, item.quantity + 1)}
                        aria-label="Increase quantity"
                      >
                        <Plus size={13} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        removeFromCart(item.itemKey);
                        showToast(`Removed ${item.name} from bag.`);
                      }}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: 'var(--color-ink-muted)' }}
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontWeight: 600, fontSize: '1.02rem' }}>
                    ${item.price * item.quantity}
                  </p>
                  <p style={{ fontSize: '0.78rem', color: 'var(--color-ink-muted)' }}>
                    ${item.price} each
                  </p>
                </div>
              </div>
            ))}
          </div>

          <aside className="summary-card">
            <h2 className="font-serif" style={{ fontSize: '1.6rem', fontWeight: 500, marginBottom: '1.25rem' }}>
              Order Summary
            </h2>

            <form onSubmit={handleApplyCoupon} style={{ marginBottom: '1.35rem' }}>
              <label htmlFor="coupon-input" className="form-label" style={{ display: 'block', marginBottom: '0.45rem' }}>
                Promo Code (Try LUXE10)
              </label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  id="coupon-input"
                  type="text"
                  className="form-input"
                  placeholder="Enter code"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                />
                <button type="submit" className="btn btn-secondary btn-sm">
                  Apply
                </button>
              </div>
              {couponError && <p className="form-error" style={{ marginTop: '0.4rem' }}>{couponError}</p>}
            </form>

            <div className="summary-row">
              <span>Subtotal</span>
              <span>${subtotal}</span>
            </div>
            {discount > 0 && (
              <div className="summary-row" style={{ color: 'var(--color-success)' }}>
                <span>Promo ({promoCode})</span>
                <span>-${discount}</span>
              </div>
            )}
            <div className="summary-row">
              <span>Delivery Charges</span>
              <span>{deliveryCharge === 0 ? 'Complimentary' : `$${deliveryCharge}`}</span>
            </div>

            <div className="summary-row summary-total">
              <span>Total Amount</span>
              <span>${total}</span>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-full"
              style={{ marginTop: '1.25rem' }}
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout
            </button>
            <Link
              to="/shop"
              className="btn btn-ghost btn-full"
              style={{ marginTop: '0.5rem' }}
            >
              Continue Shopping
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
