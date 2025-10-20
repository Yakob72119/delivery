import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AdminLayout from '../components/AdminLayout';

const ProductApprovals = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [updatingProducts, setUpdatingProducts] = useState(new Set());

  const fetchProducts = async () => {
    try {
      setLoading(true);
      let response;
      
      // Use different endpoints based on status filter
      if (statusFilter === 'pending') {
        response = await axios.get(`https://backend.yeniesuq.com/api/shoppers/product/pendings`);
      } else {
        // For approved/declined, use the general products endpoint and filter
        response = await axios.get(`https://backend.yeniesuq.com/api/shoppers/product`);
        // Filter the results based on status
        response.data = response.data.filter(product => product.status === statusFilter);
      }
      
      setProducts(response.data);
    } catch (error) {
      toast.error('Error fetching products. Please try again later.');
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [statusFilter]);

  const updateProductStatus = async (productId, newStatus) => {
    if (updatingProducts.has(productId)) return;

    setUpdatingProducts(prev => new Set(prev).add(productId));
    
    try {
      await axios.put(`https://backend.yeniesuq.com/api/shoppers/product/${productId}`, {
        status: newStatus
      });
      
      toast.success(`Product ${newStatus} successfully!`);
      fetchProducts(); // Refresh the list
    } catch (error) {
      toast.error(`Error ${newStatus === 'approved' ? 'approving' : 'declining'} product. Please try again.`);
      console.error('Error updating product status:', error);
    } finally {
      setUpdatingProducts(prev => {
        const newSet = new Set(prev);
        newSet.delete(productId);
        return newSet;
      });
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'declined':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(price);
  };

  return (
    <AdminLayout>
      <div className="container mx-auto p-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-green-700">Product Approvals</h2>
          
          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <label className="font-semibold text-green-700">Filter by Status:</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="p-2 border border-green-300 rounded focus:ring-2 focus:ring-green-400"
            >
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="declined">Declined</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        ) : products.length > 0 ? (
          <div className="grid gap-4">
            {products.map((product) => (
              <div key={product.id} className="border border-green-200 p-4 rounded-2xl shadow-sm bg-white">
                <div className="flex flex-col lg:flex-row gap-4">
                  {/* Product Images */}
                  <div className="lg:w-1/4">
                    {(() => {
                      // Parse product.image if it's a string, otherwise use it as is
                      let imageArray = [];
                      try {
                        if (typeof product.image === 'string') {
                          imageArray = JSON.parse(product.image);
                        } else if (Array.isArray(product.image)) {
                          imageArray = product.image;
                        }
                      } catch (e) {
                        console.error('Error parsing product images:', e);
                        imageArray = [];
                      }

                      return imageArray && imageArray.length > 0 ? (
                        <div className="grid grid-cols-2 gap-2">
                          {imageArray.slice(0, 4).map((img, index) => (
                            <img
                              key={index}
                              src={`https://backend.yeniesuq.com${img}`}
                              alt={`${product.title} - ${index + 1}`}
                              className="w-full h-20 object-cover rounded-lg border border-gray-200"
                              onError={(e) => {
                                e.target.src = '/placeholder-image.png'; // Fallback image
                              }}
                            />
                          ))}
                          {imageArray.length > 4 && (
                            <div className="w-full h-20 bg-gray-100 rounded-lg flex items-center justify-center text-gray-500 text-sm">
                              +{imageArray.length - 4} more
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="w-full h-20 bg-gray-100 rounded-lg flex items-center justify-center text-gray-500">
                          No Image
                        </div>
                      );
                    })()}
                  </div>

                  {/* Product Details */}
                  <div className="lg:w-2/4 space-y-2">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold text-green-700">{product.title}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusBadgeClass(product.status)}`}>
                        {product.status.charAt(0).toUpperCase() + product.status.slice(1)}
                      </span>
                    </div>
                    
                    <p className="text-green-800"><span className="font-semibold">Price:</span> ${formatPrice(product.price)}</p>
                    <p className="text-green-800"><span className="font-semibold">Brand:</span> {product.brand || 'N/A'}</p>
                    <p className="text-green-800"><span className="font-semibold">Category:</span> {product.catItems}</p>
                    <p className="text-green-800"><span className="font-semibold">Subcategory:</span> {product.subcat}</p>
                    <p className="text-green-800"><span className="font-semibold">Stock:</span> {product.stock}</p>
                    
                    {product.seller && (
                      <div className="bg-green-50 p-2 rounded-lg">
                        <p className="text-green-800"><span className="font-semibold">Seller:</span> {product.seller.full_name}</p>
                        <p className="text-green-600 text-sm">{product.seller.email}</p>
                      </div>
                    )}
                    
                    {product.description && (
                      <p className="text-gray-600 text-sm mt-2">
                        <span className="font-semibold">Description:</span> {product.description.substring(0, 150)}
                        {product.description.length > 150 && '...'}
                      </p>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="lg:w-1/4 flex flex-col gap-2">
                    <p className="text-sm text-gray-500">
                      Created: {new Date(product.createdAt).toLocaleDateString()}
                    </p>
                    
                    {product.status === 'pending' && (
                      <div className="flex flex-col gap-2 mt-4">
                        <button
                          onClick={() => updateProductStatus(product.id, 'approved')}
                          disabled={updatingProducts.has(product.id)}
                          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-semibold shadow-sm transition disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          {updatingProducts.has(product.id) ? 'Updating...' : 'Approve'}
                        </button>
                        <button
                          onClick={() => updateProductStatus(product.id, 'declined')}
                          disabled={updatingProducts.has(product.id)}
                          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-semibold shadow-sm transition disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          {updatingProducts.has(product.id) ? 'Updating...' : 'Decline'}
                        </button>
                      </div>
                    )}
                    
                    {product.status !== 'pending' && (
                      <button
                        onClick={() => updateProductStatus(product.id, 'pending')}
                        disabled={updatingProducts.has(product.id)}
                        className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg font-semibold shadow-sm transition disabled:opacity-60 disabled:cursor-not-allowed mt-4"
                      >
                        {updatingProducts.has(product.id) ? 'Updating...' : 'Reset to Pending'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="text-gray-500 text-lg">
              No {statusFilter} products found.
            </div>
          </div>
        )}

        <ToastContainer />
      </div>
    </AdminLayout>
  );
};

export default ProductApprovals; 