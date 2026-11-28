
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { useAuth } from "./AuthContext";
import {
  getCart,
  addToCart,
  updateCartQuantity,
  removeCartItem,
  clearCart,
} from "../api/cartApi";

import type { CartItem } from "../types/cart";

interface CartContextType {
  cartItems: CartItem[];
  cartCount: number;
  cartTotal: number;
  loading: boolean;
  refreshCart: () => Promise<void>;
  addItem: (productId: number, quantity?: number) => Promise<void>;
  updateItemQuantity: (cartItemId: number, quantity: number) => Promise<void>;
  removeItem: (cartItemId: number) => Promise<void>;
  emptyCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCartItems([]);
      return;
    }

    setLoading(true);

    try {
      const items = await getCart();
      setCartItems(items);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshCart().catch(console.error);
    } else {
      setCartItems([]);
    }
  }, [isAuthenticated, refreshCart]);

  const addItem = async (productId: number, quantity = 1) => {
    const updatedItem = await addToCart({ productId, quantity });

    setCartItems((previous) => {
      const exists = previous.some(
        (item) => item.cartItemId === updatedItem.cartItemId
      );

      if (exists) {
        return previous.map((item) =>
          item.cartItemId === updatedItem.cartItemId
            ? updatedItem
            : item
        );
      }

      return [...previous, updatedItem];
    });
  };

  const updateItemQuantity = async (
    cartItemId: number,
    quantity: number
  ) => {
    const updatedItem = await updateCartQuantity(cartItemId, quantity);

    setCartItems((previous) =>
      previous.map((item) =>
        item.cartItemId === cartItemId ? updatedItem : item
      )
    );
  };

  const removeItem = async (cartItemId: number) => {
    await removeCartItem(cartItemId);

    setCartItems((previous) =>
      previous.filter((item) => item.cartItemId !== cartItemId)
    );
  };

  const emptyCart = async () => {
    await clearCart();
    setCartItems([]);
  };

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cartItems.reduce(
    (total, item) => total + Number(item.totalPrice),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartTotal,
        loading,
        refreshCart,
        addItem,
        updateItemQuantity,
        removeItem,
        emptyCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
