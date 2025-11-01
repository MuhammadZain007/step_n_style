import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import AnimatedPage from '../components/AnimatedPage';

const CheckoutPage: React.FC = () => {
  const { cartItems, totalPrice, clearCart } = useCart();
  const { siteSettings, paymentMethods, addOrder } = useApp();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [shippingInfo, setShippingInfo] = useState({
    firstName: '', lastName: '', email: user?.email || '', address: '', city: '', state: '', zip: ''
  });
  const [paymentMethod, setPaymentMethod] = useState('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState({ accountNumber: '' });

  const [isProcessing, setIsProcessing] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  const shippingFee = siteSettings.shippingFee || 0;
  const finalTotal = totalPrice + shippingFee;
  const enabledPaymentMethods = paymentMethods.filter(pm => pm.enabled);

  const handleShippingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setShippingInfo({ ...shippingInfo, [e.target.name]: e.target.value });
  };
  
  const handlePaymentDetailsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPaymentDetails({ ...paymentDetails, [e.target.name]: e.target.value });
  };
  
  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentMethod === 'cod') {
        processOrder();
    } else if (paymentMethod) {
        setShowPaymentModal(true);
    } else {
        alert("Please select a payment method.");
    }
  };
  
  const handlePayNow = (e: React.FormEvent) => {
    e.preventDefault();
    setShowPaymentModal(false);
    processOrder();
  };

  const processOrder = () => {
    setIsProcessing(true);
    setTimeout(() => {
      if(user) {
        addOrder({
            customerEmail: user.email,
            items: cartItems,
            totalPrice: finalTotal,
            shippingFee,
            paymentMethod: paymentMethod === 'cod' ? 'Cash on Delivery' : paymentMethods.find(p=>p.id === paymentMethod)?.name || 'Online',
            shippingInfo
        });
      }
      setIsProcessing(false);
      setOrderPlaced(true);
      clearCart();
    }, 2500);
  };

  if (orderPlaced) {
    return (
      <AnimatedPage>
        <div className="container mx-auto px-6 py-20 text-center">
          <i data-lucide="check-circle" className="w-24 h-24 text-green-500 mx-auto mb-6"></i>
          <h1 className="text-4xl font-extrabold text-brand-secondary mb-4">Thank You for Your Order!</h1>
          <p className="text-lg text-gray-400 mb-8">Your order has been placed successfully and is on its way.</p>
          <button onClick={() => navigate('/products')} className="bg-brand-accent hover:bg-brand-accent-dark text-white font-bold py-3 px-8 rounded-lg transition-colors">
            Continue Shopping
          </button>
        </div>
      </AnimatedPage>
    );
  }
  
  if (cartItems.length === 0 && !isProcessing) {
     return (
        <AnimatedPage>
            <div className="container mx-auto px-6 py-20 text-center">
                <h1 className="text-3xl font-bold">Your cart is empty.</h1>
                <button onClick={() => navigate('/products')} className="mt-6 bg-brand-accent hover:bg-brand-accent-dark text-white font-bold py-2 px-6 rounded-lg">
                    Back to Shop
                </button>
            </div>
        </AnimatedPage>
    );
  }

  const inputClasses = "w-full p-3 border border-gray-700 rounded-md bg-gray-800 text-white focus:ring-brand-accent focus:border-brand-accent";

  return (
    <AnimatedPage>
      <div className="container mx-auto px-6 py-12">
        <h1 className="text-4xl font-extrabold text-center text-brand-secondary tracking-tight mb-10">Checkout</h1>
        <form onSubmit={handlePlaceOrder}>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          <div className="lg:col-span-3 bg-gray-900 p-8 rounded-lg shadow-md border border-gray-800 space-y-8">
            <div>
              <h2 className="text-2xl font-bold mb-6">Shipping Information</h2>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <input type="text" name="firstName" placeholder="First Name" required className={inputClasses} value={shippingInfo.firstName} onChange={handleShippingChange} />
                  <input type="text" name="lastName" placeholder="Last Name" required className={inputClasses} value={shippingInfo.lastName} onChange={handleShippingChange} />
                </div>
                <input type="email" name="email" placeholder="Email Address" required className={inputClasses} value={shippingInfo.email} onChange={handleShippingChange}/>
                <input type="text" name="address" placeholder="Address" required className={inputClasses} value={shippingInfo.address} onChange={handleShippingChange}/>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <input type="text" name="city" placeholder="City" required className={inputClasses} value={shippingInfo.city} onChange={handleShippingChange}/>
                  <input type="text" name="state" placeholder="State / Province" required className={inputClasses} value={shippingInfo.state} onChange={handleShippingChange}/>
                  <input type="text" name="zip" placeholder="Zip / Postal Code" required className={inputClasses} value={shippingInfo.zip} onChange={handleShippingChange}/>
                </div>
              </div>
            </div>
            <div>
                <h2 className="text-2xl font-bold mb-6">Payment Method</h2>
                <div className="space-y-4">
                    <label className={`flex items-center p-4 border rounded-lg cursor-pointer transition-colors ${paymentMethod === 'cod' ? 'border-brand-accent bg-brand-accent/10' : 'border-gray-700 bg-gray-800'}`}>
                        <input type="radio" name="paymentMethod" value="cod" checked={paymentMethod === 'cod'} onChange={(e) => setPaymentMethod(e.target.value)} className="h-4 w-4 text-brand-accent focus:ring-brand-accent" />
                        <span className="ml-4">Cash on Delivery</span>
                    </label>
                    {enabledPaymentMethods.map(method => (
                         <label key={method.id} className={`flex items-center p-4 border rounded-lg cursor-pointer transition-colors ${paymentMethod === method.id ? 'border-brand-accent bg-brand-accent/10' : 'border-gray-700 bg-gray-800'}`}>
                            <input type="radio" name="paymentMethod" value={method.id} checked={paymentMethod === method.id} onChange={(e) => setPaymentMethod(e.target.value)} className="h-4 w-4 text-brand-accent focus:ring-brand-accent" />
                            <div className="ml-4">
                                <p>{method.name}</p>
                                <p className="text-sm text-gray-400">{method.accountName} - {method.accountNumber}</p>
                            </div>
                        </label>
                    ))}
                </div>
            </div>
          </div>
          <div className="lg:col-span-2">
            <div className="bg-gray-900 p-6 rounded-lg shadow-md border border-gray-800 self-start sticky top-28">
              <h2 className="text-2xl font-bold mb-6">Your Order</h2>
              <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
                {cartItems.map(item => (
                  <div key={`${item.id}-${item.selectedSize}`} className="flex justify-between items-center text-sm">
                    <div className="flex items-center">
                      <img src={item.imageUrl} alt={item.name} className="w-12 h-12 object-cover rounded-md mr-3" />
                      <div>
                        <p className="font-semibold">{item.name}</p>
                        <p className="text-gray-400">Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-700 mt-6 pt-6 space-y-2">
                <div className="flex justify-between text-gray-300">
                  <span>Subtotal</span>
                  <span>${totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>Shipping</span>
                  <span>${shippingFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-xl mt-2">
                  <span>Total</span>
                  <span>${finalTotal.toFixed(2)}</span>
                </div>
              </div>
              <button type="submit" disabled={isProcessing || !paymentMethod} className="w-full mt-6 bg-brand-accent hover:bg-brand-accent-dark text-white font-bold py-4 rounded-lg text-lg transition-colors disabled:bg-gray-600">
                {isProcessing ? 'Processing...' : 'Place Order'}
              </button>
            </div>
          </div>
        </div>
        </form>
      </div>
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 animate-fadeIn">
            <div className="bg-gray-900 p-8 rounded-lg shadow-2xl border border-gray-700 w-full max-w-md">
                <h2 className="text-2xl font-bold mb-4">Complete Your Payment</h2>
                <p className="text-gray-400 mb-6">Enter your payment details for {paymentMethods.find(p=>p.id === paymentMethod)?.name}.</p>
                <form onSubmit={handlePayNow}>
                    <input 
                      type="text" 
                      name="accountNumber"
                      placeholder="Account / Card Number" 
                      required 
                      className={inputClasses}
                      value={paymentDetails.accountNumber}
                      onChange={handlePaymentDetailsChange}
                    />
                    <div className="flex justify-end space-x-4 mt-8">
                       <button type="button" onClick={() => setShowPaymentModal(false)} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg">Cancel</button>
                       <button type="submit" className="bg-brand-accent hover:bg-brand-accent-dark text-white font-bold py-2 px-6 rounded-lg">Pay Now</button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </AnimatedPage>
  );
};

export default CheckoutPage;