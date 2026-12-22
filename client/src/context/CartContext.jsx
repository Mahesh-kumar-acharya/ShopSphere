import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "shopsphere-cart";

// Load persisted cart once. Items: { id, name, price, image, stock, quantity }
function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((i) => i && i.id && i.quantity > 0)
      : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable */
    }
  }, [items]);

  const addItem = (product, quantity = 1) => {
    const available = Math.max(
      0,
      product.availableStock ?? product.stock - product.reservedStock,
    );
    if (available <= 0)
      return { ok: false, error: "This product is out of stock." };

    const existing = items.find((i) => i.id === product._id);
    const current = existing ? existing.quantity : 0;
    if (current + quantity > available) {
      const canAdd = available - current;
      if (canAdd <= 0)
        return {
          ok: false,
          error: `Only ${available} in stock — all already in your cart.`,
        };
      setItems((prev) =>
        prev.map((i) =>
          i.id === product._id ? { ...i, quantity: available } : i,
        ),
      );
      return {
        ok: true,
        warning: `Stock limit reached — cart updated to ${available}.`,
      };
    }

    if (existing) {
      setItems((prev) =>
        prev.map((i) =>
          i.id === product._id ? { ...i, quantity: i.quantity + quantity } : i,
        ),
      );
    } else {
      setItems((prev) => [
        ...prev,
        {
          id: product._id,
          name: product.name,
          price: Number(product.price),
          image: product.images?.[0] || null,
          stock: available,
          quantity,
        },
      ]);
    }
    return { ok: true };
  };

  const updateQuantity = (id, quantity) => {
    setItems((prev) =>
      prev
        .map((i) =>
          i.id === id
            ? {
                ...i,
                quantity: Math.min(i.stock, Math.max(1, Number(quantity) || 1)),
              }
            : i,
        )
        .filter((i) => i.quantity > 0),
    );
  };

  const increase = (id) =>
    setItems((prev) =>
      prev.map((i) =>
        i.id === id && i.quantity < i.stock
          ? { ...i, quantity: i.quantity + 1 }
          : i,
      ),
    );

  const decrease = (id) =>
    setItems((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, quantity: i.quantity - 1 } : i))
        .filter((i) => i.quantity > 0),
    );

  const removeItem = (id) =>
    setItems((prev) => prev.filter((i) => i.id !== id));
  const clearCart = () => setItems([]);

  const totalItems = useMemo(
    () => items.reduce((s, i) => s + i.quantity, 0),
    [items],
  );
  const totalValue = useMemo(
    () => items.reduce((s, i) => s + i.price * i.quantity, 0),
    [items],
  );

  const quantityOf = (id) => items.find((i) => i.id === id)?.quantity || 0;

  const value = {
    items,
    addItem,
    updateQuantity,
    increase,
    decrease,
    removeItem,
    clearCart,
    totalItems,
    totalValue,
    quantityOf,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
