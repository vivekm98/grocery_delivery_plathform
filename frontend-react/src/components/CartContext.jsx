import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import axiosInstance from "./axiosInstance";
import { AuthContext } from "./AuthProvider";

const CartContext = createContext({
  cartCount: 0,
  refreshCartCount: () => {},
});

export const CartProvider = ({ children }) => {
  const { isLoggedIn } = useContext(AuthContext);
  const [cartCount, setCartCount] = useState(0);

  const refreshCartCount = useCallback(async () => {
    if (!isLoggedIn) {
      setCartCount(0);
      return;
    }
    try {
      const res = await axiosInstance.get("/cart/");
      const items = res.data.items || res.data || [];
      const totalQty = items.reduce((sum, item) => sum + (item.quantity || 1), 0);
      setCartCount(totalQty);
    } catch {
      setCartCount(0);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    refreshCartCount();
  }, [refreshCartCount]);

  return (
    <CartContext.Provider value={{ cartCount, refreshCartCount }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
