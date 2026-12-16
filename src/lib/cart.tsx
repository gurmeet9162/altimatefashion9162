import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { CartItem, Product } from '@/lib/types';

interface CartContextValue {
  items: CartItem[];
  count: number;
  total: number;
  addToCart: (product: Product, size: string) => void;
  removeFromCart: (productId: string, size: string) => void;
  updateQuantity: (productId: string, size: string, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    const total = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

    function addToCart(product: Product, size: string) {
      setItems(prev => {
        const existing = prev.find(i => i.product.id === product.id && i.size === size);
        if (existing) {
          return prev.map(i =>
            i.product.id === product.id && i.size === size
              ? { ...i, quantity: i.quantity + 1 }
              : i
          );
        }
        return [...prev, { product, size, quantity: 1 }];
      });
    }

    function removeFromCart(productId: string, size: string) {
      setItems(prev => prev.filter(i => !(i.product.id === productId && i.size === size)));
    }

    function updateQuantity(productId: string, size: string, quantity: number) {
      setItems(prev =>
        quantity <= 0
          ? prev.filter(i => !(i.product.id === productId && i.size === size))
          : prev.map(i =>
              i.product.id === productId && i.size === size ? { ...i, quantity } : i
            )
      );
    }

    function clearCart() {
      setItems([]);
    }

    return { items, count, total, addToCart, removeFromCart, updateQuantity, clearCart };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
