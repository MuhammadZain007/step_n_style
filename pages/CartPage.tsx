import React from 'react';
import { useCart } from '../context/CartContext';
import { useApp } from '../context/AppContext';
import { Link } from 'react-router-dom';
import AnimatedPage from '../components/AnimatedPage';

const CartPage: React.FC = () => {
  const { cartItems, removeFromCart, updateQuantity, totalPrice, clearCart } = useCart();
  const { siteSettings } = useApp();
  const shippingFee = siteSettings.shippingFee || 0;
  const finalTotal = totalPrice + shippingFee;

  return (
    <AnimatedPage>
      <div className="container mx-auto px-6 py-12">
        <h1 className="text-4xl font-extrabold text-center text-brand-secondary tracking-tight mb-10">Your Shopping Cart</h1>
        {cartItems.length === 0 ? (
          <div className="text-center text-gray-400">
            <p className="text-xl mb-4">Your cart is empty.</p>
            <Link to="/products" className="bg-brand-accent hover:bg-brand-accent-dark text-white font-bold py-3 px-6 rounded-lg transition-colors">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-6">
              {cartItems.map(item => (
                <div key={`${item.id}-${item.selectedSize}`} className="flex items-center bg-gray-900 p-4 rounded-lg shadow-md border border-gray-800">
                  <img src={item.imageUrl} alt={item.name} className="w-24 h-24 object-cover rounded-md mr-6" />
                  <div className="flex-grow">
                    <h2 className="text-lg font-bold text-brand-secondary">{item.name}</h2>
                    <p className="text-gray-400">Size: {item.selectedSize}</p>
                    <p className="text-brand-accent font-semibold mt-1">${item.price.toFixed(2)}</p>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center border border-gray-700 rounded-md bg-gray-800">
                      <button onClick={() => updateQuantity(item.id, item.selectedSize, item.quantity - 1)} className="px-3 py-1 text-lg font-semibold">-</button>
                      <span className="px-3 py-1 text-lg">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.selectedSize, item.quantity + 1)} className="px-3 py-1 text-lg font-semibold">+</button>
                    </div>
                    <button onClick={() => removeFromCart(item.id, item.selectedSize)} className="text-gray-500 hover:text-red-500 transition-colors">
                      <i data-lucide="trash-2" className="w-5 h-5"></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-gray-900 p-6 rounded-lg shadow-md border border-gray-800 self-start">
              <h2 className="text-2xl font-bold mb-6 border-b border-gray-700 pb-4">Order Summary</h2>
              <div className="flex justify-between mb-2 text-gray-300">
                <span>Subtotal</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between mb-4 text-gray-300">
                <span>Shipping</span>
                <span>${shippingFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-xl border-t border-gray-700 pt-4 mt-4">
                <span>Total</span>
                <span>${finalTotal.toFixed(2)}</span>
              </div>
              <Link to="/checkout" className="w-full mt-6 bg-brand-accent hover:bg-brand-accent-dark text-white font-bold py-3 px-6 rounded-lg transition-colors block text-center">
                Proceed to Checkout
              </Link>
              <button onClick={clearCart} className="w-full mt-4 bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm">
                Clear Cart
              </button>
            </div>
          </div>
        )}
      </div>
    </AnimatedPage>
  );
};

export default CartPage;