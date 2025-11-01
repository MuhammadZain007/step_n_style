import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { initialProducts } from '../constants';
import type { Product, NewReview, Review, Order, CartItem, SiteSettings, PaymentMethod } from '../types';

// Helper to safely get and parse from localStorage
const getInitialState = <T,>(key: string, defaultValue: T): T => {
    try {
        const storedValue = window.localStorage.getItem(key);
        if (storedValue) {
            const parsed = JSON.parse(storedValue);
            // Basic check to ensure it's not empty/malformed
            if(Array.isArray(parsed) && parsed.length === 0 && Array.isArray(defaultValue) && defaultValue.length > 0) {
                return defaultValue;
            }
            if (typeof parsed === typeof defaultValue && parsed !== null) {
                return parsed as T;
            }
        }
    } catch (error) {
        console.error(`Failed to parse ${key} from localStorage`, error);
    }
    return defaultValue;
}


interface AppContextType {
  products: Product[];
  orders: Order[];
  siteSettings: SiteSettings;
  paymentMethods: PaymentMethod[];
  addReview: (productId: string, review: NewReview) => void;
  updateProduct: (updatedProduct: Product) => void;
  addProduct: (newProduct: Omit<Product, 'id' | 'reviews'>) => void;
  deleteProduct: (productId: string) => void;
  addOrder: (orderData: Omit<Order, 'id' | 'date' | 'status'>) => void;
  confirmOrder: (orderId: string) => void;
  updateSiteSettings: (newSettings: SiteSettings) => void;
  addPaymentMethod: (method: Omit<PaymentMethod, 'id'>) => void;
  updatePaymentMethod: (updatedMethod: PaymentMethod) => void;
  deletePaymentMethod: (methodId: string) => void;
  decrementStock: (items: CartItem[]) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

const PRODUCTS_KEY = 'stepnstyle_products';
const ORDERS_KEY = 'stepnstyle_orders';
const SETTINGS_KEY = 'stepnstyle_siteSettings';
const PAYMENTS_KEY = 'stepnstyle_paymentMethods';

const initialSettings: SiteSettings = {
    facebookUrl: '#',
    twitterUrl: '#',
    instagramUrl: '#',
    phone1: '+923404708513',
    phone2: '+923202377800',
    shippingFee: 15.00
};

const initialPaymentMethods: PaymentMethod[] = [
    { id: 'pm_bank_1', name: 'Bank Transfer', accountName: 'Step N Style', accountNumber: '0123-4567890123', enabled: true },
    { id: 'pm_ep_1', name: 'EasyPaisa', accountName: 'Admin SNS', accountNumber: '0300-1234567', enabled: true },
];

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => getInitialState(PRODUCTS_KEY, initialProducts));
  const [orders, setOrders] = useState<Order[]>(() => getInitialState(ORDERS_KEY, []));
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(() => getInitialState(SETTINGS_KEY, initialSettings));
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(() => getInitialState(PAYMENTS_KEY, initialPaymentMethods));


  useEffect(() => { window.localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products)); }, [products]);
  useEffect(() => { window.localStorage.setItem(ORDERS_KEY, JSON.stringify(orders)); }, [orders]);
  useEffect(() => { window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(siteSettings)); }, [siteSettings]);
  useEffect(() => { window.localStorage.setItem(PAYMENTS_KEY, JSON.stringify(paymentMethods)); }, [paymentMethods]);

  const addReview = (productId: string, reviewData: NewReview) => {
    const newReview: Review = { ...reviewData, id: `r${Date.now()}`, date: new Date().toISOString() };
    setProducts(p => p.map(prod => prod.id === productId ? { ...prod, reviews: [...prod.reviews, newReview] } : prod));
  };
  
  const updateProduct = (updatedProduct: Product) => {
    setProducts(p => p.map(prod => prod.id === updatedProduct.id ? updatedProduct : prod));
  };
  
  const addProduct = (data: Omit<Product, 'id' | 'reviews'>) => {
    const newProduct: Product = { ...data, id: `p${Date.now()}`, reviews: [] };
    setProducts(p => [newProduct, ...p]);
  };
  
  const deleteProduct = (productId: string) => {
    setProducts(p => p.filter(prod => prod.id !== productId));
  };

  const decrementStock = (items: CartItem[]) => {
    setProducts(prevProducts => {
        const productsCopy = [...prevProducts];
        items.forEach(item => {
            const productIndex = productsCopy.findIndex(p => p.id === item.id);
            if (productIndex !== -1) {
                productsCopy[productIndex].stock -= item.quantity;
            }
        });
        return productsCopy;
    });
  };

  const addOrder = (orderData: Omit<Order, 'id' | 'date' | 'status'>) => {
    const newOrder: Order = {
        ...orderData,
        id: `ord_${Date.now()}`,
        date: new Date().toISOString(),
        status: 'Pending'
    };
    setOrders(prev => [newOrder, ...prev]);
    decrementStock(orderData.items);
  };

  const confirmOrder = (orderId: string) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'Confirmed' } : o));
  };
  
  const updateSiteSettings = (newSettings: SiteSettings) => {
    setSiteSettings(newSettings);
  };
  
  const addPaymentMethod = (methodData: Omit<PaymentMethod, 'id'>) => {
    const newMethod: PaymentMethod = { ...methodData, id: `pm_${Date.now()}` };
    setPaymentMethods(prev => [...prev, newMethod]);
  };
  
  const updatePaymentMethod = (updatedMethod: PaymentMethod) => {
    setPaymentMethods(prev => prev.map(m => m.id === updatedMethod.id ? updatedMethod : m));
  };

  const deletePaymentMethod = (methodId: string) => {
    setPaymentMethods(prev => prev.filter(m => m.id !== methodId));
  };

  const value = { products, orders, siteSettings, paymentMethods, addReview, updateProduct, addProduct, deleteProduct, addOrder, confirmOrder, updateSiteSettings, addPaymentMethod, updatePaymentMethod, deletePaymentMethod, decrementStock };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};