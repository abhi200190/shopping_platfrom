import { apiRequest, tokenStorage, USE_MOCK_API } from './apiClient';

export const authService = {
  async login({ email, password }) {
    if (USE_MOCK_API) {
      const normalized = email.trim().toLowerCase();
      const isAdmin = normalized === 'admin@fashionhub.com';
      const mockToken = `mock-jwt-${Date.now()}`;
      const user = {
        id: isAdmin ? 'admin-1' : 'cust-1',
        name: isAdmin ? 'Victoria Laurent (Admin)' : 'Aarav Mehta',
        email: normalized,
        phone: '+1 555-234-8910',
        role: isAdmin ? 'admin' : 'customer',
      };
      tokenStorage.set(mockToken);
      return { access_token: mockToken, token_type: 'bearer', user };
    }
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password },
      skipAuth: true,
    });
    if (data?.access_token) tokenStorage.set(data.access_token);
    return data;
  },

  async register({ name, email, password, phone = '' }) {
    if (USE_MOCK_API) {
      const mockToken = `mock-jwt-${Date.now()}`;
      const user = {
        id: `cust-${Date.now()}`,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone,
        role: 'customer',
      };
      tokenStorage.set(mockToken);
      return { access_token: mockToken, token_type: 'bearer', user };
    }
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: { name, email, password, phone },
      skipAuth: true,
    });
    if (data?.access_token) tokenStorage.set(data.access_token);
    return data;
  },

  async forgotPassword(email) {
    if (USE_MOCK_API) {
      return {
        message: `Password reset instructions dispatched to ${email}.`,
      };
    }
    return apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: { email },
      skipAuth: true,
    });
  },

  async logout() {
    if (!USE_MOCK_API) {
      try {
        await apiRequest('/auth/logout', { method: 'POST' });
      } catch {
        // Proceed with local token cleanup
      }
    }
    tokenStorage.set(null);
  },
};
