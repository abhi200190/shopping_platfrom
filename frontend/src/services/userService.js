import { apiRequest, USE_MOCK_API } from './apiClient';
import { INITIAL_ADDRESSES, INITIAL_CUSTOMERS } from '../data/mockData';

export const userService = {
  async getProfile() {
    if (USE_MOCK_API) return null;
    return apiRequest('/users/me');
  },

  async updateProfile(profileData) {
    if (USE_MOCK_API) return profileData;
    return apiRequest('/users/me', { method: 'PUT', body: profileData });
  },

  async getAddresses() {
    if (USE_MOCK_API) return INITIAL_ADDRESSES;
    return apiRequest('/users/me/addresses');
  },

  async saveAddress(address) {
    if (USE_MOCK_API) {
      return { ...address, id: address.id || `addr-${Date.now()}` };
    }
    return apiRequest('/users/me/addresses', { method: 'POST', body: address });
  },

  async deleteAddress(addressId) {
    if (USE_MOCK_API) return { deleted: addressId };
    return apiRequest(`/users/me/addresses/${addressId}`, { method: 'DELETE' });
  },

  async getCustomers() {
    if (USE_MOCK_API) return INITIAL_CUSTOMERS;
    return apiRequest('/admin/customers');
  },
};
