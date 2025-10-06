"use client";

import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useOrders } from '../../contexts/OrderContext';
import { Order } from '../../types';
import Link from 'next/link';
import { ShoppingBagIcon, CalendarDaysIcon, CurrencyDollarIcon, EyeIcon } from '@heroicons/react/24/solid';
import LoadingSpinner from '../../components/LoadingSpinner';

const OrderHistoryPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { getUserOrders, isLoading: ordersLoading } = useOrders();
  const [userOrders, setUserOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (currentUser && !ordersLoading) {
      setUserOrders(getUserOrders());
    }
  }, [currentUser, getUserOrders, ordersLoading]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric'
    });
  };

  if (ordersLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <section className="bg-white shadow-xl rounded-lg p-6 sm:p-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-6 flex items-center">
          <ShoppingBagIcon className="h-8 w-8 mr-3 text-purple-600" />
          My Order History
        </h1>
        {userOrders.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-gray-500 text-lg mb-4">You haven't placed any orders yet.</p>
            <Link href="/" className="bg-purple-600 text-white py-2 px-5 rounded-md hover:bg-purple-700 transition-colors font-semibold">
                Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {userOrders.map((order) => (
              <div key={order.id} className="bg-gray-50 p-4 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-purple-700">Order ID: #{order.id.slice(-8)}</h3>
                    <p className="text-sm text-gray-600 flex items-center">
                        <CalendarDaysIcon className="h-4 w-4 mr-1.5 text-gray-400"/> 
                        Placed on: {formatDate(order.orderDate)}
                    </p>
                  </div>
                  <p className={`mt-2 sm:mt-0 text-sm font-medium px-3 py-1 rounded-full ${
                    order.status === 'Completed' || order.status === 'Delivered' ? 'bg-green-100 text-green-700' : 
                    order.status === 'Processing' ? 'bg-blue-100 text-blue-700' :
                    order.status === 'Shipped' ? 'bg-yellow-100 text-yellow-700' :
                    order.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                    'bg-gray-100 text-gray-700'}`}>
                    Status: {order.status}
                  </p>
                </div>
                
                <div className="mb-3">
                    <p className="text-sm font-medium text-gray-700">Items:</p>
                    <ul className="list-disc list-inside pl-1 text-sm text-gray-600">
                        {order.items.slice(0, 2).map(item => ( 
                            <li key={item.id}>
                                <Link href={`/product-detail/${item.id}`} className="hover:text-purple-600 hover:underline">
                                    {item.name}
                                </Link> (x{item.quantity})
                            </li>
                        ))}
                        {order.items.length > 2 && <li>...and {order.items.length - 2} more item(s)</li>}
                    </ul>
                </div>

                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pt-3 border-t border-gray-200">
                  <p className="text-lg font-semibold text-gray-800 flex items-center mb-2 sm:mb-0">
                    <CurrencyDollarIcon className="h-5 w-5 mr-1.5 text-green-500"/> Total: ${order.totalAmount.toFixed(2)}
                  </p>
                  <Link 
                    href={`/order-confirmation/${order.id}`} 
                    className="bg-purple-500 text-white py-1.5 px-4 rounded-md hover:bg-purple-600 transition-colors text-sm font-medium flex items-center self-start sm:self-center"
                    aria-label={`View details for order ${order.id.slice(-8)}`}
                  >
                    <EyeIcon className="h-4 w-4 mr-1.5"/> View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default OrderHistoryPage;