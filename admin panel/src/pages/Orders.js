import React, { useEffect, useState } from "react";
import axios from "axios";
import { AiOutlineSearch, AiOutlineClose, AiOutlineUser, AiOutlineDollar } from 'react-icons/ai';
import AdminLayout from '../components/AdminLayout';

const apiUrl = "https://backend.yeniesuq.com";

const AdminOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterStatus, setFilterStatus] = useState("all");
    const [sortBy, setSortBy] = useState("newest");
    const [currentPage, setCurrentPage] = useState(1);
    const ordersPerPage = 9;

    const fetchOrders = async () => {
        try {
            const response = await axios.get(`${apiUrl}/api/payments/orders`);
            let filteredOrders = response.data.orders;
            if (filterStatus !== "all") {
                filteredOrders = filteredOrders.filter(order =>
                    order.payment_status.toLowerCase() === filterStatus.toLowerCase()
                );
            }
            if (searchTerm) {
                filteredOrders = filteredOrders.filter(order =>
                    order.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    order.id.toString().includes(searchTerm)
                );
            }
            filteredOrders.sort((a, b) => {
                switch (sortBy) {
                    case "newest": return new Date(b.created_at) - new Date(a.created_at);
                    case "oldest": return new Date(a.created_at) - new Date(b.created_at);
                    case "highestPrice": return b.total_price - a.total_price;
                    case "lowestPrice": return a.total_price - b.total_price;
                    default: return 0;
                }
            });
            setOrders(filteredOrders);
            setLoading(false);
        } catch (error) {
            setError("Failed to fetch orders");
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, [searchTerm, filterStatus, sortBy]);

    const openModal = (order) => {
        setSelectedOrder(order);
        setShowModal(true);
    };
    const handleStatusChange = async (paymentId, newStatus) => {
        try {
            await axios.put(`${apiUrl}/api/payments/update-status/${paymentId}`, { payment_status: newStatus });
            fetchOrders();
            setShowModal(false);
        } catch (error) {
            setError("Failed to update order status");
        }
    };

    const getStatusColor = (status) => ({
        pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
        approved: "bg-green-100 text-green-800 border-green-200",
        declined: "bg-red-100 text-red-800 border-red-200",
    }[status.toLowerCase()] || "bg-gray-100 text-gray-800 border-gray-200");

    const indexOfLastOrder = currentPage * ordersPerPage;
    const indexOfFirstOrder = indexOfLastOrder - ordersPerPage;
    const currentOrders = orders.slice(indexOfFirstOrder, indexOfLastOrder);
    const totalPages = Math.ceil(orders.length / ordersPerPage);

    if (loading) {
        return <AdminLayout><div className="min-h-screen flex justify-center items-center">Loading...</div></AdminLayout>;
    }
    if (error) {
        return <AdminLayout><div className="min-h-screen flex justify-center items-center text-red-500">{error}</div></AdminLayout>;
    }
    if (currentOrders.length === 0) {
        return (
            <AdminLayout>
                <div className="min-h-screen flex justify-center items-center">
                    <p className="text-gray-500">No orders found.</p>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="max-w-7xl mx-auto px-4 pt-8">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-6">
                    <div className="relative flex-1 max-w-md">
                        <AiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search orders..."
                            className="w-full pl-10 pr-4 py-2 rounded-lg border focus:ring-2 focus:ring-green-500"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex gap-2">
                        <select
                            className="px-4 py-2 rounded-lg border bg-white"
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                        >
                            <option value="all">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="declined">Declined</option>
                        </select>
                        <select
                            className="px-4 py-2 rounded-lg border bg-white"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                        >
                            <option value="newest">Newest First</option>
                            <option value="oldest">Oldest First</option>
                            <option value="highestPrice">Highest Price</option>
                            <option value="lowestPrice">Lowest Price</option>
                        </select>
                    </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {currentOrders.map((order) => (
                        <div key={order.id}
                            className="bg-white rounded-xl shadow-sm p-4 hover:shadow-md transition-shadow h-[200px] flex flex-col justify-between">
                            <div>
                                <div className="flex justify-between items-start mb-3">
                                    <span className="text-sm font-medium text-gray-500">#{order.id}</span>
                                    <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(order.payment_status)}`}>
                                        {order.payment_status}
                                    </span>
                                </div>
                                <h3 className="font-medium truncate">{order.customer_name}</h3>
                                <p className="text-sm text-gray-600 truncate">{order.customer_email}</p>
                                <p className="text-lg font-bold text-green-600 mt-2">
                                    ${Number(order.total_price).toFixed(2)}
                                </p>
                            </div>
                            <button
                                onClick={() => openModal(order)}
                                className="w-full bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-lg transition-colors"
                            >
                                View Details
                            </button>
                        </div>
                    ))}
                </div>
                {/* Pagination */}
                <div className="flex justify-center items-center mt-6 mb-4">
                    <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="px-3 py-2 rounded-lg mr-2 bg-white border shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <span className="hidden md:inline mr-1">Previous</span>
                        <span className="md:hidden">←</span>
                    </button>
                    <div className="hidden md:flex gap-1">
                        {Array.from({ length: totalPages }, (_, i) => (
                            <button
                                key={i}
                                onClick={() => setCurrentPage(i + 1)}
                                className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                                    currentPage === i + 1
                                        ? 'bg-green-500 text-white'
                                        : 'bg-white text-gray-700 hover:bg-gray-100'
                                }`}
                            >
                                {i + 1}
                            </button>
                        ))}
                    </div>
                    <div className="mx-2 text-sm">
                        <span className="font-medium">{currentPage}</span>
                        <span className="mx-1">/</span>
                        <span>{totalPages}</span>
                    </div>
                    <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="px-3 py-2 rounded-lg ml-2 bg-white border shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <span className="hidden md:inline ml-1">Next</span>
                        <span className="md:hidden">→</span>
                    </button>
                </div>
                {/* Modal */}
                {showModal && selectedOrder && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
                        <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl h-[90vh] flex flex-col">
                            {/* Fixed Header */}
                            <div className="p-6 border-b">
                                <div className="flex justify-between items-center">
                                    <h2 className="text-2xl font-bold text-gray-800">Order Details</h2>
                                    <button
                                        onClick={() => setShowModal(false)}
                                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                                    >
                                        <AiOutlineClose size={24} />
                                    </button>
                                </div>
                            </div>
                            {/* Scrollable Content */}
                            <div className="flex-1 overflow-y-auto p-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                    <div className="bg-gray-50 p-4 rounded-lg">
                                        <div className="flex items-center gap-2 mb-2">
                                            <AiOutlineUser className="text-gray-500" />
                                            <span className="font-medium">Customer Info</span>
                                        </div>
                                        <p className="text-sm">{selectedOrder.customer_name}</p>
                                        <p className="text-sm text-gray-600">{selectedOrder.customer_email}</p>
                                    </div>
                                    <div className="bg-gray-50 p-4 rounded-lg">
                                        <div className="flex items-center gap-2 mb-2">
                                            <AiOutlineDollar className="text-gray-500" />
                                            <span className="font-medium">Payment Details</span>
                                        </div>
                                        <p className="text-sm">Method: {selectedOrder.payment_method}</p>
                                        <p className="text-sm text-gray-500">Delivery Fee: ${Number(selectedOrder.delivery_fee).toFixed(2)}</p>
                                        <p className="text-sm text-gray-500">Service Fee:${Number(selectedOrder.service_fee).toFixed(2)}</p>
                                        <p className="text-sm font-bold text-green-600">
                                            Total: ${Number(selectedOrder.total_price).toFixed(2)}
                                        </p>
                                    </div>
                                </div>
                                <div className="bg-gray-50 p-4 rounded-lg mb-6">
                                    <h3 className="font-medium mb-3">Cart Items</h3>
                                    <div className="space-y-2">
                                        {JSON.parse(selectedOrder.cart_items).map((item, index) => (
                                            <div key={index} className="bg-white p-3 rounded-lg">
                                                <p className="font-medium">{item.title}</p>
                                                <div className="flex justify-between text-sm text-gray-600">
                                                    <span>Quantity: {item.quantity}</span>
                                                    <span>${Number(item.price).toFixed(2)}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="bg-gray-50 p-4 rounded-lg">
                                    <h3 className="font-medium mb-3">Payment Screenshot</h3>
                                    <img
                                        src={`${apiUrl}/${selectedOrder.payment_screenshot}`}
                                        alt="Payment Screenshot"
                                        className="w-full rounded-lg"
                                    />
                                </div>
                            </div>
                            {/* Fixed Footer */}
                            <div className="p-6 border-t">
                                <div className="flex gap-4">
                                    <button
                                        onClick={() => handleStatusChange(selectedOrder.id, "Approved")}
                                        className="flex-1 bg-green-500 hover:bg-green-600 text-white py-3 rounded-lg transition-colors"
                                    >
                                        Approve Order
                                    </button>
                                    <button
                                        onClick={() => handleStatusChange(selectedOrder.id, "Declined")}
                                        className="flex-1 bg-red-500 hover:bg-red-600 text-white py-3 rounded-lg transition-colors"
                                    >
                                        Decline Order
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
};

export default AdminOrders;