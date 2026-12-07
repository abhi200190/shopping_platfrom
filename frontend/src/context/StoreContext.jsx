import { createContext, useContext } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { INITIAL_PRODUCTS } from '../data/products';
import { INITIAL_CUSTOMERS, INITIAL_ORDERS } from '../data/mockData';
import { productService } from '../services/productService';
import { orderService } from '../services/orderService';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [products, setProducts] = useLocalStorage('fh_products_v1', INITIAL_PRODUCTS);
  const [orders, setOrders] = useLocalStorage('fh_orders_v1', INITIAL_ORDERS);
  const [customers, setCustomers] = useLocalStorage(
    'fh_customers_v1',
    INITIAL_CUSTOMERS
  );

  // Product Management (Admin + Storefront)
  const addProduct = async (productPayload) => {
    const created = await productService.createProduct(productPayload);
    setProducts((prev) => [created, ...prev]);
    return created;
  };

  const updateProduct = async (id, productPayload) => {
    const updated = await productService.updateProduct(id, productPayload);
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...updated } : p)));
    return updated;
  };

  const deleteProduct = async (id) => {
    await productService.deleteProduct(id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  // Order Management (Checkout + User Tracking + Admin)
  const placeOrder = async (orderPayload) => {
    const createdOrder = await orderService.createOrder(orderPayload);
    setOrders((prev) => [createdOrder, ...prev]);

    setCustomers((prev) => {
      const existing = prev.find(
        (c) => c.email.toLowerCase() === createdOrder.customerEmail.toLowerCase()
      );
      if (existing) {
        return prev.map((c) =>
          c.id === existing.id
            ? {
                ...c,
                ordersCount: c.ordersCount + 1,
                totalSpent: c.totalSpent + createdOrder.total,
              }
            : c
        );
      }
      return [
        {
          id: `cust-${Date.now()}`,
          name: createdOrder.customerName,
          email: createdOrder.customerEmail,
          phone: createdOrder.shippingAddress?.phone || '—',
          role: 'customer',
          joinedAt: new Date().toISOString().slice(0, 10),
          ordersCount: 1,
          totalSpent: createdOrder.total,
        },
        ...prev,
      ];
    });

    return createdOrder;
  };

  const updateOrderStatus = async (orderId, nextStatus) => {
    await orderService.updateOrderStatus(orderId, nextStatus);
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        orders,
        customers,
        addProduct,
        updateProduct,
        deleteProduct,
        placeOrder,
        updateOrderStatus,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
