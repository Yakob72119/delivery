import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

const Chat = () => {
    const [admins, setAdmins] = useState([]); // List of admins
    const [selectedAdmin, setSelectedAdmin] = useState(null); // Selected admin
    const [messages, setMessages] = useState([]); // Chat messages
    const [newMessage, setNewMessage] = useState(""); // New message input
    const [deliveryId, setDeliveryId] = useState(null); // Delivery ID from token
    const [loading, setLoading] = useState(false); // Loading state
    const [error, setError] = useState(""); // Error message
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768); // Mobile state
    const navigate = useNavigate();
    const messagesEndRef = useRef(null);
    const pollingIntervalRef = useRef(null);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 768);
        };

        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    useEffect(() => {
        const fetchTokenAndSetDeliveryId = async () => {
            const token = localStorage.getItem("deliveryboy_token");
            if (!token) {
                navigate("/login");
                return;
            }

            try {
                const decoded = jwtDecode(token);
                setDeliveryId(decoded.id);
            } catch (error) {
                console.error("Invalid token:", error);
                navigate("/login");
            }
        };

        fetchTokenAndSetDeliveryId();
    }, [navigate]);

    const fetchAdmins = async () => {
        try {
            const response = await axios.get("https://backend.yeniesuq.com/api/admin");
            if (response.data && Array.isArray(response.data.data)) {
                setAdmins(response.data.data);
            } else {
                setAdmins([]);
            }
            setError("");
        } catch (error) {
            console.error("Error fetching admins:", error);
            setError("Failed to load admins.");
        }
    };

    const fetchChatHistory = async () => {
        if (deliveryId && selectedAdmin) {
            try {
                setLoading(true);
                const response = await axios.get(
                    `https://backend.yeniesuq.com/api/chat/history/${deliveryId}/delivery/${selectedAdmin.id}/admin`
                );

                const fetchedMessages = response.data.data.map(msg => ({
                    ...msg,
                    sender_id: Number(msg.sender_id),
                    receiver_id: Number(msg.receiver_id),
                }));

                setMessages(fetchedMessages);
                setError("");
            } catch (error) {
                console.error("Error fetching chat history:", error);
                setError("Failed to fetch chat history.");
            } finally {
                setLoading(false);
            }
        }
    };

    useEffect(() => {
        if (deliveryId && selectedAdmin) {
            fetchChatHistory();
            pollingIntervalRef.current = setInterval(fetchChatHistory, 5000);
        }
        return () => clearInterval(pollingIntervalRef.current);
    }, [deliveryId, selectedAdmin]);

    useEffect(() => {
        fetchAdmins();
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const sendMessage = async () => {
        if (!newMessage.trim()) {
            setError("Please enter a message.");
            return;
        }

        if (!deliveryId || !selectedAdmin) {
            setError("Please select an admin.");
            return;
        }

        if (!selectedAdmin.id) {
            setError("Invalid admin selected.");
            return;
        }

        const data = {
            sender_id: deliveryId,
            receiver_id: selectedAdmin.id,
            sender_role: "delivery",
            receiver_role: "admin",
            message: newMessage,
        };

        try {
            setLoading(true);
            const response = await axios.post("https://backend.yeniesuq.com/api/chat/send", data);

            setMessages(prevMessages => [...prevMessages, response.data.data]);
            setNewMessage("");
            setError("");
        } catch (error) {
            console.error("Error sending message:", error);
            setError("Failed to send message.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex h-screen bg-gray-100">
            {/* Admin List (visible by default on mobile) */}
            {(!isMobile || !selectedAdmin) && (
                <div className="w-full md:w-1/3 bg-white border-r shadow-lg overflow-y-auto">
                    <h3 className="p-4 text-lg font-semibold bg-green-500 text-white">Admins</h3>
                    {admins.length === 0 ? (
                        <p className="p-4 text-gray-500">No admins available.</p>
                    ) : (
                        admins.map(admin => (
                            <div
                                key={admin.id}
                                onClick={() => setSelectedAdmin(admin)}
                                className={`p-4 border-b cursor-pointer ${selectedAdmin?.id === admin.id
                                    ? "bg-green-500 text-white"
                                    : "hover:bg-gray-200"
                                    }`}
                            >
                                {admin.name}
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* Chat Section (Full-screen on mobile) */}
            {selectedAdmin && (
                <div className="flex flex-col flex-1">
                    {/* Header with Back Button on Mobile */}
                    <div className="p-4 bg-green-500 text-white shadow-md flex items-center">
                        {isMobile && (
                            <button onClick={() => setSelectedAdmin(null)} className="mr-4 text-white">
                                ← Back
                            </button>
                        )}
                        <h3 className="text-lg font-semibold">
                            {selectedAdmin.name}
                        </h3>
                    </div>

                    {/* Chat History */}
                    <div className="flex-1 p-4 overflow-y-auto">
                        {loading && <p className="text-gray-500">Loading messages...</p>}
                        {error && <p className="text-red-500">{error}</p>}
                        {messages.length === 0 && !loading && !error && (
                            <p className="text-gray-500">No messages yet.</p>
                        )}
                        {messages.map(msg => (
                            <div
                                key={msg.id}
                                className={`mb-4 flex ${msg.sender_id === deliveryId ? "justify-end" : "justify-start"}`}
                            >
                                <div
                                    className={`max-w-[70%] px-4 py-2 rounded-lg shadow-md ${msg.sender_id === deliveryId
                                        ? "bg-green-500 text-white self-end"
                                        : "bg-gray-300 text-black self-start"
                                        }`}
                                >
                                    {msg.message}
                                    <div className="text-xs text-gray-600 mt-1 text-right">
                                        {new Date(msg.createdAt).toLocaleTimeString()}
                                    </div>
                                </div>
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Box */}
                    <div className="p-4 border-t bg-white shadow-md">
                        <div className="flex items-center">
                            <input
                                type="text"
                                placeholder="Type a message..."
                                value={newMessage}
                                onChange={e => setNewMessage(e.target.value)}
                                className="flex-1 px-4 py-2 border rounded-lg focus:outline-none"
                                onKeyPress={e => e.key === "Enter" && sendMessage()}
                            />
                            <button
                                onClick={sendMessage}
                                className="ml-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                            >
                                Send
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Chat;
