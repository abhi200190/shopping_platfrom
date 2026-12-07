import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { FashionImage } from './FashionImage';

export function ProductCard({ product }) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToCart, openDrawer } = useCart();
  const { showToast } = useToast();

  const wishlisted = isInWishlist(product.id);
  const primaryImg = product.images?.[0];
  const secondaryImg = product.images?.[1] || primaryImg;

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWishlist(product.id);
    showToast(
      added
        ? `${product.name} saved to your wishlist.`
        : `${product.name} removed from wishlist.`
    );
  };

  const handleQuickAdd = (e, size) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, {
      size,
      color: product.colors?.[0]?.name || 'Default',
      quantity: 1,
    });
    showToast(`Added ${product.name} (${size}) to bag.`);
    openDrawer();
  };

  return (
    <article className="product-card">
      <div className="product-card-media">
        <Link to={`/product/${product.slug}`} aria-label={product.name}>
          <FashionImage
            src={primaryImg}
            alt={product.name}
            className="product-card-img product-card-img-primary"
          />
          {secondaryImg && (
            <FashionImage
              src={secondaryImg}
              alt={`${product.name} alternate view`}
              className="product-card-img product-card-img-secondary"
            />
          )}
        </Link>

        <div className="product-card-badges">
          {product.discountPercent > 0 && (
            <span className="badge badge-sale">-{product.discountPercent}%</span>
          )}
          {product.isNewArrival && <span className="badge badge-dark">New</span>}
        </div>

        <button
          type="button"
          className={`product-card-wishlist ${wishlisted ? 'is-active' : ''}`}
          onClick={handleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart size={16} fill={wishlisted ? 'currentColor' : 'none'} />
        </button>

        {product.sizes?.length > 0 && (
          <div className="product-card-quickadd">
            <p className="quickadd-label">Quick Add</p>
            <div className="quickadd-sizes">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  className="quickadd-size-btn"
                  onClick={(e) => handleQuickAdd(e, size)}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <Link to={`/product/${product.slug}`} className="product-card-meta">
        <span className="product-card-category">
          {product.gender} · {product.category}
        </span>
        <h3 className="product-card-title">{product.name}</h3>
        <div className="product-card-pricing">
          <span className="price-current">${product.price}</span>
          {product.originalPrice > product.price && (
            <>
              <span className="price-original">${product.originalPrice}</span>
              <span className="price-discount">({product.discountPercent}% OFF)</span>
            </>
          )}
        </div>
        {product.colors?.length > 0 && (
          <div className="product-card-colors" aria-label="Available colors">
            {product.colors.map((c) => (
              <span
                key={c.name}
                className="color-dot"
                title={c.name}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        )}
      </Link>
    </article>
  );
}
