import { Link } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" aria-label="FashionHub Home" style={{ display: 'inline-block', marginBottom: '1.15rem' }}>
              <BrandLogo variant="light" size="lg" />
            </Link>
            <p style={{ color: 'rgba(255,255,255,0.68)', fontSize: '0.9rem', maxWidth: '320px', lineHeight: 1.65 }}>
              Contemporary luxury ready-to-wear, tailored essentials, and artisanal footwear designed
              with quiet architectural precision.
            </p>
          </div>

          <div>
            <h3 className="footer-heading">Shop</h3>
            <ul className="footer-links">
              <li><Link to="/women" className="footer-link">Women&apos;s Collection</Link></li>
              <li><Link to="/men" className="footer-link">Men&apos;s Collection</Link></li>
              <li><Link to="/shop?filter=new" className="footer-link">New Arrivals</Link></li>
              <li><Link to="/shop?filter=bestseller" className="footer-link">Best Sellers</Link></li>
              <li><Link to="/shop?filter=sale" className="footer-link">Archive Sale</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Client Services</h3>
            <ul className="footer-links">
              <li><Link to="/account" className="footer-link">My Account</Link></li>
              <li><Link to="/account?tab=orders" className="footer-link">Order Tracking</Link></li>
              <li><Link to="/account?tab=wishlist" className="footer-link">Saved Wishlist</Link></li>
              <li><Link to="/cart" className="footer-link">Shopping Bag</Link></li>
              <li><Link to="/checkout" className="footer-link">Checkout &amp; Delivery</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Atelier &amp; Portal</h3>
            <ul className="footer-links">
              <li><Link to="/account" className="footer-link">My Profile &amp; Addresses</Link></li>
              <li><Link to="/admin" className="footer-link">Admin Dashboard</Link></li>
              <li><span className="footer-link" style={{ opacity: 0.7 }}>concierge@fashionhub.com</span></li>
              <li><span className="footer-link" style={{ opacity: 0.7 }}>New York · London · Mumbai</span></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} FASHIONHUB ATELIER. All rights reserved.</p>
          <p>Prepared for FastAPI + PostgreSQL · React 19 Storefront</p>
        </div>
      </div>
    </footer>
  );
}
