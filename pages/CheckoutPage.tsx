
import React, { useState, FormEvent, useEffect } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useOrders } from '../contexts/OrderContext';
import { ShippingAddress, PaymentDetails, CartItem } from '../types';
import { CreditCardIcon, LockClosedIcon, ShoppingBagIcon, InformationCircleIcon } from '@heroicons/react/24/outline';
import LoadingSpinner from '../components/LoadingSpinner';

const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { cartItems, totalPrice, clearCart, itemCount } = useCart();
  const { currentUser, isLoading: authLoading } = useAuth();
  const { placeOrder, isLoading: orderLoading } = useOrders();

  const [shipping, setShipping] = useState<ShippingAddress>({
    fullName: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    stateOrProvince: '',
    postalCode: '',
    country: 'USA', // Default
    phoneNumber: '',
  });

  const [payment, setPayment] = useState({
    cardholderName: '',
    cardNumber: '', // Raw card number, will be masked for storage
    expiryDate: '', // MM/YY
    cvv: '',
  });

  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !currentUser) {
      navigate('/login', { state: { from: { pathname: '/checkout' } } });
    }
    if (itemCount === 0 && !authLoading) {
      navigate('/cart');
    }
  }, [currentUser, authLoading, itemCount, navigate]);

  const handleShippingChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setShipping({ ...shipping, [e.target.name]: e.target.value });
  };

  const handlePaymentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPayment({ ...payment, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!currentUser) {
      setFormError("You must be logged in to place an order.");
      return;
    }
    if (itemCount === 0) {
      setFormError("Your cart is empty.");
      navigate('/cart');
      return;
    }

    // Basic validation
    if (!shipping.fullName || !shipping.addressLine1 || !shipping.city || !shipping.postalCode || !shipping.country) {
      setFormError("Please fill in all required shipping fields.");
      return;
    }
    if (!payment.cardholderName || !payment.cardNumber || !payment.expiryDate || !payment.cvv) {
      setFormError("Please fill in all required payment fields.");
      return;
    }
     if (payment.cardNumber.replace(/\s/g, '').length < 13 || payment.cardNumber.replace(/\s/g, '').length > 19) {
      setFormError("Invalid card number length.");
      return;
    }
    if (!/^\d{3,4}$/.test(payment.cvv)) {
        setFormError("Invalid CVV.");
        return;
    }
    if (!/^(0[1-9]|1[0-2])\/?([0-9]{2})$/.test(payment.expiryDate)) {
        setFormError("Invalid expiry date. Use MM/YY format.");
        return;
    }


    const simulatedPaymentDetails: PaymentDetails = {
      cardholderName: payment.cardholderName,
      cardNumberMasked: `************${payment.cardNumber.slice(-4)}`,
      expiryDate: payment.expiryDate,
      paymentMethodType: 'Simulated Card', // Could infer from card number prefix in a real app
    };

    const order = await placeOrder(cartItems, shipping, simulatedPaymentDetails);

    if (order) {
      clearCart();
      navigate(`/order-confirmation/${order.id}`, { replace: true });
    } else {
      setFormError("There was an issue placing your order. Please try again.");
    }
  };

  if (authLoading) return <LoadingSpinner />;
  if (!currentUser || itemCount === 0) return null; // Redirects handled by useEffect

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold text-gray-800 mb-8 flex items-center">
        <ShoppingBagIcon className="h-8 w-8 mr-3 text-purple-600" /> Checkout
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Order Summary */}
        <div className="md:col-span-1 order-last md:order-first">
          <div className="bg-gray-50 shadow-lg rounded-lg p-6 sticky top-24">
            <h2 className="text-xl font-semibold text-gray-700 mb-4">Order Summary</h2>
            {cartItems.map((item: CartItem) => (
              <div key={item.id} className="flex justify-between items-start py-2 border-b last:border-b-0">
                <div>
                  <p className="font-medium text-gray-800">{item.name} (x{item.quantity})</p>
                  <p className="text-sm text-gray-500">From: {item.storeSource}</p>
                </div>
                <p className="text-gray-700">${(item.price * item.quantity).toFixed(2)}</p>
              </div>
            ))}
            <div className="mt-4 pt-4 border-t">
              <div className="flex justify-between font-semibold text-lg text-gray-800">
                <span>Total:</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>
            </div>
            <div className="mt-4 bg-yellow-50 border-l-4 border-yellow-400 p-3 rounded-md">
                <div className="flex">
                    <div className="flex-shrink-0">
                    <InformationCircleIcon className="h-5 w-5 text-yellow-400" aria-hidden="true" />
                    </div>
                    <div className="ml-2">
                    <p className="text-xs text-yellow-700">
                        All payment and shipping details are for simulation purposes only. No real transaction will occur.
                    </p>
                    </div>
                </div>
            </div>
          </div>
        </div>

        {/* Shipping and Payment Forms */}
        <div className="md:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Shipping Address */}
            <section className="bg-white shadow-lg rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-700 mb-4">Shipping Address</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">Full Name*</label>
                  <input type="text" name="fullName" id="fullName" value={shipping.fullName} onChange={handleShippingChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500" />
                </div>
                <div>
                  <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700">Phone Number</label>
                  <input type="tel" name="phoneNumber" id="phoneNumber" value={shipping.phoneNumber} onChange={handleShippingChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="addressLine1" className="block text-sm font-medium text-gray-700">Address Line 1*</label>
                  <input type="text" name="addressLine1" id="addressLine1" value={shipping.addressLine1} onChange={handleShippingChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="addressLine2" className="block text-sm font-medium text-gray-700">Address Line 2</label>
                  <input type="text" name="addressLine2" id="addressLine2" value={shipping.addressLine2} onChange={handleShippingChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500" />
                </div>
                <div>
                  <label htmlFor="city" className="block text-sm font-medium text-gray-700">City*</label>
                  <input type="text" name="city" id="city" value={shipping.city} onChange={handleShippingChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500" />
                </div>
                <div>
                  <label htmlFor="stateOrProvince" className="block text-sm font-medium text-gray-700">State / Province*</label>
                  <input type="text" name="stateOrProvince" id="stateOrProvince" value={shipping.stateOrProvince} onChange={handleShippingChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500" />
                </div>
                <div>
                  <label htmlFor="postalCode" className="block text-sm font-medium text-gray-700">Postal Code*</label>
                  <input type="text" name="postalCode" id="postalCode" value={shipping.postalCode} onChange={handleShippingChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500" />
                </div>
                <div>
                  <label htmlFor="country" className="block text-sm font-medium text-gray-700">Country*</label>
                   <select name="country" id="country" value={shipping.country} onChange={handleShippingChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500">
                        <option value="USA">United States</option>
                        <option value="CAN">Canada</option>
                        <option value="GBR">United Kingdom</option>
                        {/* Add more countries as needed */}
                    </select>
                </div>
              </div>
            </section>

            {/* Payment Details */}
            <section className="bg-white shadow-lg rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-700 mb-4 flex items-center">
                <CreditCardIcon className="h-6 w-6 mr-2 text-purple-600" /> Payment Details (Simulated)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="cardholderName" className="block text-sm font-medium text-gray-700">Cardholder Name*</label>
                  <input type="text" name="cardholderName" id="cardholderName" value={payment.cardholderName} onChange={handlePaymentChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="cardNumber" className="block text-sm font-medium text-gray-700">Card Number*</label>
                  <input type="text" name="cardNumber" id="cardNumber" value={payment.cardNumber} onChange={handlePaymentChange} placeholder="xxxx xxxx xxxx xxxx" required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500" />
                </div>
                <div>
                  <label htmlFor="expiryDate" className="block text-sm font-medium text-gray-700">Expiry Date (MM/YY)*</label>
                  <input type="text" name="expiryDate" id="expiryDate" value={payment.expiryDate} onChange={handlePaymentChange} placeholder="MM/YY" required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500" />
                </div>
                <div>
                  <label htmlFor="cvv" className="block text-sm font-medium text-gray-700">CVV*</label>
                  <input type="text" name="cvv" id="cvv" value={payment.cvv} onChange={handlePaymentChange} placeholder="123" required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500" />
                </div>
              </div>
            </section>
            
            {formError && (
              <div className="bg-red-50 p-4 rounded-md">
                <p className="text-sm text-red-700">{formError}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={orderLoading}
              className="w-full bg-purple-600 text-white py-3 px-6 rounded-md hover:bg-purple-700 transition-colors text-lg font-semibold shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 flex items-center justify-center disabled:bg-purple-400"
            >
              {orderLoading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mr-2"></div>
              ) : (
                <LockClosedIcon className="h-5 w-5 mr-2" />
              )}
              {orderLoading ? 'Processing...' : 'Place Order Securely (Simulated)'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
