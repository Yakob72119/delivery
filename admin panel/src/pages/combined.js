"use client"

import { useState, useEffect, useRef } from "react"
import axios from "axios"
import { ToastContainer, toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import AdminLayout from '../components/AdminLayout';
import {
  Package,
  Camera,
  CheckCircle,
  ArrowRight,
  Plus,
  Smartphone,
  Tag,
  DollarSign,
  Palette,
  Ruler,
  Building,
  Mail,
  FileText,
  Grid3X3,
  Layers,
  ImageIcon,
  RotateCcw,
  Zap,
} from "lucide-react"

const CombinedProductUOM = () => {
  // Step management
  const [currentStep, setCurrentStep] = useState(1)
  const [createdProduct, setCreatedProduct] = useState(null)

  // Product form state
  const [productData, setProductData] = useState({
    title: "",
    sku: "",
    color: "",
    size: "",
    brand: "",
    price: "",
    description: "",
    catItems: "",
    subcat: "",
    seller_email: "",
  })
  const [images, setImages] = useState([])
  const [previewImages, setPreviewImages] = useState([])
  const [categories, setCategories] = useState([])
  const [subcategories, setSubcategories] = useState([])
  const [productLoading, setProductLoading] = useState(false)

  // UOM form state
  const [type, setType] = useState("size")
  const [value, setValue] = useState("")
  const [uomPrice, setUomPrice] = useState("")
  const [stock, setStock] = useState("in_stock")
  const [uomImage, setUomImage] = useState(null)
  const fileInputRef = useRef(null)
  const [uomLoading, setUomLoading] = useState(false)

  const API_BASE = "https://backend.yeniesuq.com"

  // Helper function to parse the first image from the product data
  const parseFirstImage = (imageJsonString, baseUrl) => {
    if (!imageJsonString) return null
    try {
      let imagesArray
      if (Array.isArray(imageJsonString)) {
        imagesArray = imageJsonString
      } else if (typeof imageJsonString === "string") {
        imagesArray = JSON.parse(imageJsonString)
      } else {
        return null
      }

      if (Array.isArray(imagesArray) && imagesArray.length > 0) {
        const path = imagesArray[0]
        if (typeof path === "string") {
          if (path.startsWith("http://") || path.startsWith("https://")) {
            return path
          }
          if (path.startsWith("/")) {
            return `${baseUrl}${path}`
          }
        }
      }
    } catch (e) {
      console.error("Failed to parse product image JSON string:", imageJsonString, "Error:", e)
    }
    return null
  }

  // Fetch categories and subcategories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get(`${API_BASE}/api/catitem`)
        setCategories(response.data)
      } catch (error) {
        console.error("Error fetching categories:", error)
      }
    }
    fetchCategories()
  }, [])

  useEffect(() => {
    const fetchSubcategories = async () => {
      try {
        const response = await axios.get(`${API_BASE}/api/subcat`)
        setSubcategories(response.data)
      } catch (error) {
        console.error("Error fetching subcategories:", error)
      }
    }
    fetchSubcategories()
  }, [])

  // Product form handlers
  const handleProductChange = (e) => {
    const { name, value } = e.target
    setProductData({ ...productData, [name]: value })
  }

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files)
    setImages(files)
    const previewUrls = files.map((file) => URL.createObjectURL(file))
    setPreviewImages(previewUrls)
  }

  // Product submission
  const handleProductSubmit = async (e) => {
    e.preventDefault()
    const formData = new FormData()
    Object.keys(productData).forEach((key) => {
      formData.append(key, productData[key])
    })
    images.forEach((image) => {
      formData.append("image", image)
    })

    setProductLoading(true)
    try {
      const response = await axios.post(`${API_BASE}/api/prod/add`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })

      const newProduct = response.data.product || response.data
      setCreatedProduct({
        ...newProduct,
        name: newProduct.title || newProduct.name || "New Product",
        image_url: parseFirstImage(newProduct.image, API_BASE),
      })

      toast.success("🎉 Product created! Now add your UOMs", {
        position: "top-center",
      })

      // Move to step 2 (UOM creation)
      setCurrentStep(2)
    } catch (error) {
      console.error(error)
      if (error.response && error.response.data.errors) {
        const validationErrors = error.response.data.errors.join(", ")
        toast.error(`❌ ${validationErrors}`, {
          position: "top-center",
        })
      } else {
        toast.error("❌ Error adding product. Please try again.", {
          position: "top-center",
        })
      }
    } finally {
      setProductLoading(false)
    }
  }

  // UOM submission
  const handleUOMSubmit = async (e) => {
    e.preventDefault()
    if (!createdProduct || !value || !uomPrice) {
      toast.error("Please fill in UOM value and price.")
      return
    }

    const formData = new FormData()
    formData.append("product_id", createdProduct.id)
    formData.append("type", type)
    formData.append("value", value)
    formData.append("price", uomPrice)
    formData.append("stock", stock)
    if (uomImage) {
      formData.append("image", uomImage)
    }

    setUomLoading(true)
    try {
      await axios.post(`${API_BASE}/api/uoms`, formData)
      toast.success(`✅ ${type}: ${value} added successfully!`)

      // Clear UOM form for next entry
      setValue("")
      setUomPrice("")
      setUomImage(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    } catch (error) {
      console.error("Error creating UOM:", error.response?.data || error.message)
      toast.error(error.response?.data?.message || "Failed to create UOM. Please try again.")
    } finally {
      setUomLoading(false)
    }
  }

  // Reset everything to start over
  const handleStartOver = () => {
    setCurrentStep(1)
    setCreatedProduct(null)
    setProductData({
      title: "",
      sku: "",
      color: "",
      size: "",
      brand: "",
      price: "",
      description: "",
      catItems: "",
      subcat: "",
      seller_email: "",
    })
    setImages([])
    setPreviewImages([])
    setValue("")
    setUomPrice("")
    setType("size")
    setStock("in_stock")
    setUomImage(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const getFieldIcon = (fieldName) => {
    const icons = {
      title: <Package className="w-5 h-5" />,
      sku: <Tag className="w-5 h-5" />,
      color: <Palette className="w-5 h-5" />,
      size: <Ruler className="w-5 h-5" />,
      brand: <Building className="w-5 h-5" />,
      price: <DollarSign className="w-5 h-5" />,
      seller_email: <Mail className="w-5 h-5" />,
      description: <FileText className="w-5 h-5" />,
      catItems: <Grid3X3 className="w-5 h-5" />,
      subcat: <Layers className="w-5 h-5" />,
    }
    return icons[fieldName] || <Package className="w-5 h-5" />
  }

  return (
    <AdminLayout>
      <ToastContainer
        position="top-center"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />

      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-gold-600 text-white p-6 pb-8">
        <div className="flex items-center justify-center space-x-2 mb-4">
          <Smartphone className="w-8 h-8" />
          <h1 className="text-2xl font-bold">Product Creator</h1>
        </div>

        {/* Modern Progress indicator */}
        <div className="max-w-sm mx-auto">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <div
                className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 ${
                  currentStep >= 1 ? "bg-white text-green-600 shadow-lg scale-110" : "bg-green-400 text-white"
                }`}
              >
                {currentStep > 1 ? <CheckCircle className="w-6 h-6" /> : "1"}
              </div>
              <span className="text-sm font-medium">Product</span>
            </div>

            <div
              className={`h-1 flex-1 mx-4 rounded-full transition-all duration-500 ${
                currentStep >= 2 ? "bg-white" : "bg-green-400"
              }`}
            >
              <div
                className={`h-full bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full transition-all duration-500 ${
                  currentStep >= 2 ? "w-full" : "w-0"
                }`}
              ></div>
            </div>

            <div className="flex items-center space-x-2">
              <div
                className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 ${
                  currentStep >= 2 ? "bg-white text-green-600 shadow-lg scale-110" : "bg-green-400 text-white"
                }`}
              >
                {currentStep >= 2 ? <Zap className="w-6 h-6" /> : "2"}
              </div>
              <span className="text-sm font-medium">UOMs</span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 -mt-4">
        {/* Step 1: Add Product */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-green-100">
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-gradient-to-r from-green-500 to-yellow-500 p-3 rounded-xl">
                  <Package className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">Create Product</h2>
                  <p className="text-gray-500 text-sm">Fill in your product details</p>
                </div>
              </div>

              <form onSubmit={handleProductSubmit} className="space-y-5">
                {[
                  { label: "Product Title", name: "title", type: "text", required: true },
                  { label: "SKU (Optional)", name: "sku", type: "text", required: false },
                  { label: "Color", name: "color", type: "text", required: true },
                  { label: "Size", name: "size", type: "text", required: true },
                  { label: "Brand", name: "brand", type: "text", required: true },
                  { label: "Price (ETB)", name: "price", type: "number", required: true },
                  { label: "Seller Email", name: "seller_email", type: "email", required: true },
                ].map(({ label, name, type, required }) => (
                  <div key={name} className="space-y-2">
                    <label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                      {getFieldIcon(name)}
                      <span>{label}</span>
                    </label>
                    <div className="relative">
                      <input
                        type={type}
                        name={name}
                        value={productData[name]}
                        onChange={handleProductChange}
                        required={required}
                        className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:ring-0 transition-colors bg-gray-50 focus:bg-white"
                        placeholder={`Enter ${label.toLowerCase()}`}
                      />
                    </div>
                  </div>
                ))}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                      <Grid3X3 className="w-5 h-5" />
                      <span>Category</span>
                    </label>
                    <select
                      name="catItems"
                      value={productData.catItems}
                      onChange={handleProductChange}
                      required
                      className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:ring-0 transition-colors bg-gray-50 focus:bg-white"
                    >
                      <option value="">Select Category</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                      <Layers className="w-5 h-5" />
                      <span>Subcategory</span>
                    </label>
                    <select
                      name="subcat"
                      value={productData.subcat}
                      onChange={handleProductChange}
                      required
                      className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:ring-0 transition-colors bg-gray-50 focus:bg-white"
                    >
                      <option value="">Select Subcategory</option>
                      {subcategories.map((subcat) => (
                        <option key={subcat.id} value={subcat.id}>
                          {subcat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                    <FileText className="w-5 h-5" />
                    <span>Description</span>
                  </label>
                  <textarea
                    name="description"
                    value={productData.description}
                    onChange={handleProductChange}
                    required
                    rows={4}
                    className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:ring-0 transition-colors bg-gray-50 focus:bg-white resize-none"
                    placeholder="Describe your product..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                    <Camera className="w-5 h-5" />
                    <span>Product Images</span>
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      multiple
                      onChange={handleImageChange}
                      required
                      accept="image/*"
                      className="w-full p-4 border-2 border-dashed border-green-300 rounded-xl focus:border-green-500 focus:ring-0 transition-colors bg-green-50 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-100 file:text-green-700 hover:file:bg-green-200"
                    />
                  </div>

                  {previewImages.length > 0 && (
                    <div className="grid grid-cols-3 gap-3 mt-4">
                      {previewImages.map((src, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={src || "/placeholder.svg"}
                            alt={`Preview ${index}`}
                            className="w-full h-24 object-cover rounded-lg shadow-md group-hover:shadow-lg transition-shadow"
                          />
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 rounded-lg transition-all"></div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={productLoading}
                  className="w-full bg-gradient-to-r from-green-600 to-yellow-600 text-white py-4 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:transform-none flex items-center justify-center space-x-2"
                >
                  {productLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>Creating Product...</span>
                    </>
                  ) : (
                    <>
                      <span>Create Product</span>
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Step 2: Add UOMs */}
        {currentStep === 2 && createdProduct && (
          <div className="space-y-6">
            {/* Product Success Card */}
            <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl shadow-xl p-6 text-white">
              <div className="flex items-center space-x-3 mb-4">
                <CheckCircle className="w-8 h-8" />
                <div>
                  <h3 className="text-lg font-bold">Product Created!</h3>
                  <p className="text-green-100 text-sm">{createdProduct.name}</p>
                </div>
              </div>

              <div className="flex items-center space-x-4 bg-white bg-opacity-20 rounded-xl p-4">
                {createdProduct.image_url ? (
                  <img
                    src={createdProduct.image_url || "/placeholder.svg"}
                    alt={createdProduct.name}
                    className="w-16 h-16 object-cover rounded-lg border-2 border-white"
                  />
                ) : (
                  <div className="w-16 h-16 bg-white bg-opacity-30 rounded-lg flex items-center justify-center">
                    <ImageIcon className="w-8 h-8 text-white" />
                  </div>
                )}
                <div>
                  <p className="font-semibold">{createdProduct.name}</p>
                  <p className="text-green-100 text-sm">Base Price: {createdProduct.price} ETB</p>
                </div>
              </div>
            </div>

            {/* UOM Form */}
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-green-100">
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-gradient-to-r from-orange-500 to-red-500 p-3 rounded-xl">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">Add UOM</h2>
                  <p className="text-gray-500 text-sm">Create units of measurement</p>
                </div>
              </div>

              <form onSubmit={handleUOMSubmit} className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">UOM Type</label>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value)}
                      className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:ring-0 transition-colors bg-gray-50 focus:bg-white"
                    >
                      <option value="size">Size</option>
                      <option value="volume">Volume</option>
                      <option value="weight">Weight</option>
                      <option value="level">Level</option>
                      <option value="piece">Piece</option>
                      <option value="pack">Pack</option>
                      <option value="box">Box</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Stock Status</label>
                    <select
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:ring-0 transition-colors bg-gray-50 focus:bg-white"
                    >
                      <option value="in_stock">✅ In Stock</option>
                      <option value="out_of_stock">❌ Out of Stock</option>
                      <option value="limited_stock">⚠️ Limited Stock</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Value *</label>
                  <input
                    type="text"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    required
                    className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:ring-0 transition-colors bg-gray-50 focus:bg-white"
                    placeholder="e.g., Medium, 500ml, 1kg, 6-pack"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Price for this UOM (ETB) *</label>
                  <input
                    type="number"
                    value={uomPrice}
                    onChange={(e) => setUomPrice(e.target.value)}
                    required
                    step="0.01"
                    min="0"
                    className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:ring-0 transition-colors bg-gray-50 focus:bg-white"
                    placeholder="100.00"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">UOM Image (Optional)</label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => setUomImage(e.target.files[0])}
                    className="w-full p-4 border-2 border-dashed border-orange-300 rounded-xl focus:border-orange-500 focus:ring-0 transition-colors bg-orange-50 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-100 file:text-orange-700 hover:file:bg-orange-200"
                  />
                </div>

                <div className="flex space-x-3">
                  <button
                    type="submit"
                    disabled={uomLoading}
                    className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white py-4 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:transform-none flex items-center justify-center space-x-2"
                  >
                    {uomLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        <span>Adding...</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-5 h-5" />
                        <span>Add UOM</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleStartOver}
                    className="bg-gray-500 text-white py-4 px-6 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200 flex items-center justify-center"
                  >
                    <RotateCcw className="w-5 h-5" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Bottom spacing for mobile */}
      <div className="h-8"></div>
    </AdminLayout>
  )
}

export default CombinedProductUOM
