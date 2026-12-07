import { apiRequest, USE_MOCK_API } from './apiClient';
import { INITIAL_PRODUCTS } from '../data/products';

export const productService = {
  async getProducts(params = {}) {
    if (USE_MOCK_API) {
      return INITIAL_PRODUCTS;
    }
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/products${query ? `?${query}` : ''}`);
  },

  async getProductBySlug(slug) {
    if (USE_MOCK_API) {
      return INITIAL_PRODUCTS.find((p) => p.slug === slug || p.id === slug) || null;
    }
    return apiRequest(`/products/${slug}`);
  },

  async createProduct(payload) {
    if (USE_MOCK_API) {
      return { ...payload, id: `fh-custom-${Date.now()}` };
    }
    return apiRequest('/products', { method: 'POST', body: payload });
  },

  async updateProduct(id, payload) {
    if (USE_MOCK_API) {
      return { ...payload, id };
    }
    return apiRequest(`/products/${id}`, { method: 'PUT', body: payload });
  },

  async deleteProduct(id) {
    if (USE_MOCK_API) {
      return { deleted: true, id };
    }
    return apiRequest(`/products/${id}`, { method: 'DELETE' });
  },
};
