import { createContext, useContext, useMemo, useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { cartService } from '../services/cartService';

const CartContext = createContext(null);

const FREE_SHIPPING_THRESHOLD = 150;
const STANDARD_DELIVERY_FEE = 14;

export function CartProvider({ children }) {
  const [items, setItems] = useLocalStorage('fh_cart_v1', []);
  const [promoCode, setPromoCode] = useLocalStorage('fh_promo_v1', '');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const addToCart = (product, { size, color, quantity = 1 }) => {
    const selectedSize = size || product.sizes?.[0] || 'One Size';
    const selectedColor = color || product.colors?.[0]?.name || 'Default';
    const itemKey = `${product.id}__${selectedSize}__${selectedColor}`;

    setItems((prev) => {
      const existing = prev.find((i) => i.itemKey === itemKey);
      if (existing) {
        return prev.map((i) =>
          i.itemKey === itemKey
            ? { ...i, quantity: Math.min(10, i.quantity + quantity) }
            : i
        );
      }
      return [
        ...prev,
        {
          itemKey,
          productId: product.id,
          slug: product.slug,
          name: product.name,
          category: product.category,
          price: product.price,
          originalPrice: product.originalPrice,
          image: product.images?.[0],
          size: selectedSize,
          color: selectedColor,
          quantity,
        },
      ];
    });

    cartService.addItem({ productId: product.id, size: selectedSize, color: selectedColor, quantity });
  };

  const updateQuantity = (itemKey, nextQty) => {
    if (nextQty <= 0) {
      removeFromCart(itemKey);
      return;
    }
    const clamped = Math.min(10, nextQty);
    setItems((prev) =>
      prev.map((i) => (i.itemKey === itemKey ? { ...i, quantity: clamped } : i))
    );
    cartService.updateItemQuantity(itemKey, clamped);
  };

  const removeFromCart = (itemKey) => {
    setItems((prev) => prev.filter((i) => i.itemKey !== itemKey));
    cartService.removeItem(itemKey);
  };

  const clearCart = () => {
    setItems([]);
    setPromoCode('');
  };

  const applyPromoCode = (code) => {
    const cleaned = code.trim().toUpperCase();
    if (cleaned === 'LUXE10' || cleaned === 'WELCOME15') {
      setPromoCode(cleaned);
      return { ok: true, code: cleaned };
    }
    return { ok: false, message: 'Invalid promo code. Try LUXE10 or WELCOME15.' };
  };

  const totals = useMemo(() => {
    const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);
    const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const deliveryCharge =
      subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;

    let discountRate = 0;
    if (promoCode === 'LUXE10') discountRate = 0.1;
    if (promoCode === 'WELCOME15') discountRate = 0.15;

    const discount = Math.round(subtotal * discountRate);
    const total = Math.max(0, subtotal - discount + deliveryCharge);

    return {
      itemCount,
      subtotal,
      deliveryCharge,
      discount,
      total,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
      remainingForFreeShipping: Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal),
    };
  }, [items, promoCode]);

  return (
    <CartContext.Provider
      value={{
        items,
        promoCode,
        setPromoCode,
        applyPromoCode,
        isDrawerOpen,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        ...totals,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
