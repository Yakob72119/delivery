import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";

const OrderDetailsPage = () => {
  const { paymentId } = useParams(); // Get paymentId from the URL
  const [orderDetails, setOrderDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrderDetails = async () => {
      const token = localStorage.getItem("deliveryboy_token");
      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await axios.get(
          `https://backend.yeniesuq.com/api/payments/orders/${paymentId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        // Handle the response and update state
        setOrderDetails(response.data.payment);
        setLoading(false);
      } catch (err) {
        setError("Error fetching order details");
        setLoading(false);
      }
    };

    fetchOrderDetails();
  }, [paymentId, navigate]);

  if (loading) return <div className="text-center mt-8 text-green-600">Loading...</div>;
  if (error) return <div className="text-center mt-8 text-red-500">Error: {error}</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto p-6 bg-white rounded-lg shadow-lg">
        <h1 className="text-3xl font-bold text-green-600 mb-6">Order Details</h1>
        {orderDetails ? (
          <div className="space-y-6">
            {/* Payment Information */}
            <div className="bg-green-50 p-6 rounded-lg">
              <h2 className="text-2xl font-semibold text-green-700 mb-4">Payment Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <p>
                  <span className="font-medium text-green-600">Payment ID:</span> {orderDetails.id}
                </p>
                <p>
                  <span className="font-medium text-green-600">Payment Method:</span>{" "}
                  {orderDetails.payment_method}
                </p>
                <p>
                  <span className="font-medium text-green-600">Payment Status:</span>{" "}
                  <span
                    className={`px-2 py-1 rounded ${
                      orderDetails.payment_status === "Approved"
                        ? "bg-green-200 text-green-800"
                        : "bg-yellow-200 text-yellow-800"
                    }`}
                  >
                    {orderDetails.payment_status}
                  </span>
                </p>
                <p>
                  <span className="font-medium text-green-600">Total Price:</span> $
                  {orderDetails.total_price}
                </p>
              </div>
            </div>

            {/* Shipping Information */}
            <div className="bg-green-50 p-6 rounded-lg">
              <h2 className="text-2xl font-semibold text-green-700 mb-4">Shipping Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <p>
                  <span className="font-medium text-green-600">Shipping Address:</span>{" "}
                  {orderDetails.shipping_address}
                </p>
                <p>
                  <span className="font-medium text-green-600">Customer Name:</span>{" "}
                  {orderDetails.customer_name}
                </p>
                <p>
                  <span className="font-medium text-green-600">Customer Email:</span>{" "}
                  {orderDetails.customer_email}
                </p>
                <p>
                  <span className="font-medium text-green-600">Customer Phone:</span>{" "}
                  {orderDetails.customer_phone}
                </p>
              </div>
            </div>

            {/* Cart Items */}
            <div className="bg-green-50 p-6 rounded-lg">
              <h2 className="text-2xl font-semibold text-green-700 mb-4">Cart Items</h2>
              <ul className="space-y-4">
                {orderDetails.cart_items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center space-x-4 bg-white p-4 rounded-lg shadow-sm"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-20 h-20 object-cover rounded-lg"
                    />
                    <div>
                      <p className="font-medium text-green-700">{item.title}</p>
                      <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                      <p className="text-sm text-gray-600">Price: ${item.price}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <p className="text-center text-gray-600">No order details found</p>
        )}

        {/* Go Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="mt-6 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition"
        >
          Go Back
        </button>
      </div>
    </div>
  );
};

export default OrderDetailsPage;