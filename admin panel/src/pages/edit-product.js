"use client"

import { useState, useEffect } from "react"
import axios from "axios"
import { useParams, useNavigate } from "react-router-dom"
import { ToastContainer, toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import AdminLayout from '../components/AdminLayout'

const EditProduct = () => {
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

  const [existingGeneralImages, setExistingGeneralImages] = useState([])
  const [newGeneralImages, setNewGeneralImages] = useState([])
  const [newGeneralImagePreviews, setNewGeneralImagePreviews] = useState([])

  const [existingColorOptions, setExistingColorOptions] = useState([])
  const [newColorOptions, setNewColorOptions] = useState([])
  const [existingVariations, setExistingVariations] = useState([])
  const [newVariations, setNewVariations] = useState([])

  const [categories, setCategories] = useState([])
  const [subcategories, setSubcategories] = useState([])
  const [loading, setLoading] = useState(false)
  const [updating, setUpdating] = useState(false)
  const [activeTab, setActiveTab] = useState("basic")

  const API_BASE = "https://backend.yeniesuq.com"
  const { id } = useParams()
  const navigate = useNavigate()

  const stockOptions = [
    { value: "in_stock", label: "In Stock" },
    { value: "out_of_stock", label: "Out of Stock" },
    { value: "limited_stock", label: "Limited Stock" },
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

  // Fetch product data
  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true)
      try {
        const response = await axios.get(`${API_BASE}/api/prod/${id}`)
        const product = response.data

        setProductData({
          title: product.title || "",
          brand: product.brand || "",
          price: product.price || "",
          description: product.description || "",
          catItems: product.catItems || "",
          subcat: product.subcat || "",
          productfor: product.productfor || "for_user",
          stock: product.stock || "in_stock",
          location_name: product.location_name || "Addis Ababa",
          location_radius: product.location_radius || 10,
        })

        // Ensure image is an array
        const imageArray = Array.isArray(product.image) ? product.image : []
        setExistingGeneralImages(imageArray)

        // Ensure color_options is an array
        const colorOptionsArray = Array.isArray(product.color_options) ? product.color_options : []
        setExistingColorOptions(colorOptionsArray)

        // Handle existing variations - convert backend format to frontend format
        const variationsArray = Array.isArray(product.variations) ? product.variations : []
        const convertedVariations = variationsArray.map((variation) => {
          // Find the variation type (size, weight, level, etc.)
          const variationType =
            Object.keys(variation).find((key) => key !== "color" && key !== "price" && key !== "stock") || "size"

          return {
            variation_type: variationType,
            variation_value: variation[variationType] || "",
            color: variation.color || "",
            price: variation.price || 0,
            stock: variation.stock || "in_stock",
          }
        })
        setExistingVariations(convertedVariations)
      } catch (error) {
        console.error("Error fetching product:", error)
        toast.error("Failed to fetch product")
      } finally {
        setLoading(false)
      }
    }

    fetchProduct()
  }, [id])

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

  const handleNewGeneralImageChange = (e) => {
    const files = Array.from(e.target.files || [])
    setNewGeneralImages(files)

    // Create previews
    const previewUrls = files.map((file) => URL.createObjectURL(file))
    setNewGeneralImagePreviews(previewUrls)
  }

  const removeExistingGeneralImage = (index) => {
    setExistingGeneralImages(existingGeneralImages.filter((_, i) => i !== index))
  }

  const addNewColorOption = () => {
    setNewColorOptions([...newColorOptions, { color_name: "", images: [], image_count: 0 }])
  }

  const updateNewColorOption = (index, field, value) => {
    const updated = [...newColorOptions]
    updated[index] = { ...updated[index], [field]: value }
    setNewColorOptions(updated)
  }

  const removeNewColorOption = (index) => {
    setNewColorOptions(newColorOptions.filter((_, i) => i !== index))
  }

  const removeExistingColorOption = (index) => {
    setExistingColorOptions(existingColorOptions.filter((_, i) => i !== index))
  }

  const handleNewColorImageChange = (colorIndex, e) => {
    const files = Array.from(e.target.files || [])
    updateNewColorOption(colorIndex, "images", files)
    updateNewColorOption(colorIndex, "image_count", files.length)
  }

  const addNewVariation = () => {
    setNewVariations([
      ...newVariations,
      {
        variation_type: "size",
        variation_value: "",
        color: "",
        price: 0,
        stock: "in_stock",
      },
    ])
  }

  const updateNewVariation = (index, field, value) => {
    const updated = [...newVariations]
    updated[index] = { ...updated[index], [field]: value }

    if (field === "variation_type") {
      updated[index].variation_value = ""
    }

    setNewVariations(updated)
  }

  const updateExistingVariation = (index, field, value) => {
    const updated = [...existingVariations]
    updated[index] = { ...updated[index], [field]: value }

    if (field === "variation_type") {
      updated[index].variation_value = ""
    }

    setExistingVariations(updated)
  }

  const removeNewVariation = (index) => {
    setNewVariations(newVariations.filter((_, i) => i !== index))
  }

  const removeExistingVariation = (index) => {
    setExistingVariations(existingVariations.filter((_, i) => i !== index))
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

    // Combine existing and new variations, convert to backend format
    const allVariations = [...existingVariations, ...newVariations]
    const processedVariations = allVariations.map((variation) => ({
      [variation.variation_type]: variation.variation_value,
      color: variation.color,
      price: variation.price,
      stock: variation.stock,
    }))
    formData.append("variations", JSON.stringify(processedVariations))

    // Handle existing images to keep
    formData.append("existingImages", JSON.stringify(existingGeneralImages))

    // Combine existing and new color options
    const allColorOptions = [...existingColorOptions, ...newColorOptions]
    const colorOptionsForBackend = allColorOptions.map((option) => ({
      color_name: option.color_name,
      image_count: option.image_count || 0,
      images: option.images || [], // Ensure images is always an array
    }))
    formData.append("color_options", JSON.stringify(colorOptionsForBackend))

    // Add general image count for new images
    formData.append("general_image_count", newGeneralImages.length.toString())

    // Add new images
    newGeneralImages.forEach((image) => {
      formData.append("images", image)
    })

    newColorOptions.forEach((colorOption) => {
      if (Array.isArray(colorOption.images)) {
        colorOption.images.forEach((image) => {
          formData.append("images", image)
        })
      }
    })

    setUpdating(true)
    try {
      const response = await axios.put(`${API_BASE}/api/prod/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })

      toast.success("Product updated successfully!")
      navigate("/productlist")
    } catch (error) {
      console.error(error)
      const errorMessage = error.response?.data?.message || "Error updating product. Please try again."
      toast.error(errorMessage)
    } finally {
      setUpdating(false)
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

  if (loading) {
    return (
      <AdminLayout>
        <div className="min-h-screen flex items-center justify-center">Loading...</div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <ToastContainer position="top-center" />

      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-green-800 mb-2">Edit Product</h1>
          <p className="text-green-600">Update your product information, variations, and images</p>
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
                {/* Existing Images */}
                {existingGeneralImages.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-green-700 mb-2">Current Images</label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {existingGeneralImages.map((src, index) => (
                        <div key={index} className="relative">
                          <img
                            src={`${API_BASE}${src}`}
                            alt={`Current ${index}`}
                            className="w-full h-24 object-cover rounded-lg border-2 border-green-200"
                          />
                          <button
                            type="button"
                            onClick={() => removeExistingGeneralImage(index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* New Images */}
                <div>
                  <label className="block text-sm font-medium text-green-700 mb-2">Add New Images</label>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleNewGeneralImageChange}
                    className={`${inputStyle} file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-yellow-100 file:text-green-700 hover:file:bg-yellow-200`}
                  />
                  {newGeneralImagePreviews.length > 0 && (
                    <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                      {newGeneralImagePreviews.map((src, index) => (
                        <div key={index} className="relative">
                          <img
                            src={src || "/placeholder.svg"}
                            alt={`New Preview ${index}`}
                            className="w-full h-24 object-cover rounded-lg border-2 border-yellow-200"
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
                  <button
                    type="button"
                    onClick={addNewColorOption}
                    className={`${buttonStyle} flex items-center gap-2`}
                  >
                    <span className="text-lg">+</span>
                    Add New Color
                  </button>
                </div>

                {/* Existing Color Options */}
                {existingColorOptions.map((colorOption, index) => (
                  <div key={`existing-${index}`} className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-4">
                      <h4 className="font-medium text-green-800">Existing Color: {colorOption.color_name}</h4>
                      <button
                        type="button"
                        onClick={() => removeExistingColorOption(index)}
                        className="text-red-600 hover:text-red-800 font-bold text-lg"
                      >
                        ×
                      </button>
                    </div>
                    <div className="text-sm text-green-600">
                      {colorOption.images?.length || 0} image(s) for this color
                    </div>
                  </div>
                ))}

                {/* New Color Options */}
                {newColorOptions.map((colorOption, index) => (
                  <div key={`new-${index}`} className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-4">
                      <h4 className="font-medium text-green-800">New Color Option {index + 1}</h4>
                      <button
                        type="button"
                        onClick={() => removeNewColorOption(index)}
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
                          onChange={(e) => updateNewColorOption(index, "color_name", e.target.value)}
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
                          onChange={(e) => handleNewColorImageChange(index, e)}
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
                  <button type="button" onClick={addNewVariation} className={`${buttonStyle} flex items-center gap-2`}>
                    <span className="text-lg">+</span>
                    Add New Variation
                  </button>
                </div>

                {/* Existing Variations */}
                {existingVariations.map((variation, index) => (
                  <div key={`existing-${index}`} className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-4">
                      <h4 className="font-medium text-green-800">Existing Variation {index + 1}</h4>
                      <button
                        type="button"
                        onClick={() => removeExistingVariation(index)}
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
                          onChange={(e) => updateExistingVariation(index, "variation_type", e.target.value)}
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
                            onChange={(e) => updateExistingVariation(index, "variation_value", e.target.value)}
                            placeholder="Enter custom value"
                            className={inputStyle}
                          />
                        ) : (
                          <select
                            value={variation.variation_value}
                            onChange={(e) => updateExistingVariation(index, "variation_value", e.target.value)}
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
                          onChange={(e) => updateExistingVariation(index, "color", e.target.value)}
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
                          onChange={(e) =>
                            updateExistingVariation(index, "price", Number.parseFloat(e.target.value) || 0)
                          }
                          placeholder="0.00"
                          className={inputStyle}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-green-700 mb-2">Stock</label>
                        <select
                          value={variation.stock}
                          onChange={(e) => updateExistingVariation(index, "stock", e.target.value)}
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

                {/* New Variations */}
                {newVariations.map((variation, index) => (
                  <div key={`new-${index}`} className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-4">
                      <h4 className="font-medium text-green-800">New Variation {index + 1}</h4>
                      <button
                        type="button"
                        onClick={() => removeNewVariation(index)}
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
                          onChange={(e) => updateNewVariation(index, "variation_type", e.target.value)}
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
                            onChange={(e) => updateNewVariation(index, "variation_value", e.target.value)}
                            placeholder="Enter custom value"
                            className={inputStyle}
                          />
                        ) : (
                          <select
                            value={variation.variation_value}
                            onChange={(e) => updateNewVariation(index, "variation_value", e.target.value)}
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
                          onChange={(e) => updateNewVariation(index, "color", e.target.value)}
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
                          onChange={(e) => updateNewVariation(index, "price", Number.parseFloat(e.target.value) || 0)}
                          placeholder="0.00"
                          className={inputStyle}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-green-700 mb-2">Stock</label>
                        <select
                          value={variation.stock}
                          onChange={(e) => updateNewVariation(index, "stock", e.target.value)}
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
                disabled={updating}
                className={`${buttonStyle} px-8 py-3 text-lg ${updating ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                {updating ? "Updating Product..." : "Update Product"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AdminLayout>
  )
}

export default EditProduct
