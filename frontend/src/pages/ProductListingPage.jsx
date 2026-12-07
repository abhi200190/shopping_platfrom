import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Search, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  EDITORIAL_COLLECTIONS,
  MEN_CATEGORIES,
  WOMEN_CATEGORIES,
} from '../data/categories';
import { ProductCard } from '../components/ProductCard';
import { EmptyState } from '../components/EmptyState';

const PRICE_RANGES = [
  { id: 'all', label: 'All Prices', min: 0, max: Infinity },
  { id: 'under-100', label: 'Under $100', min: 0, max: 99.99 },
  { id: '100-200', label: '$100 – $200', min: 100, max: 200 },
  { id: '200-plus', label: '$200 & Above', min: 200.01, max: Infinity },
];

export function ProductListingPage({ genderScope = 'all' }) {
  const { categorySlug, collectionSlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { products } = useStore();

  const initialQuery = searchParams.get('q') || '';
  const initialFlag = searchParams.get('filter') || '';

  const [searchText, setSearchText] = useState(initialQuery);
  const [selectedGender, setSelectedGender] = useState(genderScope);
  const [selectedCategories, setSelectedCategories] = useState(
    categorySlug ? [categorySlug] : []
  );
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedColor, setSelectedColor] = useState('');
  const [priceRangeId, setPriceRangeId] = useState('all');
  const [sortBy, setSortBy] = useState('popularity');
  const [flagFilter, setFlagFilter] = useState(initialFlag);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync URL params & gender route scope
  useEffect(() => {
    setSelectedGender(genderScope);
    setSelectedCategories(categorySlug ? [categorySlug] : []);
  }, [genderScope, categorySlug]);

  useEffect(() => {
    setSearchText(searchParams.get('q') || '');
    setFlagFilter(searchParams.get('filter') || '');
  }, [searchParams]);

  const activeCategoryTabs = useMemo(() => {
    if (genderScope === 'men') return MEN_CATEGORIES;
    if (genderScope === 'women') return WOMEN_CATEGORIES;
    return [
      ...WOMEN_CATEGORIES.map((c) => ({ ...c, gender: 'women' })),
      ...MEN_CATEGORIES.map((c) => ({ ...c, gender: 'men' })),
    ];
  }, [genderScope]);

  const availableSizes = useMemo(() => {
    const set = new Set();
    products.forEach((p) => p.sizes?.forEach((s) => set.add(s)));
    return Array.from(set);
  }, [products]);

  const availableColors = useMemo(() => {
    const map = new Map();
    products.forEach((p) => {
      p.colors?.forEach((c) => {
        if (!map.has(c.name)) map.set(c.name, c.hex);
      });
    });
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [products]);

  const filteredProducts = useMemo(() => {
    const priceBracket = PRICE_RANGES.find((r) => r.id === priceRangeId) || PRICE_RANGES[0];
    const query = searchText.trim().toLowerCase();

    const result = products.filter((p) => {
      if (selectedGender !== 'all' && p.gender !== selectedGender) return false;
      if (collectionSlug && p.collection !== collectionSlug) return false;

      if (
        selectedCategories.length > 0 &&
        !selectedCategories.includes(p.categorySlug)
      ) {
        return false;
      }

      if (
        selectedSizes.length > 0 &&
        !p.sizes?.some((s) => selectedSizes.includes(s))
      ) {
        return false;
      }

      if (
        selectedColor &&
        !p.colors?.some((c) => c.name === selectedColor)
      ) {
        return false;
      }

      if (p.price < priceBracket.min || p.price > priceBracket.max) return false;

      if (flagFilter === 'new' && !p.isNewArrival) return false;
      if (flagFilter === 'bestseller' && !p.isBestSeller) return false;
      if (flagFilter === 'trending' && !p.isTrending) return false;
      if (flagFilter === 'sale' && !(p.discountPercent > 0)) return false;

      if (query) {
        const hay = `${p.name} ${p.category} ${p.gender} ${p.description}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }

      return true;
    });

    return result.sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'discount') return (b.discountPercent || 0) - (a.discountPercent || 0);
      if (sortBy === 'newest') return Number(b.isNewArrival) - Number(a.isNewArrival);
      return (b.popularity || 0) - (a.popularity || 0);
    });
  }, [
    products,
    selectedGender,
    collectionSlug,
    selectedCategories,
    selectedSizes,
    selectedColor,
    priceRangeId,
    flagFilter,
    searchText,
    sortBy,
  ]);

  const toggleCategory = (slug) => {
    setSelectedCategories((prev) =>
      prev.includes(slug) ? prev.filter((c) => c !== slug) : [...prev, slug]
    );
  };

  const toggleSize = (size) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const resetAllFilters = () => {
    setSelectedGender(genderScope);
    setSelectedCategories(categorySlug ? [categorySlug] : []);
    setSelectedSizes([]);
    setSelectedColor('');
    setPriceRangeId('all');
    setFlagFilter('');
    setSearchText('');
    setSearchParams({});
  };

  const collectionInfo = collectionSlug
    ? EDITORIAL_COLLECTIONS.find((c) => c.slug === collectionSlug)
    : null;

  const pageTitle = useMemo(() => {
    if (collectionInfo) return collectionInfo.title;
    if (categorySlug) {
      const cat = [...MEN_CATEGORIES, ...WOMEN_CATEGORIES].find(
        (c) => c.slug === categorySlug
      );
      const prefix = genderScope === 'men' ? "Men's " : genderScope === 'women' ? "Women's " : '';
      return `${prefix}${cat ? cat.name : categorySlug}`;
    }
    if (genderScope === 'men') return "Men's Fashion";
    if (genderScope === 'women') return "Women's Fashion";
    if (flagFilter === 'new') return 'New Arrivals';
    if (flagFilter === 'sale') return 'Archive Sale';
    if (flagFilter === 'bestseller') return 'Best Sellers';
    if (flagFilter === 'trending') return 'Trending Collections';
    return 'All Collections';
  }, [collectionInfo, categorySlug, genderScope, flagFilter]);

  const renderFiltersContent = () => (
    <div className="filter-sidebar">
      {/* Search inside listing */}
      <div className="filter-group">
        <p className="filter-title">Search</p>
        <div style={{ position: 'relative' }}>
          <input
            type="search"
            className="form-input"
            placeholder="Filter by keyword..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ paddingRight: '2.2rem' }}
          />
          <Search
            size={15}
            style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-ink-muted)' }}
          />
        </div>
      </div>

      {/* Department */}
      {genderScope === 'all' && (
        <div className="filter-group">
          <p className="filter-title">Department</p>
          <div className="filter-options">
            {['all', 'women', 'men'].map((g) => (
              <label key={g} className="filter-check">
                <input
                  type="radio"
                  name="gender-filter"
                  checked={selectedGender === g}
                  onChange={() => setSelectedGender(g)}
                />
                <span style={{ textTransform: 'capitalize' }}>
                  {g === 'all' ? 'All Departments' : g}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Category Filter */}
      <div className="filter-group">
        <p className="filter-title">Category</p>
        <div className="filter-options">
          {Array.from(
            new Map(activeCategoryTabs.map((c) => [c.slug, c])).values()
          ).map((cat) => (
            <label key={cat.slug} className="filter-check">
              <input
                type="checkbox"
                checked={selectedCategories.includes(cat.slug)}
                onChange={() => toggleCategory(cat.slug)}
              />
              <span>{cat.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Size Filter */}
      <div className="filter-group">
        <p className="filter-title">Size</p>
        <div className="size-filter-grid">
          {availableSizes.map((size) => (
            <button
              key={size}
              type="button"
              className={`size-chip ${selectedSizes.includes(size) ? 'active' : ''}`}
              onClick={() => toggleSize(size)}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      {/* Price Filter */}
      <div className="filter-group">
        <p className="filter-title">Price</p>
        <div className="filter-options">
          {PRICE_RANGES.map((range) => (
            <label key={range.id} className="filter-check">
              <input
                type="radio"
                name="price-filter"
                checked={priceRangeId === range.id}
                onChange={() => setPriceRangeId(range.id)}
              />
              <span>{range.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Color Filter */}
      <div className="filter-group" style={{ borderBottom: 'none' }}>
        <p className="filter-title">
          Color {selectedColor ? `· ${selectedColor}` : ''}
        </p>
        <div className="color-swatch-grid">
          {availableColors.map((col) => (
            <button
              key={col.name}
              type="button"
              title={col.name}
              aria-label={`Filter by color ${col.name}`}
              className={`color-swatch-btn ${selectedColor === col.name ? 'active' : ''}`}
              style={{ backgroundColor: col.hex }}
              onClick={() =>
                setSelectedColor((prev) => (prev === col.name ? '' : col.name))
              }
            />
          ))}
        </div>
      </div>

      <button type="button" className="btn btn-secondary btn-sm" onClick={resetAllFilters}>
        Clear All Filters
      </button>
    </div>
  );

  return (
    <div>
      {/* Header Banner */}
      <section className="shop-banner">
        <div className="container">
          <span className="eyebrow">
            <Link to="/">Home</Link> / {genderScope === 'all' ? 'Shop' : genderScope}
          </span>
          <h1 className="section-heading" style={{ marginTop: '0.45rem' }}>
            {pageTitle}
          </h1>
          <p style={{ color: 'var(--color-ink-secondary)', maxWidth: '580px', marginTop: '0.5rem', fontSize: '0.94rem' }}>
            {collectionInfo?.subtitle ||
              'Explore seasonal silhouettes crafted from natural fabrics, architectural tailoring, and enduring wardrobe staples.'}
          </p>

          {/* Gender-specific Category Strip */}
          {genderScope !== 'all' && (
            <div className="category-strip" style={{ marginTop: '1.5rem', marginBottom: 0 }}>
              <Link
                to={`/${genderScope}`}
                className={`category-pill ${!categorySlug ? 'active' : ''}`}
              >
                All {genderScope}
              </Link>
              {(genderScope === 'men' ? MEN_CATEGORIES : WOMEN_CATEGORIES).map((cat) => (
                <Link
                  key={cat.slug}
                  to={`/${genderScope}/${cat.slug}`}
                  className={`category-pill ${categorySlug === cat.slug ? 'active' : ''}`}
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="container shop-layout">
        {/* Desktop Sidebar */}
        <aside className="desktop-filters" aria-label="Product Filters">
          {renderFiltersContent()}
        </aside>

        {/* Main Grid Area */}
        <div>
          <div className="shop-toolbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm mobile-filter-trigger"
                onClick={() => setMobileFiltersOpen(true)}
              >
                <SlidersHorizontal size={14} /> Filters
              </button>
              <span style={{ fontSize: '0.88rem', color: 'var(--color-ink-secondary)' }}>
                Showing <strong>{filteredProducts.length}</strong> pieces
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <label htmlFor="sort-select" style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-ink-muted)' }}>
                Sort
              </label>
              <select
                id="sort-select"
                className="form-select"
                style={{ width: 'auto', padding: '0.48rem 0.9rem', fontSize: '0.84rem' }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="popularity">Popularity</option>
                <option value="newest">Newest Arrivals</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="discount">Highest Discount</option>
              </select>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No matching pieces found"
              description="Try adjusting your category, size, color, or search criteria to discover more from the collection."
              ctaLabel="Reset Filters"
              onAction={resetAllFilters}
            />
          ) : (
            <div className="product-grid product-grid-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="drawer-backdrop"
          onClick={() => setMobileFiltersOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="drawer-panel drawer-panel-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-header">
              <span style={{ fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', fontSize: '0.82rem' }}>
                Filter &amp; Refine
              </span>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
              >
                <X size={20} />
              </button>
            </div>
            <div className="drawer-body">{renderFiltersContent()}</div>
          </div>
        </div>
      )}

      <style>{`
        .mobile-filter-trigger { display: none; }
        @media (max-width: 960px) {
          .desktop-filters { display: none; }
          .mobile-filter-trigger { display: inline-flex; }
        }
      `}</style>
    </div>
  );
}
