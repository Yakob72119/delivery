import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import { useNavigate } from 'react-router-dom';

const RINGTONE_URL = 'https://actions.google.com/sounds/v1/alarms/beep_short.ogg'; // Public domain beep

const AvailableOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [accepting, setAccepting] = useState(null);
  const prevOrdersRef = useRef([]);
  const audioRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem('deliveryboy_token');
      if (!token) {
        navigate('/login');
        return;
      }
      try {
        // Fetch orders with 'Pending Delivery Confirmation' status
        const response = await axios.get(
          'https://backend.yeniesuq.com/api/payments/available',
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const newOrders = response.data.data || [];
        // Play ringtone if new order(s) arrived
        if (prevOrdersRef.current.length && newOrders.length > prevOrdersRef.current.length) {
          if (audioRef.current) {
            audioRef.current.play();
          }
        }
        prevOrdersRef.current = newOrders;
        setOrders(newOrders);
      } catch (err) {
        setError('Error fetching available orders');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
    const interval = setInterval(fetchOrders, 10000); // Poll every 10s
    return () => clearInterval(interval);
  }, [navigate]);

  const handleAccept = async (paymentId) => {
    setAccepting(paymentId);
    const token = localStorage.getItem('deliveryboy_token');
    if (!token) {
      navigate('/login');
      return;
    }
    try {
      const decoded = jwtDecode(token);
      const deliveryId = decoded.id;
      await axios.post(
        `https://backend.yeniesuq.com/api/payments/accept/${paymentId}`,
        { delivery_id: deliveryId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // Remove accepted order from list
      setOrders((prev) => prev.filter((order) => order.id !== paymentId));
      alert('Order accepted!');
    } catch (err) {
      alert(
        err.response?.data?.message || 'Error accepting order. It may have been taken by someone else.'
      );
    } finally {
      setAccepting(null);
    }
  };

  if (loading) return <div className="text-center mt-8">Loading...</div>;
  if (error) return <div className="text-center mt-8 text-red-500">Error: {error}</div>;

  return (
    <div className="container mx-auto p-4 mb-16">
      <audio ref={audioRef} src={RINGTONE_URL} preload="auto" />
      <h1 className="text-2xl font-bold mb-4 text-blue-700">Available Orders</h1>
      <div className="grid gap-4">
        {orders.length === 0 ? (
          <div className="text-center text-gray-500">No available orders.</div>
        ) : (
          orders.map((order) => (
            <div
              key={order.id}
              className="bg-white p-4 rounded-lg shadow border border-blue-100"
            >
              <div className="flex justify-between items-center mb-2">
                <h2 className="text-lg font-semibold text-blue-800">
                  Payment ID: {order.id}
                </h2>
                <span className="px-2 py-1 rounded bg-yellow-200 text-yellow-800">
                  {order.payment_status}
                </span>
              </div>
              <div className="space-y-2 text-blue-700">
                <p>
                  <span className="font-medium">Shopper:</span> {order.shopper?.full_name || 'Unknown'}
                </p>
                <p>
                  <span className="font-medium">Email:</span> {order.shopper?.email || 'Not provided'}
                </p>
                <p>
                  <span className="font-medium">Total:</span> ${order.total_price}
                </p>
                <p>
                  <span className="font-medium">Payment Status:</span> {order.payment_status}
                </p>
              </div>
              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => handleAccept(order.id)}
                  className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition-colors"
                  disabled={accepting === order.id}
                >
                  {accepting === order.id ? 'Accepting...' : 'Accept Order'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AvailableOrders; 