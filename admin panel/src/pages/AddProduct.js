"use client"

import { useState, useEffect } from "react"
import axios from "axios"
import { ToastContainer, toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import AdminLayout from '../components/AdminLayout'

const AddProduct = () => {
  const [productData, setProductData] = useState({
    title: "",
    brand: "",
    price: "",
    description: "",
    catItems: "",
    subcat: "",
    productfor: "for_user",
    stock: "in_stock",
    location_name: "Addis Ababa",
    location_radius: 10,
  })

  const [generalImages, setGeneralImages] = useState([])
  const [generalImagePreviews, setGeneralImagePreviews] = useState([])
  const [colorOptions, setColorOptions] = useState([])
  const [variations, setVariations] = useState([])
  const [categories, setCategories] = useState([])
  const [subcategories, setSubcategories] = useState([])
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState("basic")

  const API_BASE = "https://backend.yeniesuq.com"

  const stockOptions = [
    { value: "in_stock", label: "In Stock" },
    { value: "out_of_stock", label: "Out of Stock" },
    { value: "limited_stock", label: "Limited Stock" },
  ]
  const productfor =[
    { value: "for_user", label: "For User" },
    { value: "for_seller", label: "For Seller" },
  ]

  const variationTypes = [
    { value: "size", label: "Size", options: ["XS", "S", "M", "L", "XL", "XXL", "One Size"] },
    { value: "weight", label: "Weight", options: ["0.5 lb", "1 lb", "2 lb", "5 lb", "10 lb", "1 kg", "2 kg", "5 kg"] },
    {
      value: "level",
      label: "Level",
      options: ["Level 1", "Level 2", "Level 3", "Level 4", "Level 5", "Basic", "Premium", "Pro"],
    },
    { value: "volume", label: "Volume", options: ["250ml", "500ml", "750ml", "1L", "2L", "500g", "1kg"] },
    {
      value: "quantity",
      label: "Quantity",
      options: ["Single", "Pack of 6", "Pack of 12", "Pack of 24", "Dozen", "Half Dozen"],
    },
    { value: "custom", label: "Custom", options: [] },
  ]

  // Fetch categories and subcategories
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [categoriesRes, subcategoriesRes] = await Promise.all([
          axios.get(`${API_BASE}/api/catitem`),
          axios.get(`${API_BASE}/api/subcat`),
        ])
        setCategories(categoriesRes.data)
        setSubcategories(subcategoriesRes.data)
      } catch (error) {
        console.error("Error fetching data:", error)
        toast.error("Failed to load categories")
      }
    }
    fetchData()
  }, [])

  const handleChange = (name, value) => {
    setProductData({ ...productData, [name]: value })
  }

  const handleGeneralImageChange = (e) => {
    const files = Array.from(e.target.files || [])
    setGeneralImages(files)

    // Create previews
    const previewUrls = files.map((file) => URL.createObjectURL(file))
    setGeneralImagePreviews(previewUrls)
  }

  const addColorOption = () => {
    setColorOptions([...colorOptions, { color_name: "", images: [], image_count: 0 }])
  }

  const updateColorOption = (index, field, value) => {
    const updated = [...colorOptions]
    updated[index] = { ...updated[index], [field]: value }
    setColorOptions(updated)
  }

  const removeColorOption = (index) => {
    setColorOptions(colorOptions.filter((_, i) => i !== index))
  }

  const handleColorImageChange = (colorIndex, e) => {
    const files = Array.from(e.target.files || [])
    updateColorOption(colorIndex, "images", files)
    updateColorOption(colorIndex, "image_count", files.length)
  }

  const addVariation = () => {
    setVariations([
      ...variations,
      {
        variation_type: "size",
        variation_value: "",
        color: "",
        price: 0,
        stock: "in_stock",
      },
    ])
  }

  const updateVariation = (index, field, value) => {
    const updated = [...variations]
    updated[index] = { ...updated[index], [field]: value }

    // Reset variation_value when variation_type changes
    if (field === "variation_type") {
      updated[index].variation_value = ""
    }

    setVariations(updated)
  }

  const removeVariation = (index) => {
    setVariations(variations.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!productData.title || !productData.price || !productData.description) {
      toast.error("Please fill in all required fields")
      return
    }

    const formData = new FormData()

    // Add basic product data
    Object.keys(productData).forEach((key) => {
      formData.append(key, productData[key].toString())
    })

    const processedVariations = variations.map((variation) => ({
      [variation.variation_type]: variation.variation_value,
      color: variation.color,
      price: variation.price,
      stock: variation.stock,
    }))
    formData.append("variations", JSON.stringify(processedVariations))

    // Add color options as JSON string (without the actual files)
    const colorOptionsForBackend = colorOptions.map((option) => ({
      color_name: option.color_name,
      image_count: option.image_count,
    }))
    formData.append("color_options", JSON.stringify(colorOptionsForBackend))

    // Add general image count
    formData.append("general_image_count", generalImages.length.toString())

    // Add all images in the correct order: general images first, then color images
    generalImages.forEach((image) => {
      formData.append("images", image)
    })

    colorOptions.forEach((colorOption) => {
      colorOption.images.forEach((image) => {
        formData.append("images", image)
      })
    })

    setLoading(true)
    try {
      const response = await axios.post(`${API_BASE}/api/prod`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })

      toast.success("Product added successfully!")

      // Reset form
      setProductData({
        title: "",
        brand: "",
        price: "",
        description: "",
        catItems: "",
        subcat: "",
        productfor: "for_user",
        stock: "in_stock",
        location_name: "Addis Ababa",
        location_radius: 10,
      })
      setGeneralImages([])
      setGeneralImagePreviews([])
      setColorOptions([])
      setVariations([])
    } catch (error) {
      console.error(error)
      const errorMessage = error.response?.data?.message || "Error adding product. Please try again."
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const tabStyle = (isActive) => `
    px-6 py-3 font-medium text-sm rounded-lg transition-all duration-200 cursor-pointer
    ${
      isActive
        ? "bg-green-600 text-white shadow-lg"
        : "bg-white text-green-700 border border-green-200 hover:bg-green-50"
    }
  `

  const buttonStyle = `
    px-4 py-2 rounded-lg font-medium transition-all duration-200 cursor-pointer
    bg-green-600 text-white hover:bg-green-700 focus:ring-4 focus:ring-green-200
    disabled:opacity-50 disabled:cursor-not-allowed
  `

  const inputStyle = `
    w-full px-3 py-2 border border-green-200 rounded-lg focus:outline-none 
    focus:ring-2 focus:ring-green-400 focus:border-transparent
  `

  const cardStyle = `
    bg-white rounded-lg shadow-md border border-green-100 p-6
  `

  return (
    <AdminLayout>
      <ToastContainer position="top-center" />

      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-green-800 mb-2">Add New Product</h1>
          <p className="text-green-600">Create a comprehensive product listing with variations and images</p>
        </div>

        {/* Main Card */}
        <div className={cardStyle}>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Tab Navigation */}
            <div className="flex flex-wrap gap-2 p-1 bg-green-50 rounded-lg">
              {[
                { id: "basic", label: "Basic Info" },
                { id: "images", label: "Images" },
                { id: "colors", label: "Colors" },
                { id: "variations", label: "Variations" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={tabStyle(activeTab === tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Basic Info Tab */}
            {activeTab === "basic" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-green-700 mb-2">Product Title *</label>
                    <input
                      type="text"
                      value={productData.title}
                      onChange={(e) => handleChange("title", e.target.value)}
                      placeholder="Enter product title"
                      className={inputStyle}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-green-700 mb-2">Brand</label>
                    <input
                      type="text"
                      value={productData.brand}
                      onChange={(e) => handleChange("brand", e.target.value)}
                      placeholder="Enter brand name"
                      className={inputStyle}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-green-700 mb-2">Base Price *</label>
                    <input
                      type="number"
                      step="0.01"
                      value={productData.price}
                      onChange={(e) => handleChange("price", e.target.value)}
                      placeholder="0.00"
                      className={inputStyle}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-green-700 mb-2">Product For</label>
                    <select 
                       value={productData.productfor}
                       onChange={(e) => handleChange("productfor", e.target.value)}
                       className={inputStyle}
                       >
                        {productfor.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-green-700 mb-2">Stock Status</label>
                    <select
                      value={productData.stock}
                      onChange={(e) => handleChange("stock", e.target.value)}
                      className={inputStyle}
                    >
                      {stockOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-green-700 mb-2">Category *</label>
                    <select
                      value={productData.catItems}
                      onChange={(e) => handleChange("catItems", e.target.value)}
                      className={inputStyle}
                      required
                    >
                      <option value="">Select category</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-green-700 mb-2">Subcategory *</label>
                    <select
                      value={productData.subcat}
                      onChange={(e) => handleChange("subcat", e.target.value)}
                      className={inputStyle}
                      required
                    >
                      <option value="">Select subcategory</option>
                      {subcategories.map((subcat) => (
                        <option key={subcat.id} value={subcat.id}>
                          {subcat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-green-700 mb-2">Description *</label>
                  <textarea
                    value={productData.description}
                    onChange={(e) => handleChange("description", e.target.value)}
                    placeholder="Enter product description"
                    rows={4}
                    className={inputStyle}
                    required
                  />
                </div>
              </div>
            )}

            {/* Images Tab */}
            {activeTab === "images" && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-green-700 mb-2">General Product Images</label>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleGeneralImageChange}
                    className={`${inputStyle} file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-yellow-100 file:text-green-700 hover:file:bg-yellow-200`}
                  />
                  {generalImagePreviews.length > 0 && (
                    <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                      {generalImagePreviews.map((src, index) => (
                        <div key={index} className="relative">
                          <img
                            src={src || "/placeholder.svg"}
                            alt={`Preview ${index}`}
                            className="w-full h-24 object-cover rounded-lg border-2 border-green-200"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Colors Tab */}
            {activeTab === "colors" && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-green-800">Color Options</h3>
                  <button type="button" onClick={addColorOption} className={`${buttonStyle} flex items-center gap-2`}>
                    <span className="text-lg">+</span>
                    Add Color
                  </button>
                </div>

                {colorOptions.map((colorOption, index) => (
                  <div key={index} className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-4">
                      <h4 className="font-medium text-green-800">Color Option {index + 1}</h4>
                      <button
                        type="button"
                        onClick={() => removeColorOption(index)}
                        className="text-red-600 hover:text-red-800 font-bold text-lg"
                      >
                        ×
                      </button>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-green-700 mb-2">Color Name</label>
                        <input
                          type="text"
                          value={colorOption.color_name}
                          onChange={(e) => updateColorOption(index, "color_name", e.target.value)}
                          placeholder="e.g., Red, Blue, Black"
                          className={inputStyle}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-green-700 mb-2">Images for this color</label>
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={(e) => handleColorImageChange(index, e)}
                          className={`${inputStyle} file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-yellow-100 file:text-green-700 hover:file:bg-yellow-200`}
                        />
                        {colorOption.images.length > 0 && (
                          <div className="mt-2 flex items-center gap-2 text-green-600">
                            <span className="text-sm">📷 {colorOption.images.length} image(s) selected</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Variations Tab */}
            {activeTab === "variations" && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-green-800">Product Variations</h3>
                  <button type="button" onClick={addVariation} className={`${buttonStyle} flex items-center gap-2`}>
                    <span className="text-lg">+</span>
                    Add Variation
                  </button>
                </div>

                {variations.map((variation, index) => (
                  <div key={index} className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-4">
                      <h4 className="font-medium text-green-800">Variation {index + 1}</h4>
                      <button
                        type="button"
                        onClick={() => removeVariation(index)}
                        className="text-red-600 hover:text-red-800 font-bold text-lg"
                      >
                        ×
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-green-700 mb-2">Variation Type</label>
                        <select
                          value={variation.variation_type}
                          onChange={(e) => updateVariation(index, "variation_type", e.target.value)}
                          className={inputStyle}
                        >
                          {variationTypes.map((type) => (
                            <option key={type.value} value={type.value}>
                              {type.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-green-700 mb-2">
                          {variationTypes.find((t) => t.value === variation.variation_type)?.label || "Value"}
                        </label>
                        {variation.variation_type === "custom" ? (
                          <input
                            type="text"
                            value={variation.variation_value}
                            onChange={(e) => updateVariation(index, "variation_value", e.target.value)}
                            placeholder="Enter custom value"
                            className={inputStyle}
                          />
                        ) : (
                          <select
                            value={variation.variation_value}
                            onChange={(e) => updateVariation(index, "variation_value", e.target.value)}
                            className={inputStyle}
                          >
                            <option value="">Select value</option>
                            {variationTypes
                              .find((t) => t.value === variation.variation_type)
                              ?.options.map((option) => (
                                <option key={option} value={option}>
                                  {option}
                                </option>
                              ))}
                          </select>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-green-700 mb-2">Color</label>
                        <input
                          type="text"
                          value={variation.color}
                          onChange={(e) => updateVariation(index, "color", e.target.value)}
                          placeholder="Color name"
                          className={inputStyle}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-green-700 mb-2">Price</label>
                        <input
                          type="number"
                          step="0.01"
                          value={variation.price}
                          onChange={(e) => updateVariation(index, "price", Number.parseFloat(e.target.value) || 0)}
                          placeholder="0.00"
                          className={inputStyle}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-green-700 mb-2">Stock</label>
                        <select
                          value={variation.stock}
                          onChange={(e) => updateVariation(index, "stock", e.target.value)}
                          className={inputStyle}
                        >
                          {stockOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Submit Button */}
            <div className="flex justify-end pt-6 border-t border-green-200">
              <button
                type="submit"
                disabled={loading}
                className={`${buttonStyle} px-8 py-3 text-lg ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                {loading ? "Adding Product..." : "Add Product"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AdminLayout>
  )
}

export default AddProduct
