import { useMemo, useState } from 'react';
import {
  BarChart3,
  Edit3,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { MEN_CATEGORIES, WOMEN_CATEGORIES } from '../data/categories';
import { FashionImage } from '../components/FashionImage';

const EMPTY_PRODUCT_FORM = {
  name: '',
  gender: 'women',
  category: 'Dresses',
  categorySlug: 'dresses',
  price: '',
  originalPrice: '',
  sizesText: 'XS, S, M, L',
  image:
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85',
  description: '',
  fabric: '100% Natural Blend · Dry clean',
  fit: 'Tailored relaxed fit',
  stock: '20',
  isNewArrival: true,
};

export function AdminDashboardPage() {
  const {
    products,
    orders,
    customers,
    addProduct,
    updateProduct,
    deleteProduct,
    updateOrderStatus,
  } = useStore();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('overview');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT_FORM);

  const stats = useMemo(() => {
    const totalSales = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.total, 0);
    return {
      totalSales,
      totalOrders: orders.length,
      totalCustomers: customers.length,
      totalProducts: products.length,
    };
  }, [orders, customers, products]);

  const categoryOptions =
    form.gender === 'men' ? MEN_CATEGORIES : WOMEN_CATEGORIES;

  const openAddModal = () => {
    setEditingProduct(null);
    setForm(EMPTY_PRODUCT_FORM);
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      gender: product.gender,
      category: product.category,
      categorySlug: product.categorySlug,
      price: String(product.price),
      originalPrice: String(product.originalPrice || product.price),
      sizesText: (product.sizes || []).join(', '),
      image: product.images?.[0] || EMPTY_PRODUCT_FORM.image,
      description: product.description || '',
      fabric: product.fabric || '',
      fit: product.fit || '',
      stock: String(product.stock ?? 20),
      isNewArrival: Boolean(product.isNewArrival),
    });
    setModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const priceNum = Number(form.price);
    const origNum = Number(form.originalPrice) || priceNum;
    if (!form.name.trim() || Number.isNaN(priceNum) || priceNum <= 0) {
      showToast('Please enter a valid product name and price.', 'error');
      return;
    }

    const discountPercent =
      origNum > priceNum ? Math.round(((origNum - priceNum) / origNum) * 100) : 0;

    const payload = {
      name: form.name.trim(),
      slug:
        editingProduct?.slug ||
        `${form.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`,
      gender: form.gender,
      category: form.category,
      categorySlug: form.categorySlug,
      price: priceNum,
      originalPrice: origNum,
      discountPercent,
      popularity: editingProduct?.popularity || 90,
      isNewArrival: form.isNewArrival,
      isBestSeller: editingProduct?.isBestSeller || false,
      isTrending: editingProduct?.isTrending || true,
      collection: editingProduct?.collection || 'monochrome-atelier',
      sku: editingProduct?.sku || `FH-${form.gender[0].toUpperCase()}-${Date.now().toString().slice(-4)}`,
      sizes: form.sizesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      colors: editingProduct?.colors || [{ name: 'Obsidian', hex: '#141414' }],
      images: [form.image.trim() || EMPTY_PRODUCT_FORM.image],
      description: form.description.trim() || 'Contemporary atelier piece.',
      fabric: form.fabric.trim(),
      fit: form.fit.trim(),
      stock: Number(form.stock) || 15,
    };

    if (editingProduct) {
      await updateProduct(editingProduct.id, payload);
      showToast(`Updated "${payload.name}".`);
    } else {
      await addProduct(payload);
      showToast(`Added "${payload.name}" to catalog.`);
    }
    setModalOpen(false);
  };

  const handleDeleteProduct = async (product) => {
    await deleteProduct(product.id);
    showToast(`Deleted "${product.name}".`);
  };

  return (
    <div className="container">
      <div style={{ paddingTop: '2.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span className="eyebrow">Atelier Operations</span>
          <h1 className="section-heading" style={{ marginTop: '0.35rem' }}>
            Admin Studio
          </h1>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={openAddModal}>
          <Plus size={15} /> Add New Product
        </button>
      </div>

      <div className="dashboard-layout">
        <aside className="dashboard-nav" aria-label="Admin sections">
          <button
            type="button"
            className={`dashboard-nav-btn ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <BarChart3 size={16} /> Overview &amp; KPIs
          </button>
          <button
            type="button"
            className={`dashboard-nav-btn ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            <ShoppingBag size={16} /> Products ({products.length})
          </button>
          <button
            type="button"
            className={`dashboard-nav-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            <Package size={16} /> Orders ({orders.length})
          </button>
          <button
            type="button"
            className={`dashboard-nav-btn ${activeTab === 'customers' ? 'active' : ''}`}
            onClick={() => setActiveTab('customers')}
          >
            <Users size={16} /> Customers ({customers.length})
          </button>
        </aside>

        <div>
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div>
              <div className="kpi-grid">
                <div className="kpi-card">
                  <span className="eyebrow">Total Sales</span>
                  <p className="font-serif" style={{ fontSize: '2.1rem', fontWeight: 600, marginTop: '0.35rem' }}>
                    ${stats.totalSales.toLocaleString()}
                  </p>
                </div>
                <div className="kpi-card">
                  <span className="eyebrow">Total Orders</span>
                  <p className="font-serif" style={{ fontSize: '2.1rem', fontWeight: 600, marginTop: '0.35rem' }}>
                    {stats.totalOrders}
                  </p>
                </div>
                <div className="kpi-card">
                  <span className="eyebrow">Total Customers</span>
                  <p className="font-serif" style={{ fontSize: '2.1rem', fontWeight: 600, marginTop: '0.35rem' }}>
                    {stats.totalCustomers}
                  </p>
                </div>
                <div className="kpi-card">
                  <span className="eyebrow">Catalog Pieces</span>
                  <p className="font-serif" style={{ fontSize: '2.1rem', fontWeight: 600, marginTop: '0.35rem' }}>
                    {stats.totalProducts}
                  </p>
                </div>
              </div>

              <h2 className="font-serif" style={{ fontSize: '1.6rem', marginBottom: '1rem' }}>
                Recent Orders
              </h2>
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Date</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 5).map((o) => (
                      <tr key={o.id}>
                        <td style={{ fontWeight: 600 }}>{o.id}</td>
                        <td>{o.customerName}</td>
                        <td>{new Date(o.date).toLocaleDateString()}</td>
                        <td>${o.total}</td>
                        <td>
                          <span className="badge badge-soft">{o.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PRODUCT MANAGEMENT */}
          {activeTab === 'products' && (
            <div>
              <h2 className="font-serif" style={{ fontSize: '1.75rem', marginBottom: '1.25rem' }}>
                Product Management
              </h2>
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Piece</th>
                      <th>Department</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <FashionImage
                              src={p.images?.[0]}
                              alt={p.name}
                              style={{ width: '40px', aspectRatio: '3/4', objectFit: 'cover' }}
                            />
                            <span style={{ fontWeight: 500 }}>{p.name}</span>
                          </div>
                        </td>
                        <td style={{ textTransform: 'capitalize' }}>{p.gender}</td>
                        <td>{p.category}</td>
                        <td>${p.price}</td>
                        <td>{p.stock}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => openEditModal(p)}
                              aria-label={`Edit ${p.name}`}
                            >
                              <Edit3 size={14} /> Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              style={{ color: 'var(--color-danger)' }}
                              onClick={() => handleDeleteProduct(p)}
                              aria-label={`Delete ${p.name}`}
                            >
                              <Trash2 size={14} /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ORDER MANAGEMENT */}
          {activeTab === 'orders' && (
            <div>
              <h2 className="font-serif" style={{ fontSize: '1.75rem', marginBottom: '1.25rem' }}>
                Order Management
              </h2>
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Payment</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td style={{ fontWeight: 600 }}>{o.id}</td>
                        <td>
                          <div>{o.customerName}</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--color-ink-muted)' }}>
                            {o.customerEmail}
                          </div>
                        </td>
                        <td>{o.paymentMethod}</td>
                        <td style={{ fontWeight: 600 }}>${o.total}</td>
                        <td>
                          <select
                            aria-label={`Order status for ${o.id}`}
                            className="form-select"
                            style={{ padding: '0.35rem 0.6rem', fontSize: '0.82rem', width: 'auto' }}
                            value={o.status}
                            onChange={async (e) => {
                              await updateOrderStatus(o.id, e.target.value);
                              showToast(`Order ${o.id} updated to ${e.target.value}.`);
                            }}
                          >
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Out for Delivery">Out for Delivery</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CUSTOMER MANAGEMENT */}
          {activeTab === 'customers' && (
            <div>
              <h2 className="font-serif" style={{ fontSize: '1.75rem', marginBottom: '1.25rem' }}>
                Customer Directory
              </h2>
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Joined</th>
                      <th>Orders</th>
                      <th>Total Spent</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((c) => (
                      <tr key={c.id}>
                        <td style={{ fontWeight: 600 }}>{c.name}</td>
                        <td>{c.email}</td>
                        <td>{c.phone}</td>
                        <td>{c.joinedAt}</td>
                        <td>{c.ordersCount}</td>
                        <td style={{ fontWeight: 600 }}>${c.totalSpent}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setModalOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="font-serif" style={{ fontSize: '1.65rem' }}>
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button type="button" className="icon-btn" onClick={() => setModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Product Name</label>
                <input
                  className="form-input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Department</label>
                <select
                  className="form-select"
                  value={form.gender}
                  onChange={(e) => {
                    const nextGender = e.target.value;
                    const firstCat = (nextGender === 'men' ? MEN_CATEGORIES : WOMEN_CATEGORIES)[0];
                    setForm({
                      ...form,
                      gender: nextGender,
                      category: firstCat.name,
                      categorySlug: firstCat.slug,
                    });
                  }}
                >
                  <option value="women">Women</option>
                  <option value="men">Men</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-select"
                  value={form.categorySlug}
                  onChange={(e) => {
                    const chosen = categoryOptions.find((c) => c.slug === e.target.value);
                    setForm({
                      ...form,
                      categorySlug: e.target.value,
                      category: chosen ? chosen.name : e.target.value,
                    });
                  }}
                >
                  {categoryOptions.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Sale Price ($)</label>
                <input
                  type="number"
                  className="form-input"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Original Price ($)</label>
                <input
                  type="number"
                  className="form-input"
                  value={form.originalPrice}
                  onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Sizes (comma separated)</label>
                <input
                  className="form-input"
                  value={form.sizesText}
                  onChange={(e) => setForm({ ...form, sizesText: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Stock Quantity</label>
                <input
                  type="number"
                  className="form-input"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Image URL</label>
                <input
                  className="form-input"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Description</label>
                <textarea
                  rows={3}
                  className="form-textarea"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
