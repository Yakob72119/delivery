import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import { useNavigate } from 'react-router-dom';

const DeliveryOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true); // Start loading before checking authentication
      const token = localStorage.getItem('deliveryboy_token');

      if (!token) {
        navigate('/login');
        return;
      }

      try {
        const decoded = jwtDecode(token);
        const deliveryId = decoded.id;

        const response = await axios.get(
          `https://backend.yeniesuq.com/api/assign/assigned-orders/deliveryboy/${deliveryId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setOrders(response.data.data || []);
      } catch (err) {
        console.error('Error fetching orders:', err);
        setError('Error fetching orders');
      } finally {
        setLoading(false); // Ensure loading is stopped after fetching
      }
    };

    fetchOrders();
  }, []); // Run only once on mount

  const handleStatusChange = async (paymentId, newStatus) => {
    const token = localStorage.getItem('deliveryboy_token');

    try {
      await axios.put(
        `https://backend.yeniesuq.com/api/orders/${paymentId}/status`,
        { status: newStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Update the order status in state
      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.payment.id === paymentId ? { ...order, status: newStatus } : order
        )
      );
    } catch (error) {
      console.error('Error updating order status:', error);
      setError('Error updating order status');
    }
  };

  if (loading) return <div className="text-center mt-8">Loading...</div>;
  if (error) return <div className="text-center mt-8 text-red-500">Error: {error}</div>;

  return (
    <div className="container mx-auto p-4 mb-16">
      <h1 className="text-2xl font-bold mb-4 text-green-700">Assigned Orders</h1>
      <div className="grid gap-4">
        {orders.length === 0 ? (
          <div className="text-center text-gray-500">No orders assigned.</div>
        ) : (
          orders.map((order) => (
            <div
              key={order.payment.id}
              className="bg-white p-4 rounded-lg shadow cursor-pointer border border-green-100"
              onClick={() => navigate(`/orders/${order.payment.id}`)}
            >
              <div className="flex justify-between items-center mb-2">
                <h2 className="text-lg font-semibold text-green-800">
                  Payment ID: {order.payment.id}
                </h2>
                <span
                  className={`px-2 py-1 rounded ${
                    order.status === 'Pending'
                      ? 'bg-yellow-200 text-yellow-800'
                      : order.status === 'In Progress'
                      ? 'bg-blue-200 text-blue-800'
                      : order.status === 'Completed'
                      ? 'bg-green-200 text-green-800'
                      : 'bg-gray-200 text-gray-800'
                  }`}
                >
                  {order.status}
                </span>
              </div>
              <div className="space-y-2 text-green-700">
                <p>
                  <span className="font-medium">Shopper:</span> {order.shopper?.full_name || 'Unknown'}
                </p>
                <p>
                  <span className="font-medium">Email:</span> {order.shopper?.email || 'Not provided'}
                </p>
                <p>
                  <span className="font-medium">Total:</span> ${order.payment.total_price}
                </p>
                <p>
                  <span className="font-medium">Payment Status:</span> {order.payment.payment_status}
                </p>
              </div>
              <div className="mt-4 flex gap-2">
                {order.status !== 'Completed' && (
                  <>
                    {order.status === 'Pending' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStatusChange(order.payment.id, 'In Progress');
                        }}
                        className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition-colors"
                      >
                        Start Delivery
                      </button>
                    )}
                    {order.status === 'In Progress' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStatusChange(order.payment.id, 'Completed');
                        }}
                        className="bg-green-700 text-white px-4 py-2 rounded hover:bg-green-800 transition-colors"
                      >
                        Complete Delivery
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default DeliveryOrders;
