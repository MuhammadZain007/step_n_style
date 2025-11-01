import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
// FIX: Added .ts extension to fix module resolution issue.
import type { CartItem, Product } from '../types.ts';
import { useApp } from './AppContext';

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: Product, size: number, quantity: number) => boolean;
  removeFromCart: (productId: string, size: number) => void;
  updateQuantity: (productId: string, size: number, newQuantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  totalPrice: number;
  itemAdded: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

const CART_STORAGE_KEY = 'stepnstyle_cart';

const getInitialCart = (): CartItem[] => {
    try {
        const storedCart = window.localStorage.getItem(CART_STORAGE_KEY);
        return storedCart ? JSON.parse(storedCart) : [];
    } catch (error) {
        console.error("Failed to parse cart from localStorage", error);
        return [];
    }
}

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>(getInitialCart);
  const [itemAdded, setItemAdded] = useState(false);
  const { products } = useApp();
  
  useEffect(() => {
    try {
        window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch (error) {
        console.error("Failed to save cart to localStorage", error);
    }
  }, [cartItems]);

  const addToCart = (product: Product, selectedSize: number, quantity: number): boolean => {
    const productInStock = products.find(p => p.id === product.id);
    if (!productInStock || productInStock.stock < quantity) return false;

    setCartItems(prevItems => {
      const existingItem = prevItems.find(
        item => item.id === product.id && item.selectedSize === selectedSize
      );

      if (existingItem) {
        const newQuantity = existingItem.quantity + quantity;
        if (productInStock.stock < newQuantity) return prevItems; // Don't update if it exceeds stock
        return prevItems.map(item =>
          item.id === product.id && item.selectedSize === selectedSize
            ? { ...item, quantity: newQuantity }
            : item
        );
      } else {
        return [...prevItems, { ...product, selectedSize, quantity }];
      }
    });
    setItemAdded(true);
    setTimeout(() => setItemAdded(false), 500); // Reset animation trigger
    return true;
  };

  const removeFromCart = (productId: string, size: number) => {
    setCartItems(prevItems => prevItems.filter(item => !(item.id === productId && item.selectedSize === size)));
  };

  const updateQuantity = (productId: string, size: number, newQuantity: number) => {
    const productInStock = products.find(p => p.id === productId);
    if (!productInStock) return;

    if (newQuantity <= 0) {
      removeFromCart(productId, size);
    } else {
      const cappedQuantity = Math.min(newQuantity, productInStock.stock);
      setCartItems(prevItems =>
        prevItems.map(item =>
          item.id === productId && item.selectedSize === size
            ? { ...item, quantity: cappedQuantity }
            : item
        )
      );
    }
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const totalPrice = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    cartCount,
    totalPrice,
    itemAdded,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};