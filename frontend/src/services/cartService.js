import { apiRequest, USE_MOCK_API } from './apiClient';

export const cartService = {
  async getCart() {
    if (USE_MOCK_API) {
      return null; // Managed via localStorage in CartContext during mock mode
    }
    return apiRequest('/cart');
  },

  async syncCart(items) {
    if (USE_MOCK_API) {
      return { items };
    }
    return apiRequest('/cart/sync', { method: 'PUT', body: { items } });
  },

  async addItem(item) {
    if (USE_MOCK_API) return item;
    return apiRequest('/cart/items', { method: 'POST', body: item });
  },

  async updateItemQuantity(itemKey, quantity) {
    if (USE_MOCK_API) return { itemKey, quantity };
    return apiRequest(`/cart/items/${encodeURIComponent(itemKey)}`, {
      method: 'PATCH',
      body: { quantity },
    });
  },

  async removeItem(itemKey) {
    if (USE_MOCK_API) return { removed: itemKey };
    return apiRequest(`/cart/items/${encodeURIComponent(itemKey)}`, {
      method: 'DELETE',
    });
  },
};
