import React, { useState } from "react";
import axios from "axios";
import Modal from "react-modal";
import { motion, AnimatePresence } from "framer-motion";
import { RefreshCw, Search, Check, Eye, X, Edit } from "react-feather"; // Added Edit icon
import useSWR from "swr";

Modal.setAppElement("#root");

const fetcher = (url) => axios.get(url).then((res) => res.data);

const SellerProductManagement = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isEditingStatus, setIsEditingStatus] = useState(false); // Toggle edit mode
  const [tempStatus, setTempStatus] = useState(""); // Temporary status during editing

  const { data, error, mutate } = useSWR(
    "https://backend.yeniesuq.com/api/sellerproduct/",
    fetcher
  );

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await mutate();
    setIsRefreshing(false);
  };

  const updateProductStatus = async (id, action) => {
    try {
      await axios.put(`https://backend.yeniesuq.com/api/sellerproduct/updatestatus/${id}`, {
        action, // 'approve' or 'decline'
      });
      mutate(); // Refresh the data after updating status

      // Update the selectedProduct state if it's the same product
      if (selectedProduct && selectedProduct.id === id) {
        // Map action to status correctly
        let newStatus = "pending";
        if (action === "approve") newStatus = "approved";
        else if (action === "decline") newStatus = "declined";
        
        setSelectedProduct((prev) => ({
          ...prev,
          status: newStatus,
        }));
      }
    } catch (error) {
      console.error("Status update error:", error);
      alert(`Failed to ${action} product.`);
    }
  };

  const handleEditStatus = () => {
    setIsEditingStatus(true);
    // Make sure we're using the correct status value
    setTempStatus(selectedProduct.status);
  };

  const handleSaveStatus = async () => {
    try {
      // Convert the status to the appropriate action
      let action;
      if (tempStatus === "approved") action = "approve";
      else if (tempStatus === "declined") action = "decline";
      else action = tempStatus; // For any other status
      
      await axios.put(`https://backend.yeniesuq.com/api/sellerproduct/updatestatus/${selectedProduct.id}`, {
        action: action,
      });
      
      mutate(); // Refresh the data
      setSelectedProduct((prev) => ({ ...prev, status: tempStatus }));
      setIsEditingStatus(false);
    } catch (error) {
      console.error("Failed to update status:", error);
      alert("Failed to update status.");
    }
  };

  const filteredProducts = data
    ? data.filter((product) =>
        product.title.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  // Helper function to parse image URLs
  const parseImageUrls = (imageString) => {
    try {
      const images = JSON.parse(imageString); // Parse the stringified array
      return images.map((image) => `https://backend.yeniesuq.com${image}`); // Construct full URLs
    } catch (error) {
      console.error("Error parsing image URLs:", error);
      return [];
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      <header className="sticky top-0 z-10 bg-white shadow-sm p-4">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold">Seller Product Management</h1>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleRefresh}
            className="p-2 rounded-full hover:bg-gray-100"
          >
            <RefreshCw className={`w-5 h-5 ${isRefreshing ? "animate-spin" : ""}`} />
          </motion.button>
        </div>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search products..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border focus:ring-2 focus:ring-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-1 gap-4">
          {filteredProducts.map((product) => {
            const imageUrls = parseImageUrls(product.image); // Parse and get image URLs
            return (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-lg shadow p-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-3">
                    {imageUrls.length > 0 && (
                      <img
                        src={imageUrls[0]} // Display the first image
                        alt={product.title}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    )}
                    <div>
                      <h3 className="font-semibold">{product.title}</h3>
                      <p className="text-sm text-gray-500">{product.seller_email}</p>
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm ${
                      product.status === "approved"
                        ? "bg-green-100 text-green-800"
                        : product.status === "declined"
                        ? "bg-red-100 text-red-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {product.status}
                  </span>
                </div>

                <div className="flex justify-end space-x-2 mt-4">
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setSelectedProduct({ ...product, imageUrls });
                      setModalIsOpen(true);
                    }}
                    className="flex items-center px-4 py-2 rounded bg-blue-500 text-white"
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    Details
                  </motion.button>
                  {product.status === "pending" && (
                    <>
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={() => updateProductStatus(product.id, "approve")}
                        className="flex items-center px-4 py-2 rounded bg-green-500 text-white"
                      >
                        <Check className="w-4 h-4 mr-2" />
                        Approve
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={() => updateProductStatus(product.id, "decline")}
                        className="flex items-center px-4 py-2 rounded bg-red-500 text-white"
                      >
                        <X className="w-4 h-4 mr-2" />
                        Decline
                      </motion.button>
                    </>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {modalIsOpen && selectedProduct && (
          <Modal
            isOpen={modalIsOpen}
            onRequestClose={() => setModalIsOpen(false)}
            className="fixed inset-0 flex items-center justify-center p-4 bg-gray-900 bg-opacity-50"
            overlayClassName="modal-overlay"
          >
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="bg-white rounded-lg w-full max-w-md p-6 shadow-lg"
            >
              <div className="flex justify-between items-center border-b pb-2">
                <h2 className="text-lg font-semibold">Product Details</h2>
                <button
                  onClick={() => setModalIsOpen(false)}
                  className="text-gray-600 hover:text-gray-900"
                >
                  ✖
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {selectedProduct.imageUrls.length > 0 && (
                  <img
                    src={selectedProduct.imageUrls[0]}
                    alt={selectedProduct.title}
                    className="w-20 h-20 rounded-full mx-auto"
                  />
                )}
                <p><strong>Title:</strong> {selectedProduct.title}</p>
                <p><strong>Seller Email:</strong> {selectedProduct.seller_email}</p>
                <p><strong>Price:</strong> {selectedProduct.price}</p>
                <p><strong>Description:</strong> {selectedProduct.description}</p>
                <div className="flex items-center space-x-2">
                  <strong>Status:</strong>
                  {isEditingStatus ? (
                    <select
                      value={tempStatus}
                      onChange={(e) => setTempStatus(e.target.value)}
                      className="p-2 border border-gray-300 rounded-md"
                    >
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="declined">Declined</option>
                    </select>
                  ) : (
                    <span>{selectedProduct.status}</span>
                  )}
                  {!isEditingStatus && (
                    <button
                      onClick={handleEditStatus}
                      className="text-blue-500 hover:text-blue-700"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4 flex justify-end space-x-2">
                {isEditingStatus ? (
                  <>
                    <button
                      onClick={handleSaveStatus}
                      className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setIsEditingStatus(false)}
                      className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => setModalIsOpen(false)}
                      className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
                    >
                      Close
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SellerProductManagement;
