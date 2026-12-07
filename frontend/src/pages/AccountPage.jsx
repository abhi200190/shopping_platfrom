import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Check,
  Heart,
  MapPin,
  Package,
  Plus,
  Trash2,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { ProductCard } from '../components/ProductCard';
import { EmptyState } from '../components/EmptyState';
import { FashionImage } from '../components/FashionImage';

const TRACKING_STEPS = ['Placed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];

function getStepIndex(status) {
  if (status === 'Processing') return 1;
  if (status === 'Shipped') return 2;
  if (status === 'Out for Delivery') return 3;
  if (status === 'Delivered') return 4;
  return 0;
}

export function AccountPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();
  const {
    user,
    addresses,
    updateProfile,
    addOrUpdateAddress,
    removeAddress,
    setDefaultAddress,
  } = useAuth();
  const { products, orders } = useStore();
  const { wishlistIds } = useWishlist();
  const { addToCart, openDrawer } = useCart();

  const initialTab = searchParams.get('tab') || 'profile';
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t) setActiveTab(t);
  }, [searchParams]);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || 'Guest Member',
    email: user?.email || 'guest@fashionhub.com',
    phone: user?.phone || '+1 555-234-8910',
  });

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
      });
    }
  }, [user]);

  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    line1: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
    isDefault: false,
  });

  const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));
  const userOrders = orders;

  const switchTab = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    await updateProfile(profileForm);
    showToast('Profile details updated.');
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!addrForm.line1.trim() || !addrForm.city.trim()) {
      showToast('Please enter street address and city.', 'error');
      return;
    }
    await addOrUpdateAddress(addrForm);
    setShowAddrForm(false);
    setAddrForm({
      label: 'Home',
      fullName: user?.name || '',
      phone: user?.phone || '',
      line1: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'United States',
      isDefault: false,
    });
    showToast('Address saved.');
  };

  return (
    <div className="container">
      <div style={{ paddingTop: '2.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span className="eyebrow">Client Account</span>
          <h1 className="section-heading" style={{ marginTop: '0.35rem' }}>
            {user?.name ? `Welcome, ${user.name}` : 'My Atelier Portal'}
          </h1>
        </div>
      </div>

      <div className="dashboard-layout">
        <aside className="dashboard-nav" aria-label="Account sections">
          <button
            type="button"
            className={`dashboard-nav-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => switchTab('profile')}
          >
            <User size={16} /> Profile Details
          </button>
          <button
            type="button"
            className={`dashboard-nav-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => switchTab('orders')}
          >
            <Package size={16} /> My Orders &amp; Tracking
          </button>
          <button
            type="button"
            className={`dashboard-nav-btn ${activeTab === 'wishlist' ? 'active' : ''}`}
            onClick={() => switchTab('wishlist')}
          >
            <Heart size={16} /> Wishlist ({wishlistProducts.length})
          </button>
          <button
            type="button"
            className={`dashboard-nav-btn ${activeTab === 'addresses' ? 'active' : ''}`}
            onClick={() => switchTab('addresses')}
          >
            <MapPin size={16} /> Saved Addresses
          </button>
        </aside>

        <div>
          {/* PROFILE TAB */}
          {activeTab === 'profile' && (
            <div style={{ maxWidth: '560px' }}>
              <h2 className="font-serif" style={{ fontSize: '1.75rem', marginBottom: '1.25rem' }}>
                Profile Management
              </h2>
              <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="prof-name">Full Name</label>
                  <input
                    id="prof-name"
                    className="form-input"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="prof-email">Email</label>
                  <input
                    id="prof-email"
                    type="email"
                    className="form-input"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="prof-phone">Phone</label>
                  <input
                    id="prof-phone"
                    className="form-input"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
                  Save Changes
                </button>
              </form>
            </div>
          )}

          {/* ORDERS & TRACKING TAB */}
          {activeTab === 'orders' && (
            <div>
              <h2 className="font-serif" style={{ fontSize: '1.75rem', marginBottom: '1.25rem' }}>
                My Orders &amp; Live Tracking
              </h2>
              {userOrders.length === 0 ? (
                <EmptyState
                  icon={Package}
                  title="No orders yet"
                  description="Your completed purchases and live shipment tracking will appear here."
                  ctaLabel="Start Shopping"
                  ctaTo="/shop"
                />
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {userOrders.map((order) => {
                    const stepIdx = getStepIndex(order.status);
                    return (
                      <div
                        key={order.id}
                        style={{
                          border: '1px solid var(--color-border)',
                          padding: '1.5rem',
                          backgroundColor: 'var(--color-bg)',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--color-border)' }}>
                          <div>
                            <span className="eyebrow">Order #{order.id}</span>
                            <p style={{ fontSize: '0.84rem', color: 'var(--color-ink-muted)', marginTop: '0.2rem' }}>
                              Placed on {new Date(order.date).toLocaleDateString()} · Tracking: {order.trackingNumber}
                            </p>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <span className={`badge ${order.status === 'Delivered' ? 'badge-success' : order.status === 'Cancelled' ? 'badge-danger' : 'badge-dark'}`}>
                              {order.status}
                            </span>
                            <p style={{ fontWeight: 600, marginTop: '0.35rem' }}>${order.total}</p>
                          </div>
                        </div>

                        {/* Items */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', paddingBlock: '1rem' }}>
                          {order.items.map((item, idx) => (
                            <div key={`${item.productId}-${idx}`} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                              <FashionImage
                                src={item.image}
                                alt={item.name}
                                style={{ width: '52px', aspectRatio: '3/4', objectFit: 'cover' }}
                              />
                              <div>
                                <p style={{ fontSize: '0.88rem', fontWeight: 500 }}>{item.name}</p>
                                <p style={{ fontSize: '0.76rem', color: 'var(--color-ink-muted)' }}>
                                  Size {item.size} · Qty {item.quantity} · ${item.price}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Tracking Stepper */}
                        {order.status !== 'Cancelled' && (
                          <div className="tracking-steps">
                            {TRACKING_STEPS.map((label, idx) => (
                              <div
                                key={label}
                                className={`tracking-step ${idx <= stepIdx ? 'done' : ''}`}
                              >
                                <div className="tracking-dot">
                                  {idx <= stepIdx ? <Check size={13} /> : idx + 1}
                                </div>
                                <span style={{ fontSize: '0.74rem', color: idx <= stepIdx ? 'var(--color-ink)' : 'var(--color-ink-muted)' }}>
                                  {label}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* WISHLIST TAB */}
          {activeTab === 'wishlist' && (
            <div>
              <h2 className="font-serif" style={{ fontSize: '1.75rem', marginBottom: '1.25rem' }}>
                Saved Wishlist
              </h2>
              {wishlistProducts.length === 0 ? (
                <EmptyState
                  icon={Heart}
                  title="Your wishlist is empty"
                  description="Tap the heart icon on any piece to curate your personal edit."
                  ctaLabel="Discover Pieces"
                  ctaTo="/shop"
                />
              ) : (
                <div className="product-grid product-grid-3">
                  {wishlistProducts.map((product) => (
                    <div key={product.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                      <ProductCard product={product} />
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm btn-full"
                        onClick={() => {
                          addToCart(product, {
                            size: product.sizes?.[0] || 'One Size',
                            color: product.colors?.[0]?.name || 'Default',
                            quantity: 1,
                          });
                          showToast(`Moved ${product.name} to bag.`);
                          openDrawer();
                        }}
                      >
                        Move to Bag
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ADDRESSES TAB */}
          {activeTab === 'addresses' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h2 className="font-serif" style={{ fontSize: '1.75rem' }}>
                  Saved Addresses
                </h2>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setShowAddrForm((v) => !v)}
                >
                  <Plus size={14} /> Add Address
                </button>
              </div>

              {showAddrForm && (
                <form
                  onSubmit={handleAddAddress}
                  style={{
                    padding: '1.5rem',
                    backgroundColor: 'var(--color-bg-soft)',
                    border: '1px solid var(--color-border)',
                    marginBottom: '1.5rem',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '0.85rem',
                  }}
                >
                  <div className="form-group">
                    <label className="form-label">Address Label</label>
                    <input
                      className="form-input"
                      value={addrForm.label}
                      onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Recipient Name</label>
                    <input
                      className="form-input"
                      value={addrForm.fullName}
                      onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label className="form-label">Street Address</label>
                    <input
                      className="form-input"
                      value={addrForm.line1}
                      onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">City</label>
                    <input
                      className="form-input"
                      value={addrForm.city}
                      onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">State &amp; ZIP</label>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <input
                        placeholder="State"
                        className="form-input"
                        value={addrForm.state}
                        onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                      />
                      <input
                        placeholder="ZIP"
                        className="form-input"
                        value={addrForm.postalCode}
                        onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })}
                      />
                    </div>
                  </div>
                  <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '0.75rem' }}>
                    <button type="submit" className="btn btn-primary btn-sm">Save Address</button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowAddrForm(false)}>Cancel</button>
                  </div>
                </form>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    style={{
                      border: `1px solid ${addr.isDefault ? 'var(--color-ink)' : 'var(--color-border)'}`,
                      padding: '1.25rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span className="eyebrow">{addr.label}</span>
                      {addr.isDefault && <span className="badge badge-dark">Default</span>}
                    </div>
                    <p style={{ fontWeight: 600 }}>{addr.fullName}</p>
                    <p style={{ fontSize: '0.88rem', color: 'var(--color-ink-secondary)', marginTop: '0.25rem' }}>
                      {addr.line1}<br />
                      {addr.city}, {addr.state} {addr.postalCode}<br />
                      {addr.country}
                    </p>
                    <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                      {!addr.isDefault && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setDefaultAddress(addr.id)}
                        >
                          Set Default
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => {
                          removeAddress(addr.id);
                          showToast('Address removed.');
                        }}
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
