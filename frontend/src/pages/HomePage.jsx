import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { EDITORIAL_COLLECTIONS, MEN_CATEGORIES, WOMEN_CATEGORIES } from '../data/categories';
import { ProductCard } from '../components/ProductCard';
import { FashionImage } from '../components/FashionImage';

export function HomePage() {
  const { products } = useStore();
  const { showToast } = useToast();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState('');

  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 4);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);

  const handleNewsletter = (e) => {
    e.preventDefault();
    const email = newsletterEmail.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setNewsletterError('Please enter a valid email address.');
      return;
    }
    setNewsletterError('');
    setNewsletterEmail('');
    showToast('Welcome to FashionHub Privé. Check your inbox for 15% off.');
  };

  return (
    <div>
      {/* Hero Banner */}
      <section className="hero-section">
        <FashionImage
          src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=85"
          alt="FashionHub Autumn Winter Luxury Collection"
          className="hero-bg"
          loading="eager"
        />
        <div className="hero-scrim" />
        <div className="container hero-content">
          <span className="eyebrow" style={{ color: 'rgba(255,255,255,0.78)' }}>
            Autumn / Winter 2026
          </span>
          <h1 className="hero-title">The Architecture of Modern Dressing</h1>
          <p className="hero-subtitle">
            Tailored virgin wool outerwear, fluid mulberry silk silhouettes, and Japanese
            selvedge essentials crafted for an enduring wardrobe.
          </p>
          <div className="hero-actions">
            <Link to="/women" className="btn btn-light">
              Shop Women
            </Link>
            <Link
              to="/men"
              className="btn btn-secondary"
              style={{ color: '#ffffff', borderColor: 'rgba(255,255,255,0.75)' }}
            >
              Shop Men
            </Link>
          </div>
        </div>
      </section>

      {/* Shop Men & Shop Women Split Section */}
      <section className="section-pad">
        <div className="container">
          <div className="split-grid">
            <div className="split-card">
              <FashionImage
                src="https://images.unsplash.com/photo-1483985988635-7672837191b5?auto=format&fit=crop&w=1000&q=85"
                alt="Women's Contemporary Fashion"
              />
              <div className="split-card-overlay">
                <span className="eyebrow" style={{ color: 'rgba(255,255,255,0.78)' }}>
                  Women&apos;s Edit
                </span>
                <h2 className="split-card-title">Sculpted Femininity</h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem 1rem', marginBottom: '1.25rem', fontSize: '0.82rem', color: 'rgba(255,255,255,0.85)' }}>
                  {WOMEN_CATEGORIES.slice(0, 5).map((cat) => (
                    <Link key={cat.slug} to={`/women/${cat.slug}`} style={{ textDecoration: 'underline', textUnderlineOffset: '4px' }}>
                      {cat.name}
                    </Link>
                  ))}
                </div>
                <Link to="/women" className="btn btn-light btn-sm">
                  Explore Women <ArrowRight size={14} />
                </Link>
              </div>
            </div>

            <div className="split-card">
              <FashionImage
                src="https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=85"
                alt="Men's Tailored Fashion"
              />
              <div className="split-card-overlay">
                <span className="eyebrow" style={{ color: 'rgba(255,255,255,0.78)' }}>
                  Men&apos;s Edit
                </span>
                <h2 className="split-card-title">Precision Tailoring</h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem 1rem', marginBottom: '1.25rem', fontSize: '0.82rem', color: 'rgba(255,255,255,0.85)' }}>
                  {MEN_CATEGORIES.slice(0, 5).map((cat) => (
                    <Link key={cat.slug} to={`/men/${cat.slug}`} style={{ textDecoration: 'underline', textUnderlineOffset: '4px' }}>
                      {cat.name}
                    </Link>
                  ))}
                </div>
                <Link to="/men" className="btn btn-light btn-sm">
                  Explore Men <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trending Collections */}
      <section className="section-pad" style={{ backgroundColor: 'var(--color-bg-soft)' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Curated Stories</span>
              <h2 className="section-heading">Trending Collections</h2>
            </div>
            <Link to="/shop?filter=trending" className="section-header-link">
              View All Edits <ArrowRight size={14} />
            </Link>
          </div>

          <div className="collections-grid">
            {EDITORIAL_COLLECTIONS.map((col) => (
              <Link key={col.slug} to={`/collections/${col.slug}`} className="collection-card">
                <FashionImage src={col.image} alt={col.title} />
                <div className="collection-card-caption">
                  <span className="eyebrow" style={{ color: 'rgba(255,255,255,0.75)' }}>
                    {col.tag}
                  </span>
                  <h3 className="font-serif" style={{ fontSize: '1.75rem', fontWeight: 500, marginBlock: '0.25rem' }}>
                    {col.title}
                  </h3>
                  <p style={{ fontSize: '0.84rem', color: 'rgba(255,255,255,0.85)' }}>
                    {col.subtitle}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="section-pad">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Just Landed</span>
              <h2 className="section-heading">New Arrivals</h2>
            </div>
            <Link to="/shop?filter=new" className="section-header-link">
              Shop All New <ArrowRight size={14} />
            </Link>
          </div>
          <div className="product-grid">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Promotional Banner */}
      <section className="promo-banner">
        <div className="promo-banner-body">
          <span className="eyebrow">Seasonal Privilege</span>
          <h2 className="section-heading" style={{ marginBlock: '0.75rem 1rem' }}>
            The Archive &amp; Festive Capsule — Up to 25% Off
          </h2>
          <p style={{ color: 'var(--color-ink-secondary)', maxWidth: '460px', marginBottom: '1.75rem' }}>
            From handwoven Chanderi silk sets to double-faced virgin wool coats, explore limited-run
            silhouettes with complimentary express shipping over $150.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
            <Link to="/shop?filter=sale" className="btn btn-primary">
              Shop The Edit
            </Link>
            <Link to="/women/ethnic-wear" className="btn btn-secondary">
              Explore Ethnic Wear
            </Link>
          </div>
        </div>
        <div className="promo-banner-media">
          <FashionImage
            src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1200&q=85"
            alt="FashionHub Seasonal Capsule Campaign"
          />
        </div>
      </section>

      {/* Best Sellers */}
      <section className="section-pad">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Client Favorites</span>
              <h2 className="section-heading">Best Sellers</h2>
            </div>
            <Link to="/shop?filter=bestseller" className="section-header-link">
              View All Best Sellers <ArrowRight size={14} />
            </Link>
          </div>
          <div className="product-grid">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Subscription */}
      <section className="section-pad" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="newsletter-box">
            <span className="eyebrow">FashionHub Privé</span>
            <h2 className="section-heading" style={{ marginTop: '0.6rem' }}>
              Receive Private Previews &amp; 15% Off
            </h2>
            <p style={{ color: 'var(--color-ink-secondary)', maxWidth: '480px', margin: '0.75rem auto 0', fontSize: '0.92rem' }}>
              Be the first to access capsule drops, runway lookbooks, and private archive invitations.
            </p>
            <form className="newsletter-form" onSubmit={handleNewsletter} noValidate>
              <input
                type="email"
                className={`form-input ${newsletterError ? 'is-error' : ''}`}
                placeholder="Enter your email address"
                aria-label="Email address for newsletter"
                value={newsletterEmail}
                onChange={(e) => {
                  setNewsletterEmail(e.target.value);
                  if (newsletterError) setNewsletterError('');
                }}
              />
              <button type="submit" className="btn btn-primary">
                Subscribe
              </button>
            </form>
            {newsletterError && (
              <p className="form-error" style={{ marginTop: '0.5rem' }}>
                {newsletterError}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
