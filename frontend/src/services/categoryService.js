import { apiRequest, USE_MOCK_API } from './apiClient';
import {
  EDITORIAL_COLLECTIONS,
  MEN_CATEGORIES,
  WOMEN_CATEGORIES,
} from '../data/categories';

export const categoryService = {
  async getCategories(gender) {
    if (USE_MOCK_API) {
      if (gender === 'men') return MEN_CATEGORIES;
      if (gender === 'women') return WOMEN_CATEGORIES;
      return { men: MEN_CATEGORIES, women: WOMEN_CATEGORIES };
    }
    return apiRequest(`/categories${gender ? `?gender=${gender}` : ''}`);
  },

  async getCollections() {
    if (USE_MOCK_API) {
      return EDITORIAL_COLLECTIONS;
    }
    return apiRequest('/collections');
  },
};
