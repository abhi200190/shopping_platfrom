import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ChevronDown,
  ChevronUp,
  Heart,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { FashionImage } from '../components/FashionImage';
import { ProductCard } from '../components/ProductCard';
import { SizeGuideModal } from '../components/SizeGuideModal';
import { EmptyState } from '../components/EmptyState';

export function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { products } = useStore();
  const { addToCart, openDrawer } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  const product = products.find((p) => p.slug === slug || p.id === slug);

  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState('');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState('details');

  useEffect(() => {
    window.scrollTo(0, 0);
    if (product) {
      setActiveImgIndex(0);
      setSelectedSize(product.sizes?.length === 1 ? product.sizes[0] : '');
      setSelectedColor(product.colors?.[0]?.name || '');
      setQuantity(1);
      setSizeError('');
    }
  }, [slug, product]);

  if (!product) {
    return (
      <div className="container section-pad">
        <EmptyState
          title="Piece not found"
          description="This item may have been archived or moved to a seasonal collection."
          ctaLabel="Return to Shop"
          ctaTo="/shop"
        />
      </div>
    );
  }

  const wishlisted = isInWishlist(product.id);
  const images = product.images?.length ? product.images : [''];
  const relatedProducts = products
    .filter((p) => p.id !== product.id && (p.gender === product.gender || p.category === product.category))
    .slice(0, 4);

  const validateAndAdd = (goToCheckout = false) => {
    if (product.sizes?.length > 0 && !selectedSize) {
      setSizeError('Please select a size before continuing.');
      return;
    }
    setSizeError('');
    addToCart(product, {
      size: selectedSize || 'One Size',
      color: selectedColor || product.colors?.[0]?.name || 'Default',
      quantity,
    });
    if (goToCheckout) {
      navigate('/checkout');
    } else {
      showToast(`Added ${product.name} to your shopping bag.`);
      openDrawer();
    }
  };

  return (
    <div className="container">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        style={{ paddingTop: '1.5rem', fontSize: '0.78rem', color: 'var(--color-ink-muted)', letterSpacing: '0.08em', textTransform: 'uppercase' }}
      >
        <Link to="/">Home</Link> / <Link to={`/${product.gender}`}>{product.gender}</Link> /{' '}
        <Link to={`/${product.gender}/${product.categorySlug}`}>{product.category}</Link> /{' '}
        <span style={{ color: 'var(--color-ink)' }}>{product.name}</span>
      </nav>

      <div className="pdp-grid">
        {/* Image Gallery */}
        <div className="pdp-gallery">
          <div className="pdp-thumbs">
            {images.map((img, idx) => (
              <button
                key={`${img}-${idx}`}
                type="button"
                className={`pdp-thumb ${activeImgIndex === idx ? 'active' : ''}`}
                onClick={() => setActiveImgIndex(idx)}
                aria-label={`View image ${idx + 1}`}
              >
                <FashionImage src={img} alt={`${product.name} thumbnail ${idx + 1}`} />
              </button>
            ))}
          </div>

          <div className="pdp-main-img">
            <FashionImage src={images[activeImgIndex]} alt={product.name} loading="eager" />
          </div>
        </div>

        {/* Product Information */}
        <div className="pdp-info">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.45rem' }}>
              <span className="eyebrow">
                {product.gender} · {product.category}
              </span>
              <span style={{ fontSize: '0.74rem', color: 'var(--color-ink-muted)' }}>
                SKU: {product.sku}
              </span>
            </div>
            <h1 className="pdp-title">{product.name}</h1>

            <div className="product-card-pricing" style={{ marginTop: '0.85rem', fontSize: '1.25rem' }}>
              <span className="price-current">${product.price}</span>
              {product.originalPrice > product.price && (
                <>
                  <span className="price-original" style={{ fontSize: '1rem' }}>
                    ${product.originalPrice}
                  </span>
                  <span className="badge badge-sale">-{product.discountPercent}%</span>
                </>
              )}
            </div>
          </div>

          <p style={{ color: 'var(--color-ink-secondary)', fontSize: '0.95rem', lineHeight: 1.65 }}>
            {product.description}
          </p>

          {/* Color Selector */}
          {product.colors?.length > 0 && (
            <div>
              <p className="form-label" style={{ marginBottom: '0.6rem' }}>
                Color: <span style={{ color: 'var(--color-ink)' }}>{selectedColor}</span>
              </p>
              <div className="color-swatch-grid">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    title={c.name}
                    aria-label={`Select color ${c.name}`}
                    className={`color-swatch-btn ${selectedColor === c.name ? 'active' : ''}`}
                    style={{ backgroundColor: c.hex, width: '30px', height: '30px' }}
                    onClick={() => setSelectedColor(c.name)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Size Selector */}
          {product.sizes?.length > 0 && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
                <span className="form-label">Select Size</span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.78rem', textDecoration: 'underline' }}
                >
                  <Ruler size={14} /> Size Guide
                </button>
              </div>
              <div className="size-filter-grid">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    className={`size-chip ${selectedSize === size ? 'active' : ''}`}
                    style={{ minWidth: '54px', height: '42px' }}
                    onClick={() => {
                      setSelectedSize(size);
                      setSizeError('');
                    }}
                  >
                    {size}
                  </button>
                ))}
              </div>
              {sizeError && <p className="form-error" style={{ marginTop: '0.45rem' }}>{sizeError}</p>}
            </div>
          )}

          {/* Quantity & Action Buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span className="form-label">Quantity</span>
              <div className="pdp-qty-row">
                <button
                  type="button"
                  className="pdp-qty-btn"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span className="pdp-qty-val">{quantity}</span>
                <button
                  type="button"
                  className="pdp-qty-btn"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '0.65rem' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => validateAndAdd(false)}
              >
                Add to Shopping Bag
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ paddingInline: '1rem', color: wishlisted ? 'var(--color-sale)' : undefined }}
                onClick={() => {
                  const added = toggleWishlist(product.id);
                  showToast(
                    added ? 'Saved to your wishlist.' : 'Removed from wishlist.'
                  );
                }}
                aria-label="Toggle wishlist"
              >
                <Heart size={18} fill={wishlisted ? 'currentColor' : 'none'} />
              </button>
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-full"
              onClick={() => validateAndAdd(true)}
            >
              Buy Now
            </button>
          </div>

          {/* Trust Micro-highlights */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', padding: '1rem', backgroundColor: 'var(--color-bg-soft)', border: '1px solid var(--color-border)', fontSize: '0.8rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Truck size={16} /> Complimentary shipping $150+
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldCheck size={16} /> 30-day atelier returns
            </div>
          </div>

          {/* Accordion Details */}
          <div className="pdp-accordion">
            {[
              {
                key: 'details',
                title: 'Composition & Fit',
                body: (
                  <div style={{ fontSize: '0.88rem', color: 'var(--color-ink-secondary)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <p><strong>Material:</strong> {product.fabric}</p>
                    <p><strong>Silhouette:</strong> {product.fit}</p>
                    <p><strong>Availability:</strong> In stock ({product.stock} pieces)</p>
                  </div>
                ),
              },
              {
                key: 'shipping',
                title: 'Delivery & Complimentary Returns',
                body: (
                  <p style={{ fontSize: '0.88rem', color: 'var(--color-ink-secondary)' }}>
                    Express courier delivery within 2–4 business days. Complimentary returns and
                    size exchanges within 30 days of delivery.
                  </p>
                ),
              },
            ].map((section) => (
              <div key={section.key} className="pdp-accordion-item">
                <button
                  type="button"
                  onClick={() =>
                    setOpenAccordion((prev) => (prev === section.key ? '' : section.key))
                  }
                  style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 600, fontSize: '0.84rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}
                >
                  <span>{section.title}</span>
                  {openAccordion === section.key ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {openAccordion === section.key && (
                  <div style={{ paddingTop: '0.75rem' }}>{section.body}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="section-pad" style={{ borderTop: '1px solid var(--color-border)' }}>
          <div className="section-header">
            <div>
              <span className="eyebrow">Complete The Look</span>
              <h2 className="section-heading">You May Also Like</h2>
            </div>
          </div>
          <div className="product-grid">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <SizeGuideModal
        isOpen={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        category={product.category}
      />
    </div>
  );
}
