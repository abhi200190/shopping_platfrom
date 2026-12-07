import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { MEN_CATEGORIES, WOMEN_CATEGORIES } from '../data/categories';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from './BrandLogo';

export function Navbar() {
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const { itemCount, openDrawer } = useCart();
  const { wishlistCount } = useWishlist();
  const { user } = useAuth();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    if (!q) {
      navigate('/shop');
    } else {
      navigate(`/shop?q=${encodeURIComponent(q)}`);
    }
    setMobileOpen(false);
  };

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <div className="header-left">
            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={21} />
            </button>

            <Link to="/" aria-label="FashionHub Home" style={{ display: 'inline-flex', alignItems: 'center' }}>
              <BrandLogo variant="dark" size="md" />
            </Link>

            <nav className="nav-links" aria-label="Primary navigation">
              <div className="nav-item">
                <NavLink to="/men" className="nav-link">
                  Men <ChevronDown size={13} />
                </NavLink>
                <div className="nav-dropdown">
                  <Link to="/men" className="nav-dropdown-link" style={{ fontWeight: 600 }}>
                    All Men&apos;s Fashion
                  </Link>
                  {MEN_CATEGORIES.map((cat) => (
                    <Link
                      key={cat.slug}
                      to={`/men/${cat.slug}`}
                      className="nav-dropdown-link"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="nav-item">
                <NavLink to="/women" className="nav-link">
                  Women <ChevronDown size={13} />
                </NavLink>
                <div className="nav-dropdown">
                  <Link to="/women" className="nav-dropdown-link" style={{ fontWeight: 600 }}>
                    All Women&apos;s Fashion
                  </Link>
                  {WOMEN_CATEGORIES.map((cat) => (
                    <Link
                      key={cat.slug}
                      to={`/women/${cat.slug}`}
                      className="nav-dropdown-link"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>

              <NavLink to="/shop?filter=new" className="nav-link">
                New Arrivals
              </NavLink>
              <NavLink to="/shop?filter=trending" className="nav-link">
                Collections
              </NavLink>
              <NavLink to="/shop?filter=sale" className="nav-link">
                Archive Sale
              </NavLink>
            </nav>
          </div>

          <div className="header-right">
            <form className="header-search" onSubmit={handleSearchSubmit} role="search">
              <input
                type="search"
                className="header-search-input"
                placeholder="Search coats, silk, denim..."
                aria-label="Search products"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button type="submit" className="header-search-btn" aria-label="Submit search">
                <Search size={16} />
              </button>
            </form>

            <Link
              to="/admin"
              className="icon-btn"
              title="Admin Dashboard"
              aria-label="Admin Dashboard"
            >
              <ShieldCheck size={20} />
            </Link>

            <Link
              to="/account"
              className="icon-btn"
              title={`Account (${user?.name || 'My Account'})`}
              aria-label="User Account"
            >
              <User size={20} />
            </Link>

            <Link
              to="/account?tab=wishlist"
              className="icon-btn"
              title="Wishlist"
              aria-label={`Wishlist (${wishlistCount} items)`}
            >
              <Heart size={20} />
              {wishlistCount > 0 && <span className="icon-badge">{wishlistCount}</span>}
            </Link>

            <button
              type="button"
              className="icon-btn"
              onClick={openDrawer}
              title="Shopping Bag"
              aria-label={`Shopping bag (${itemCount} items)`}
            >
              <ShoppingBag size={20} />
              {itemCount > 0 && <span className="icon-badge">{itemCount}</span>}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="drawer-backdrop"
          onClick={() => setMobileOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div
            className="drawer-panel drawer-panel-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-header">
              <BrandLogo variant="dark" size="sm" />
              <button
                type="button"
                className="icon-btn"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
              >
                <X size={20} />
              </button>
            </div>

            <div className="drawer-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <form onSubmit={handleSearchSubmit} style={{ position: 'relative' }}>
                <input
                  type="search"
                  className="form-input"
                  placeholder="Search FashionHub..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </form>

              <div>
                <p className="eyebrow" style={{ marginBottom: '0.65rem' }}>Women</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <Link to="/women" onClick={() => setMobileOpen(false)} style={{ fontWeight: 600 }}>
                    All Women&apos;s Fashion
                  </Link>
                  {WOMEN_CATEGORIES.map((c) => (
                    <Link
                      key={c.slug}
                      to={`/women/${c.slug}`}
                      onClick={() => setMobileOpen(false)}
                      style={{ color: 'var(--color-ink-secondary)', fontSize: '0.92rem' }}
                    >
                      {c.name}
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <p className="eyebrow" style={{ marginBottom: '0.65rem' }}>Men</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <Link to="/men" onClick={() => setMobileOpen(false)} style={{ fontWeight: 600 }}>
                    All Men&apos;s Fashion
                  </Link>
                  {MEN_CATEGORIES.map((c) => (
                    <Link
                      key={c.slug}
                      to={`/men/${c.slug}`}
                      onClick={() => setMobileOpen(false)}
                      style={{ color: 'var(--color-ink-secondary)', fontSize: '0.92rem' }}
                    >
                      {c.name}
                    </Link>
                  ))}
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <Link to="/shop" onClick={() => setMobileOpen(false)}>Shop All</Link>
                <Link to="/cart" onClick={() => setMobileOpen(false)}>Shopping Bag ({itemCount})</Link>
                <Link to="/account" onClick={() => setMobileOpen(false)}>
                  My Account
                </Link>
                <Link to="/admin" onClick={() => setMobileOpen(false)}>Admin Studio</Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
