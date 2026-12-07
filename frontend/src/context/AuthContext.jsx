import { createContext, useContext } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { userService } from '../services/userService';
import { INITIAL_ADDRESSES } from '../data/mockData';

const AuthContext = createContext(null);

const DEFAULT_PROFILE = {
  id: 'cust-1',
  name: 'Aarav Mehta',
  email: 'aarav.mehta@example.com',
  phone: '+1 555-234-8910',
  role: 'customer',
};

export function AuthProvider({ children }) {
  const [user, setUser] = useLocalStorage('fh_user_profile_v2', DEFAULT_PROFILE);
  const [addresses, setAddresses] = useLocalStorage(
    'fh_saved_addresses',
    INITIAL_ADDRESSES
  );

  const updateProfile = async (updates) => {
    const updated = { ...user, ...updates };
    await userService.updateProfile(updated);
    setUser(updated);
    return updated;
  };

  const addOrUpdateAddress = async (address) => {
    const saved = await userService.saveAddress(address);
    setAddresses((prev) => {
      const normalized = saved.isDefault
        ? prev.map((a) => ({ ...a, isDefault: false }))
        : prev;
      const exists = normalized.some((a) => a.id === saved.id);
      if (exists) {
        return normalized.map((a) => (a.id === saved.id ? saved : a));
      }
      return [...normalized, saved];
    });
    return saved;
  };

  const removeAddress = async (addressId) => {
    await userService.deleteAddress(addressId);
    setAddresses((prev) => prev.filter((a) => a.id !== addressId));
  };

  const setDefaultAddress = (addressId) => {
    setAddresses((prev) =>
      prev.map((a) => ({ ...a, isDefault: a.id === addressId }))
    );
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        addresses,
        updateProfile,
        addOrUpdateAddress,
        removeAddress,
        setDefaultAddress,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
