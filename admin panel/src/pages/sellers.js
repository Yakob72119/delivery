import React, { useState, useCallback } from "react";
import axios from "axios";
import Modal from "react-modal";
import { motion, AnimatePresence } from "framer-motion";
import { RefreshCw, Search, Check, Eye } from "react-feather";
import useSWRInfinite from "swr/infinite";
import AdminLayout from '../components/AdminLayout';

Modal.setAppElement("#root");

const fetcher = (url) => axios.get(url).then((res) => res.data);

const Seller = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedSeller, setSelectedSeller] = useState(null);
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const getKey = (pageIndex, previousPageData) => {
    if (previousPageData && !previousPageData.nextPage) return null; 
    return `https://backend.yeniesuq.com/api/seller?page=${pageIndex + 1}&status=${filterStatus}&search=${searchTerm}`;
  };

  const { data, size, setSize, isValidating, mutate } = useSWRInfinite(getKey, fetcher);

  const sellers = data ? data.flatMap((page) => page.data) : [];

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await mutate();
    setIsRefreshing(false);
  };

  const handleScroll = useCallback((e) => {
    const bottom = e.target.scrollHeight - e.target.scrollTop === e.target.clientHeight;
    if (bottom) {
      setSize(size + 1);
    }
  }, [setSize, size]);

  const updateSellerStatus = async (id, status) => {
    try {
      await axios.put(`https://backend.yeniesuq.com/api/seller/update/${id}`, {
        status: status,
      });
      mutate();
      setModalIsOpen(false); // Close the modal after updating the status
    } catch (error) {
      alert("Failed to update seller status.");
    }
  };

  return (
    <AdminLayout>
      <header className="sticky top-0 z-10 bg-white shadow-sm p-4">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold">Seller Management</h1>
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
              placeholder="Search sellers..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border focus:ring-2 focus:ring-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            className="px-4 py-2 rounded-lg border focus:ring-2 focus:ring-blue-500"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="Verified">Verified</option>
            <option value="Unverified">Unverified</option>
          </select>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4" onScroll={handleScroll}>
        <div className="grid grid-cols-1 gap-4">
          {sellers.map((seller) => (
            <motion.div
              key={seller.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-lg shadow p-4"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-3">
                  {seller.image && (
                    <img
                      src={`https://backend.yeniesuq.com/${seller.image}`}
                      alt={seller.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  )}
                  <div>
                    <h3 className="font-semibold">{seller.name}</h3>
                    <p className="text-sm text-gray-500">{seller.email}</p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm ${
                  seller.status === "Verified" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
                }`}>
                  {seller.status}
                </span>
              </div>

              <div className="flex justify-end space-x-2 mt-4">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setSelectedSeller(seller);
                    setModalIsOpen(true);
                  }}
                  className="flex items-center px-4 py-2 rounded bg-blue-500 text-white"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  Details
                </motion.button>
                {seller.status === "Unverified" && (
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => updateSellerStatus(seller.id, "Approved")}
                    className="flex items-center px-4 py-2 rounded bg-green-500 text-white"
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Approve
                  </motion.button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {modalIsOpen && selectedSeller && (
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
                <h2 className="text-lg font-semibold">Seller Details</h2>
                <button onClick={() => setModalIsOpen(false)} className="text-gray-600 hover:text-gray-900">
                  ✖
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {selectedSeller.image && (
                  <img 
                    src={`https://backend.yeniesuq.com/${selectedSeller.image}`} 
                    alt={selectedSeller.name} 
                    className="w-20 h-20 rounded-full mx-auto"
                  />
                )}
                <p><strong>Name:</strong> {selectedSeller.name}</p>
                <p><strong>Email:</strong> {selectedSeller.email}</p>
                <p><strong>Status:</strong> {selectedSeller.status}</p>
                <p><strong>Phone:</strong> {selectedSeller.phone || "N/A"}</p>
                <p><strong>Address:</strong> {selectedSeller.address || "N/A"}</p>
                <p><strong>Bank:</strong> {selectedSeller.bank || "N/A"}</p>
                <p><strong>Account Number:</strong> {selectedSeller.account_number || "N/A"}</p>
                <p><strong>License File:</strong> 
                  {selectedSeller.license_file ? (
                    <a
                      href={`https://backend.yeniesuq.com/${selectedSeller.license_file}`}
                      download
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 underline ml-2"
                    >
                      Download PDF
                    </a>
                  ) : (
                    "N/A"
                  )}
                </p>
                <p><strong>code:</strong>{selectedSeller.code || "N/A"}</p>
              </div>

              <div className="mt-4 flex justify-end space-x-2">
                <button 
                  onClick={() => updateSellerStatus(selectedSeller.id, "Approved")} 
                  className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                >
                  Approve
                </button>
                <button 
                  onClick={() => updateSellerStatus(selectedSeller.id, "Declined")} 
                  className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                >
                  Decline
                </button>
                <button 
                  onClick={() => setModalIsOpen(false)} 
                  className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </Modal>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
};

export default Seller;