import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import AdminLayout from '../components/AdminLayout';

const NearbyShoppers = () => {
  const [shoppers, setShoppers] = useState([]); // To store shoppers
  const [currentLocation, setCurrentLocation] = useState({ lat: 9.031215294958846, lng: 38.84177289518192 }); // Default location (Ethiopia)

  // Get user's current location using geolocation
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setCurrentLocation({ lat: latitude, lng: longitude });
          fetchShoppers(latitude, longitude); // Fetch nearby shoppers based on user's location
        },
        (error) => {
          console.error(error);
        }
      );
    }
  }, []);

  // Fetch shoppers from the backend
  const fetchShoppers = async (latitude, longitude) => {
    try {
      const response = await axios.get('https://backend.yeniesuq.com/api/shoppers', {
        params: { lat: latitude, lng: longitude }
      });
      if (response.data && response.data.shoppers) {
        setShoppers(response.data.shoppers);
      } else {
        setShoppers([]); // Set to empty array if no shoppers found
      }
    } catch (error) {
      console.error('Error fetching shoppers:', error);
    }
  };

  return (
    <AdminLayout>
      <div className="bg-white text-green-700 p-8 rounded-lg shadow-md max-w-lg mx-auto p-16">
        <h1 className="text-3xl font-bold mb-6 text-green-700">Nearby Shoppers</h1>

        <div className="mb-6">
          <p className="text-sm text-green-700">Your Location:</p>
          <p className="text-sm text-green-700">Latitude: {currentLocation.lat}</p>
          <p className="text-sm text-green-700">Longitude: {currentLocation.lng}</p>
        </div>

        {/* Map container */}
        <div className="border border-green-500 rounded-md w-full h-64 ">
          <MapContainer
            center={[currentLocation.lat, currentLocation.lng]}
            zoom={13}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              url={`https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`}
            />

            {/* Render markers for each shopper, if any */}
            {shoppers.length > 0 ? (
              shoppers.map((shopper) => {
                // Check if lat/lng exist for the shopper
                if (shopper.location_lat && shopper.location_lng) {
                  return (
                    <Marker
                      key={shopper.id}
                      position={[shopper.location_lat, shopper.location_lng]}
                      icon={new L.Icon({ iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png ', iconSize: [20, 40] })}
                    >
                      <Popup>
                        <strong>{shopper.full_name}</strong>
                        <br />
                        {shopper.email}
                        <br />
                        {shopper.location_lat}, {shopper.location_lng}
                      </Popup>
                    </Marker>
                  );
                }
                return null;
              })
            ) : (
              <p>No nearby shoppers found.</p>
            )}
          </MapContainer>
        </div>

        {/* Shopper List below the map */}
        <div className="mt-6">
          <h2 className="text-lg font-bold text-green-700">Shopper List</h2>
          {shoppers.length > 0 ? (
            <ul>
              {shoppers.map((shopper) => (
                <li key={shopper.id} className="text-sm text-green-700">
                  <strong>{shopper.full_name}</strong> - {shopper.email}
                  <br />
                  <span className="text-xs text-gray-500">
                    Latitude: {shopper.location_lat}, Longitude: {shopper.location_lng}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p>No shoppers available in your area.</p>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default NearbyShoppers;
