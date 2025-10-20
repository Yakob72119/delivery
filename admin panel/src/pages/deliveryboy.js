import React, { useState } from "react";
import axios from "axios";
import locationsData from "./addisAbabaLocations.json"; // Import the JSON file
import AdminLayout from '../components/AdminLayout';

const RegisterDeliveryBoy = () => {
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    location: {
      subcity: "",
      kebele: "",
    },
    password: "",
  });

  const [kebeles, setKebeles] = useState([]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === "subcity") {
      // Update subcity and filter kebeles based on the selected subcity
      setFormData({
        ...formData,
        location: {
          ...formData.location,
          subcity: value,
          kebele: "", // Reset kebele when subcity changes
        },
      });

      // Find kebeles based on the selected subcity
      const selectedSubcity = locationsData.locations.find(
        (location) => location.name === value
      );
      setKebeles(selectedSubcity ? selectedSubcity.kebeles : []);
    } else if (name === "kebele") {
      setFormData({
        ...formData,
        location: {
          ...formData.location,
          kebele: value,
        },
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Concatenate subcity and kebele into a single string for the 'location' field
    const locationString = `${formData.location.subcity} - ${formData.location.kebele}`;
  
    // Create a new object with the location as a string
    const dataToSubmit = {
      full_name: formData.full_name,
      email: formData.email,
      location: locationString,  // Use concatenated string for location
      password: formData.password,
    };
  
    console.log(dataToSubmit); // Inspect the data being sent
  
    try {
      const response = await axios.post("https://backend.yeniesuq.com/api/deliveryboy", dataToSubmit);
      alert(response.data.message);
      setFormData({
        full_name: "",
        email: "",
        location: { subcity: "", kebele: "" },
        password: "",
      });
    } catch (error) {
      console.error("Error:", error);
      alert("An error occurred. Please try again.");
    }
  };
  

  return (
    <AdminLayout>
      <div className="bg-white text-green-700 p-8 rounded-lg shadow-md max-w-lg mx-auto">
        <h1 className="text-2xl font-bold mb-6">Register Delivery Boy</h1>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="full_name" className="block text-sm font-medium">
              Full Name
            </label>
            <input
              type="text"
              id="full_name"
              name="full_name"
              value={formData.full_name}
              onChange={handleInputChange}
              className="mt-1 p-2 w-full border border-gray-300 rounded-md"
              required
            />
          </div>
          <div className="mb-4">
            <label htmlFor="email" className="block text-sm font-medium">
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className="mt-1 p-2 w-full border border-gray-300 rounded-md"
              required
            />
          </div>
          <div className="mb-4">
            <label htmlFor="subcity" className="block text-sm font-medium">
              Subcity
            </label>
            <select
              id="subcity"
              name="subcity"
              value={formData.location.subcity}
              onChange={handleInputChange}
              className="mt-1 p-2 w-full border border-gray-300 rounded-md"
              required
            >
              <option value="">Select Subcity</option>
              {locationsData.locations.map((location) => (
                <option key={location.name} value={location.name}>
                  {location.name}
                </option>
              ))}
            </select>
          </div>
          <div className="mb-4">
            <label htmlFor="kebele" className="block text-sm font-medium">
              Kebele
            </label>
            <select
              id="kebele"
              name="kebele"
              value={formData.location.kebele}
              onChange={handleInputChange}
              className="mt-1 p-2 w-full border border-gray-300 rounded-md"
              required
              disabled={!kebeles.length}
            >
              <option value="">Select Kebele</option>
              {kebeles.map((kebele, index) => (
                <option key={index} value={kebele}>
                  {kebele}
                </option>
              ))}
            </select>
          </div>
          <div className="mb-4">
            <label htmlFor="password" className="block text-sm font-medium">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              className="mt-1 p-2 w-full border border-gray-300 rounded-md"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-green-700 text-white py-2 px-4 rounded-md hover:bg-green-800"
          >
            Register
          </button>
        </form>
      </div>
    </AdminLayout>
  );
};

export default RegisterDeliveryBoy;
