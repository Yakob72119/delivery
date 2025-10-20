import React, { useState, useEffect } from "react";
import axios from "axios";
import AdminLayout from '../components/AdminLayout';

const AssignedOrders = () => {
  const [assignedOrders, setAssignedOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderDetails, setOrderDetails] = useState(null);

  useEffect(() => {
    const fetchAssignedOrders = async () => {
      try {
        const response = await axios.get("https://backend.yeniesuq.com/api/assign/assigned-orders");
        setAssignedOrders(response.data.data || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch assigned orders.");
      } finally {
        setLoading(false);
      }
    };
    fetchAssignedOrders();
  }, []);

  const openModal = async (order) => {
    if (!order.payment.id) return;
    setSelectedOrder(order);
    try {
      const response = await axios.get(`https://backend.yeniesuq.com/api/orders/${order.payment.id}`);
      setOrderDetails(response.data.data);
    } catch (err) {
      setOrderDetails(null);
    }
  };

  const closeModal = () => {
    setSelectedOrder(null);
    setOrderDetails(null);
  };

  if (loading) {
    return <AdminLayout><p className="text-center text-lg text-gray-700">Loading assigned orders...</p></AdminLayout>;
  }
  if (error) {
    return <AdminLayout><p className="text-center text-lg text-red-500">Error: {error}</p></AdminLayout>;
  }

  return (
    <AdminLayout>
      <div className="container mx-auto p-2 sm:p-5 bg-white rounded-lg shadow-lg max-w-full md:max-w-3xl">
        {/* Sticky mobile header */}
       

        {/* Mobile Card/List View */}
        <div className="md:hidden flex flex-col gap-4">
          {assignedOrders.length === 0 ? (
            <p className="text-center text-xl text-yellow-500">No assigned orders found.</p>
          ) : (
            assignedOrders.map((order) => (
              <div
                key={order.id}
                className="bg-green-50 rounded-xl shadow p-4 flex flex-col gap-2 cursor-pointer active:bg-green-100 transition"
                onClick={() => openModal(order)}
              >
                <div className="flex justify-between items-center">
                  <span className="font-bold text-green-700">Payment #{order.payment.id || "N/A"}</span>
                  <span className="text-xs px-2 py-1 rounded-full bg-green-600 text-white">{order.status || "Pending"}</span>
                </div>
                <div className="text-sm text-gray-700">
                  <div><span className="font-semibold">Shopper:</span> {order.shopper?.full_name || "N/A"}</div>
                  <div><span className="font-semibold">Delivery:</span> {order.deliveryBoy?.full_name || "N/A"}</div>
                </div>
                <div className="text-xs text-gray-500 truncate">{order.shopper?.email || "N/A"} | {order.deliveryBoy?.email || "N/A"}</div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          {assignedOrders.length === 0 ? (
            <p className="text-center text-xl text-yellow-500">No assigned orders found.</p>
          ) : (
            <table className="min-w-full table-auto border-collapse">
              <thead>
                <tr className="bg-green-600 text-white">
                  <th className="px-4 py-2">Payment ID</th>
                  <th className="px-4 py-2">Shopper Name</th>
                  <th className="px-4 py-2">Shopper Email</th>
                  <th className="px-4 py-2">Delivery Boy Name</th>
                  <th className="px-4 py-2">Delivery Boy Email</th>
                  <th className="px-4 py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {assignedOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="border-t hover:bg-gray-50 cursor-pointer"
                    onClick={() => openModal(order)}
                  >
                    <td className="px-4 py-2">{order.payment.id || "N/A"}</td>
                    <td className="px-4 py-2">{order.shopper?.full_name || "N/A"}</td>
                    <td className="px-4 py-2">{order.shopper?.email || "N/A"}</td>
                    <td className="px-4 py-2">{order.deliveryBoy?.full_name || "N/A"}</td>
                    <td className="px-4 py-2">{order.deliveryBoy?.email || "N/A"}</td>
                    <td className="px-4 py-2">{order.status || "Pending"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Modal: Fullscreen on mobile, centered on desktop */}
        {selectedOrder && orderDetails && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white rounded-t-2xl md:rounded-lg shadow-lg w-full h-full max-w-lg md:max-w-lg md:h-auto overflow-y-auto flex flex-col">
              {/* Mobile sticky close */}
              <div className="flex justify-between items-center p-4 border-b sticky top-0 bg-white z-10">
                <h2 className="text-lg md:text-2xl font-semibold text-green-600">Order Details</h2>
                <button
                  className="text-2xl md:text-xl text-red-500 font-bold px-2 py-1 rounded hover:bg-red-100 focus:outline-none"
                  onClick={closeModal}
                  aria-label="Close"
                >
                  ×
                </button>
              </div>
              <div className="flex-1 p-4 md:p-6 overflow-y-auto">
                <div className="mb-4"><strong>Order ID:</strong> {orderDetails.order_id}</div>
                <div className="mb-4"><strong>Payment Method:</strong> {orderDetails.payment_method}</div>
                <div className="mb-4">
                  <strong>Payment Screenshot:</strong>
                  <img
                    src={`https://backend.yeniesuq.com/${orderDetails.payment_screenshot}`}
                    alt="Payment Screenshot"
                    className="w-full max-w-xs h-40 object-cover rounded mt-2 mx-auto"
                  />
                </div>
                <div className="mb-4"><strong>Payment Status:</strong> {orderDetails.payment_status}</div>
                <div className="mb-4"><strong>Total Price:</strong> {orderDetails.total_price} ETB</div>
                <div className="mb-4"><strong>Shipping Address:</strong> {orderDetails.shipping_address}</div>
                <div className="mb-4"><strong>Customer Name:</strong> {orderDetails.customer_name}</div>
                <div className="mb-4"><strong>Customer Email:</strong> {orderDetails.customer_email}</div>
                <div className="mb-4"><strong>Customer Phone:</strong> {orderDetails.customer_phone}</div>
                <h3 className="text-lg md:text-xl font-semibold text-green-600 mb-4">Cart Items:</h3>
                <div className="max-h-60 overflow-y-scroll">
                  {orderDetails.cart_items ? (
                    JSON.parse(orderDetails.cart_items).map((item) => (
                      <div key={item.id} className="mb-3">
                        <div className="flex justify-between">
                          <span>{item.title}</span>
                          <span>Price: {item.price} ETB</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Quantity: {item.quantity}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-red-500">No cart items available</p>
                  )}
                </div>
              </div>
              <button
                className="w-full md:w-auto bg-red-500 text-white px-4 py-3 md:py-2 rounded-b-2xl md:rounded-b-lg hover:bg-red-600 text-lg md:text-base font-semibold mt-auto"
                onClick={closeModal}
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AssignedOrders;
