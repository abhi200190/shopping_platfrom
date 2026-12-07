import { apiRequest, USE_MOCK_API } from './apiClient';
import { INITIAL_ORDERS } from '../data/mockData';

export const orderService = {
  async getOrders() {
    if (USE_MOCK_API) return INITIAL_ORDERS;
    return apiRequest('/orders');
  },

  async getOrderById(orderId) {
    if (USE_MOCK_API) {
      return INITIAL_ORDERS.find((o) => o.id === orderId) || null;
    }
    return apiRequest(`/orders/${orderId}`);
  },

  async createOrder(orderPayload) {
    if (USE_MOCK_API) {
      return {
        ...orderPayload,
        id: `FH-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        trackingNumber: `FX${Math.floor(10000000 + Math.random() * 89999999)}IN`,
        date: new Date().toISOString(),
        status: 'Processing',
      };
    }
    return apiRequest('/orders', { method: 'POST', body: orderPayload });
  },

  async updateOrderStatus(orderId, status) {
    if (USE_MOCK_API) return { id: orderId, status };
    return apiRequest(`/orders/${orderId}/status`, {
      method: 'PATCH',
      body: { status },
    });
  },
};
