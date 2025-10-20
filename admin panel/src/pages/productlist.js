"use client"

import { useState, useEffect } from "react"
import axios from "axios"
import { ToastContainer, toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import AdminLayout from '../components/AdminLayout'

const ProductList = () => {
  const [products, setProducts] = useState([])
  const [filteredProducts, setFilteredProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterCategory, setFilterCategory] = useState("")
  const [filterStock, setFilterStock] = useState("")
  const [sortBy, setSortBy] = useState("title")
  const [sortOrder, setSortOrder] = useState("asc")
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(10)
  const [categories, setCategories] = useState([])
  const [viewMode, setViewMode] = useState("cards") // 'cards' or 'table'
  const [showFilters, setShowFilters] = useState(false)

  const API_BASE = "https://backend.yeniesuq.com"

  const stockOptions = [
    { value: "", label: "All Stock Status" },
    { value: "in_stock", label: "In Stock" },
    { value: "out_of_stock", label: "Out of Stock" },
    { value: "limited_stock", label: "Limited Stock" },
  ]

  // Fetch all products and categories
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          axios.get(`${API_BASE}/api/prod`),
          axios.get(`${API_BASE}/api/catitem`),
        ])
        setProducts(productsRes.data)
        setFilteredProducts(productsRes.data)
        setCategories(categoriesRes.data)
      } catch (error) {
        console.error("Error fetching data:", error)
        toast.error("Failed to fetch products.")
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  // Filter and search products
  useEffect(() => {
    let filtered = [...products]

    // Search by ID, title, or brand
    if (searchTerm) {
      filtered = filtered.filter(
        (product) =>
          product.id.toString().includes(searchTerm.toLowerCase()) ||
          product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (product.brand && product.brand.toLowerCase().includes(searchTerm.toLowerCase())),
      )
    }

    // Filter by category
    if (filterCategory) {
      filtered = filtered.filter((product) => product.catItems === filterCategory)
    }

    // Filter by stock status
    if (filterStock) {
      filtered = filtered.filter((product) => product.stock === filterStock)
    }

    // Sort products
    filtered.sort((a, b) => {
      let aValue = a[sortBy]
      let bValue = b[sortBy]

      // Handle different data types
      if (sortBy === "price") {
        aValue = Number.parseFloat(aValue) || 0
        bValue = Number.parseFloat(bValue) || 0
      } else if (sortBy === "created_at") {
        aValue = new Date(aValue)
        bValue = new Date(bValue)
      } else {
        aValue = aValue?.toString().toLowerCase() || ""
        bValue = bValue?.toString().toLowerCase() || ""
      }

      if (sortOrder === "asc") {
        return aValue > bValue ? 1 : -1
      } else {
        return aValue < bValue ? 1 : -1
      }
    })

    setFilteredProducts(filtered)
    setCurrentPage(1) // Reset to first page when filtering
  }, [products, searchTerm, filterCategory, filterStock, sortBy, sortOrder])

  // Delete product
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return

    try {
      await axios.delete(`${API_BASE}/api/prod/${id}`)
      setProducts(products.filter((product) => product.id !== id))
      toast.success("Product deleted successfully.")
    } catch (error) {
      console.error("Error deleting product:", error)
      toast.error("Failed to delete product.")
    }
  }

  // Get current page products
  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentProducts = filteredProducts.slice(indexOfFirstItem, indexOfLastItem)
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage)

  // Change page
  const paginate = (pageNumber) => setCurrentPage(pageNumber)

  // Get stock status badge style
  const getStockBadge = (stock) => {
    const styles = {
      in_stock: "bg-green-100 text-green-800 border-green-200",
      out_of_stock: "bg-red-100 text-red-800 border-red-200",
      limited_stock: "bg-yellow-100 text-yellow-800 border-yellow-200",
    }
    return `px-2 py-1 rounded-full text-xs font-medium border ${styles[stock] || "bg-gray-100 text-gray-800"}`
  }

  // Get category name
  const getCategoryName = (categoryId) => {
    const category = categories.find((cat) => cat.id === categoryId)
    return category ? category.name : "Unknown"
  }

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const inputStyle = `
    w-full px-3 py-2 border border-green-200 rounded-lg focus:outline-none 
    focus:ring-2 focus:ring-green-400 focus:border-transparent text-sm
  `

  const buttonStyle = `
    px-4 py-2 rounded-lg font-medium transition-all duration-200 cursor-pointer
    bg-green-600 text-white hover:bg-green-700 focus:ring-4 focus:ring-green-200
    disabled:opacity-50 disabled:cursor-not-allowed text-sm
  `

  if (loading) {
    return (
      <AdminLayout>
        <div className="min-h-screen bg-gradient-to-br from-green-50 to-yellow-50 flex items-center justify-center p-4">
          <div className="text-green-700 text-lg text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-700 mx-auto mb-4"></div>
            Loading products...
          </div>
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <ToastContainer position="top-center" />

      {/* Mobile Header */}
      <div className="sticky top-0 bg-white shadow-md border-b border-green-100 z-10">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-xl font-bold text-green-800">Products</h1>
            <div className="flex items-center gap-2">
              {/* View Mode Toggle */}
              <div className="flex bg-green-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode("cards")}
                  className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                    viewMode === "cards" ? "bg-green-600 text-white" : "text-green-700"
                  }`}
                >
                  Cards
                </button>
                <button
                  onClick={() => setViewMode("table")}
                  className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                    viewMode === "table" ? "bg-green-600 text-white" : "text-green-700"
                  }`}
                >
                  Table
                </button>
              </div>

              {/* Filter Toggle */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  showFilters ? "bg-green-600 text-white" : "bg-green-100 text-green-700"
                }`}
              >
                Filters
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mb-3">
            <input
              type="text"
              placeholder="Search by ID, name, or brand..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={inputStyle}
            />
          </div>

          {/* Collapsible Filters */}
          {showFilters && (
            <div className="space-y-3 pb-3 border-t border-green-100 pt-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-green-700 mb-1">Category</label>
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className={inputStyle}
                  >
                    <option value="">All Categories</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-green-700 mb-1">Stock</label>
                  <select value={filterStock} onChange={(e) => setFilterStock(e.target.value)} className={inputStyle}>
                    {stockOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="block text-xs font-medium text-green-700 mb-1">Sort By</label>
                  <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className={inputStyle}>
                    <option value="title">Name</option>
                    <option value="price">Price</option>
                    <option value="created_at">Date</option>
                    <option value="stock">Stock</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
                    className="px-3 py-2 bg-yellow-100 text-green-700 rounded-lg hover:bg-yellow-200 transition-colors text-sm"
                    title={`Sort ${sortOrder === "asc" ? "Descending" : "Ascending"}`}
                  >
                    {sortOrder === "asc" ? "↑" : "↓"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Results Summary */}
          <div className="text-xs text-green-600 text-center">
            {filteredProducts.length} of {products.length} products
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Card View (Mobile Optimized) */}
        {viewMode === "cards" && (
          <div className="space-y-4">
            {currentProducts.length > 0 ? (
              currentProducts.map((product) => (
                <div key={product.id} className="bg-white rounded-lg shadow-md border border-green-100 p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-green-800 text-sm truncate">{product.title}</h3>
                      {product.brand && <p className="text-xs text-green-600 mt-1">{product.brand}</p>}
                    </div>
                    <div className="ml-3 text-right">
                      <div className="text-lg font-bold text-green-800">
                        ${Number.parseFloat(product.price || 0).toFixed(2)}
                      </div>
                      <div className="text-xs text-green-600">#{product.id}</div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className={getStockBadge(product.stock)}>
                      {product.stock?.replace("_", " ").toUpperCase() || "UNKNOWN"}
                    </span>
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                      {getCategoryName(product.catItems)}
                    </span>
                    {product.variations?.length > 0 && (
                      <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full text-xs">
                        {product.variations.length} variations
                      </span>
                    )}
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="text-xs text-green-600">
                      {product.created_at ? formatDate(product.created_at) : "N/A"}
                    </div>
                    <div className="flex gap-2">
                      <a
                        href={`/edit-product/${product.id}`}
                        className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-xs"
                      >
                        Edit
                      </a>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-xs"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <div className="text-green-600 mb-2">📦</div>
                <p className="text-green-600">
                  {searchTerm || filterCategory || filterStock
                    ? "No products found matching your criteria."
                    : "No products available."}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Table View (Responsive) */}
        {viewMode === "table" && (
          <div className="bg-white rounded-lg shadow-md border border-green-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-green-600 text-white">
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-medium">Product</th>
                    <th className="px-3 py-2 text-left text-xs font-medium">Price</th>
                    <th className="px-3 py-2 text-left text-xs font-medium">Stock</th>
                    <th className="px-3 py-2 text-center text-xs font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-green-100">
                  {currentProducts.length > 0 ? (
                    currentProducts.map((product, index) => (
                      <tr
                        key={product.id}
                        className={`hover:bg-green-50 transition-colors ${index % 2 === 0 ? "bg-white" : "bg-green-25"}`}
                      >
                        <td className="px-3 py-3">
                          <div>
                            <div className="font-medium text-green-800 text-sm truncate max-w-32">{product.title}</div>
                            <div className="text-xs text-green-600">#{product.id}</div>
                            {product.brand && <div className="text-xs text-green-600">{product.brand}</div>}
                          </div>
                        </td>
                        <td className="px-3 py-3 text-sm font-medium text-green-800">
                          ${Number.parseFloat(product.price || 0).toFixed(2)}
                        </td>
                        <td className="px-3 py-3">
                          <span className={getStockBadge(product.stock)}>
                            {product.stock?.replace("_", " ").substring(0, 3).toUpperCase() || "UNK"}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex gap-1 justify-center">
                            <a
                              href={`/edit-product/${product.id}`}
                              className="px-2 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 transition-colors"
                            >
                              Edit
                            </a>
                            <button
                              onClick={() => handleDelete(product.id)}
                              className="px-2 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-700 transition-colors"
                            >
                              Del
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="px-3 py-8 text-center text-green-600 text-sm">
                        {searchTerm || filterCategory || filterStock
                          ? "No products found matching your criteria."
                          : "No products available."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Mobile Pagination */}
        {totalPages > 1 && (
          <div className="mt-6">
            <div className="flex justify-center items-center gap-2 mb-2">
              <button
                onClick={() => paginate(currentPage - 1)}
                disabled={currentPage === 1}
                className={`px-3 py-2 rounded-lg text-sm ${
                  currentPage === 1
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-white text-green-700 border border-green-200 hover:bg-green-50"
                }`}
              >
                ‹
              </button>

              <span className="px-3 py-2 text-sm text-green-700">
                {currentPage} of {totalPages}
              </span>

              <button
                onClick={() => paginate(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`px-3 py-2 rounded-lg text-sm ${
                  currentPage === totalPages
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-white text-green-700 border border-green-200 hover:bg-green-50"
                }`}
              >
                ›
              </button>
            </div>

            {/* Page Jump for larger screens */}
            <div className="hidden sm:flex justify-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum
                if (totalPages <= 5) {
                  pageNum = i + 1
                } else if (currentPage <= 3) {
                  pageNum = i + 1
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i
                } else {
                  pageNum = currentPage - 2 + i
                }

                return (
                  <button
                    key={pageNum}
                    onClick={() => paginate(pageNum)}
                    className={`px-3 py-2 rounded-lg text-sm ${
                      currentPage === pageNum
                        ? "bg-green-600 text-white"
                        : "bg-white text-green-700 border border-green-200 hover:bg-green-50"
                    }`}
                  >
                    {pageNum}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Floating Add Button */}
        <div className="fixed bottom-6 right-6">
          <a
            href="/add-product"
            className="flex items-center justify-center w-14 h-14 bg-green-600 text-white rounded-full shadow-lg hover:bg-green-700 transition-colors"
          >
            <span className="text-2xl">+</span>
          </a>
        </div>
      </div>
    </AdminLayout>
  )
}

export default ProductList
