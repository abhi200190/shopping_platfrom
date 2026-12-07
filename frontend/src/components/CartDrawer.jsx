import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { FashionImage } from './FashionImage';

export function CartDrawer() {
  const navigate = useNavigate();
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeFromCart,
    subtotal,
    deliveryCharge,
    remainingForFreeShipping,
    freeShippingThreshold,
  } = useCart();

  if (!isDrawerOpen) return null;

  const progressPct = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  return (
    <div
      className="drawer-backdrop"
      onClick={closeDrawer}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div
        className="drawer-panel drawer-panel-right"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <ShoppingBag size={18} />
            <span style={{ fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', fontSize: '0.82rem' }}>
              Shopping Bag ({items.reduce((s, i) => s + i.quantity, 0)})
            </span>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={closeDrawer}
            aria-label="Close shopping bag"
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ padding: '0.85rem 1.5rem', backgroundColor: 'var(--color-bg-soft)', borderBottom: '1px solid var(--color-border)' }}>
          <p style={{ fontSize: '0.78rem', marginBottom: '0.45rem', color: 'var(--color-ink-secondary)' }}>
            {remainingForFreeShipping === 0 && subtotal > 0
              ? 'You have unlocked complimentary express delivery.'
              : `Add $${remainingForFreeShipping} more for complimentary express delivery.`}
          </p>
          <div style={{ height: '3px', backgroundColor: 'var(--color-border)', width: '100%' }}>
            <div style={{ height: '100%', width: `${progressPct}%`, backgroundColor: 'var(--color-ink)', transition: 'width 300ms ease' }} />
          </div>
        </div>

        <div className="drawer-body">
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', paddingBlock: '3.5rem' }}>
              <ShoppingBag size={36} strokeWidth={1.25} style={{ margin: '0 auto 1rem', color: 'var(--color-ink-muted)' }} />
              <p className="font-serif" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>
                Your bag is empty
              </p>
              <p style={{ fontSize: '0.86rem', color: 'var(--color-ink-muted)', marginBottom: '1.5rem' }}>
                Explore our curated new arrivals and timeless wardrobe essentials.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  closeDrawer();
                  navigate('/shop');
                }}
              >
                Explore Collection
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {items.map((item) => (
                <div
                  key={item.itemKey}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '76px 1fr',
                    gap: '1rem',
                    paddingBottom: '1.15rem',
                    borderBottom: '1px solid var(--color-border)',
                  }}
                >
                  <Link to={`/product/${item.slug}`} onClick={closeDrawer}>
                    <FashionImage
                      src={item.image}
                      alt={item.name}
                      style={{ width: '76px', aspectRatio: '3/4', objectFit: 'cover' }}
                    />
                  </Link>
                  <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <Link
                          to={`/product/${item.slug}`}
                          onClick={closeDrawer}
                          style={{ fontWeight: 500, fontSize: '0.9rem' }}
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.itemKey)}
                          aria-label={`Remove ${item.name}`}
                          style={{ color: 'var(--color-ink-muted)' }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <p style={{ fontSize: '0.78rem', color: 'var(--color-ink-muted)', marginTop: '0.2rem' }}>
                        Size: {item.size} · {item.color}
                      </p>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.65rem' }}>
                      <div className="pdp-qty-row" style={{ height: '30px' }}>
                        <button
                          type="button"
                          className="pdp-qty-btn"
                          style={{ width: '28px', height: '28px' }}
                          onClick={() => updateQuantity(item.itemKey, item.quantity - 1)}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={12} />
                        </button>
                        <span style={{ minWidth: '28px', textAlign: 'center', fontSize: '0.82rem' }}>
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          className="pdp-qty-btn"
                          style={{ width: '28px', height: '28px' }}
                          onClick={() => updateQuantity(item.itemKey, item.quantity + 1)}
                          aria-label="Increase quantity"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                        ${item.price * item.quantity}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-footer">
            <div className="summary-row" style={{ marginBottom: '0.4rem' }}>
              <span>Subtotal</span>
              <span style={{ fontWeight: 600 }}>${subtotal}</span>
            </div>
            <div className="summary-row" style={{ marginBottom: '1rem', fontSize: '0.82rem', color: 'var(--color-ink-muted)' }}>
              <span>Shipping</span>
              <span>{deliveryCharge === 0 ? 'Complimentary' : `$${deliveryCharge}`}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  closeDrawer();
                  navigate('/cart');
                }}
              >
                View Bag
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  closeDrawer();
                  navigate('/checkout');
                }}
              >
                Checkout
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
