import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MapContainer, Marker, Popup, useMapEvents, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import AdminLayout from '../components/AdminLayout';

function LocationMap({ setLocation }) {
  const map = useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      setLocation({ lat, lng });
      map.flyTo(e.latlng, map.getZoom());
    },
  });

  return null;
}

const RegisterShopper = () => {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
  });

  const [message, setMessage] = useState('');
  const [location, setLocation] = useState({ lat: '', lng: '' });
  const [currentLocation, setCurrentLocation] = useState({ lat: 9.145, lng: 40.4897 }); // Default location (Ethiopia)

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setCurrentLocation({ lat: latitude, lng: longitude });
        },
        (error) => {
          console.error(error);
        }
      );
    }
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formDataWithLocation = {
      ...formData,
      location_lat: location.lat || currentLocation.lat,
      location_lng: location.lng || currentLocation.lng,
    };

    try {
      const response = await axios.post('https://backend.yeniesuq.com/api/shoppers', formDataWithLocation);
      setMessage(response.data.message);
      setFormData({ full_name: '', email: '', password: '' });
      setLocation({ lat: '', lng: '' });
    } catch (error) {
      console.error('Error:', error);
      setMessage('An error occurred. Please try again.');
    }
  };

  return (
    <AdminLayout>
      <div className="bg-white text-green-700 p-8 rounded-lg shadow-md max-w-lg mx-auto p-16">
        <h1 className="text-3xl font-bold mb-6 text-green-700">Register Shopper</h1>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="full_name" className="block text-sm font-medium text-green-700">
              Full Name
            </label>
            <input
              type="text"
              id="full_name"
              name="full_name"
              value={formData.full_name}
              onChange={handleInputChange}
              className="mt-1 p-2 w-full border border-green-500 rounded-md focus:outline-none focus:ring-2 focus:ring-green-300"
              required
            />
          </div>
          <div className="mb-4">
            <label htmlFor="email" className="block text-sm font-medium text-green-700">
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className="mt-1 p-2 w-full border border-green-500 rounded-md focus:outline-none focus:ring-2 focus:ring-green-300"
              required
            />
          </div>

          {/* Fancy location picker using the map */}
          <div className="mb-4">
            <label htmlFor="location" className="block text-sm font-medium text-green-700">
              Location (Pick from Map)
            </label>
            <div className="border border-green-500 rounded-md w-full h-48">
              <MapContainer
                center={[currentLocation.lat, currentLocation.lng]}
                zoom={13}
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  url={`https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`}
                />
                {/* Google Maps tile layer */}
                <TileLayer
                  url={`https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}&key=YOUR_GOOGLE_MAPS_API_KEY`}
                />
                <LocationMap setLocation={setLocation} />
                {/* Custom marker icon */}
                {location.lat && location.lng ? (
                  <Marker position={[location.lat, location.lng]} icon={new L.Icon({ iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png ' })}>

                    <Popup>
                      <span>Selected Location</span>
                    </Popup>
                  </Marker>
                ) : (
                  <Marker position={[currentLocation.lat, currentLocation.lng]} icon={new L.Icon({ iconUrl: '/pin.svg' })}>
                    <Popup>
                      <span>Your Current Location</span>
                    </Popup>
                  </Marker>
                )}
              </MapContainer>
            </div>
            {location.lat && location.lng && (
              <div className="mt-2 text-sm text-green-700">
                <p>Latitude: {location.lat}</p>
                <p>Longitude: {location.lng}</p>
              </div>
            )}
          </div>

          <div className="mb-4">
            <label htmlFor="password" className="block text-sm font-medium text-green-700">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              className="mt-1 p-2 w-full border border-green-500 rounded-md focus:outline-none focus:ring-2 focus:ring-green-300"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-green-700 text-white py-2 px-4 rounded-md hover:bg-green-800 focus:outline-none focus:ring-2 focus:ring-green-300"
          >
            Register
          </button>
        </form>

        {message && (
          <div className="mt-4 text-center">
            <p className="text-red-500">{message}</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default RegisterShopper;
