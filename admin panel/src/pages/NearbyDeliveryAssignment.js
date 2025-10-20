import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AdminLayout from '../components/AdminLayout';
import { MapContainer, Marker, Circle, TileLayer, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const DEFAULT_RADIUS = 3; // km
const DEFAULT_CENTER = { lat: 9.03, lng: 38.74 }; // Addis Ababa coordinates
const MAX_RADIUS_KM = 10; // Maximum radius in kilometers

function LocationPicker({ location, setLocation }) {
  useMapEvents({
    click(e) {
      setLocation({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

const NearbyDeliveryAssignment = () => {
  const [orders, setOrders] = useState([]);
  const [deliveryBoys, setDeliveryBoys] = useState([]);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [mapLocation, setMapLocation] = useState(DEFAULT_CENTER);
  const [radius, setRadius] = useState(DEFAULT_RADIUS);
  const [assignmentResult, setAssignmentResult] = useState(null);
  const [isAssigning, setIsAssigning] = useState(false);
  const [selectedDeliveryIds, setSelectedDeliveryIds] = useState([]);

  const fetchData = async () => {
    try {
      // Fetch approved orders
      const ordersResponse = await axios.get('https://backend.yeniesuq.com/api/payments/orders');
      const ordersData = ordersResponse.data.orders.filter(order => order.payment_status === 'Approved');
      setOrders(ordersData);

      // Fetch available delivery boys
      const deliveryBoysResponse = await axios.get('https://backend.yeniesuq.com/api/deliveryboy');
      setDeliveryBoys(deliveryBoysResponse.data.deliveryBoys || []);
    } catch (error) {
      toast.error('Error fetching data. Please try again later.');
      console.error('Fetch error:', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAssignmentModal = (order) => {
    setSelectedOrder(order);
    setShowAssignmentModal(true);
    setMapLocation(DEFAULT_CENTER);
    setRadius(DEFAULT_RADIUS);
    setAssignmentResult(null);
    setSelectedDeliveryIds([]);
  };

  const closeAssignmentModal = () => {
    setShowAssignmentModal(false);
    setSelectedOrder(null);
    setAssignmentResult(null);
    setSelectedDeliveryIds([]);
  };

  const handleDeliverySelection = (deliveryId) => {
    setSelectedDeliveryIds(prev => {
      if (prev.includes(deliveryId)) {
        return prev.filter(id => id !== deliveryId);
      } else {
        return [...prev, deliveryId];
      }
    });
  };

  const assignOrderToNearbyDeliveries = async () => {
    if (!selectedOrder) return;
    
    if (selectedDeliveryIds.length === 0) {
      toast.error('Please select at least one delivery person.');
      return;
    }

    setIsAssigning(true);
    try {
      const response = await axios.post(
        `https://backend.yeniesuq.com/api/payments/assign-order-to-nearby-deliveries/${selectedOrder.id}`,
        {
          delivery_ids: selectedDeliveryIds,
          location: mapLocation,
          radius_km: radius
        }
      );

      setAssignmentResult(response.data);
      toast.success(response.data.message || 'Order assigned to nearby deliveries successfully!');
      fetchData(); // Refresh the orders list
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to assign order to nearby deliveries.';
      toast.error(errorMessage);
      setAssignmentResult(null);
      console.error('Assignment error:', error);
    } finally {
      setIsAssigning(false);
    }
  };

  // Filter delivery boys based on radius and availability
  const getNearbyDeliveries = () => {
    if (!mapLocation) return [];

    return deliveryBoys.filter(delivery => {
      if (!delivery.latitude || !delivery.longitude || !delivery.is_available) {
        return false;
      }

      // Calculate distance using Haversine formula
      const R = 6371; // Earth's radius in kilometers
      const dLat = (delivery.latitude - mapLocation.lat) * Math.PI / 180;
      const dLon = (delivery.longitude - mapLocation.lng) * Math.PI / 180;
      const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(mapLocation.lat * Math.PI / 180) * Math.cos(delivery.latitude * Math.PI / 180) * 
        Math.sin(dLon/2) * Math.sin(dLon/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      const distance = R * c;

      return distance <= radius;
    });
  };

  const nearbyDeliveries = getNearbyDeliveries();

  return (
    <AdminLayout>
      <div className="container mx-auto p-4">
        <h2 className="text-2xl font-bold text-green-700 mb-6">Assign Orders to Nearby Deliveries</h2>
        
        {/* Orders List */}
        <div className="space-y-4">
          {orders.length > 0 ? (
            orders.map((order) => (
              <div key={order.id} className="border border-green-200 p-4 rounded-2xl shadow-sm bg-white">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-lg text-green-700">Order #{order.id}</h3>
                    <p className="text-green-800">Customer: <span className="font-semibold">{order.customer_name}</span></p>
                    <p className="text-green-800">Total Price: <span className="font-semibold">${order.total_price}</span></p>
                    <p className="text-green-800">Status: <span className="font-semibold">{order.payment_status}</span></p>
                  </div>
                  <button
                    onClick={() => openAssignmentModal(order)}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-semibold shadow-sm transition"
                  >
                    Assign to Nearby Delivery
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-green-700 text-center py-8">No approved orders found.</p>
          )}
        </div>

        {/* Assignment Modal */}
        {showAssignmentModal && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
              {/* Header */}
              <div className="bg-green-600 text-white py-4 px-6 rounded-t-2xl flex items-center justify-between">
                <h3 className="text-lg font-bold">
                  Assign Order #{selectedOrder?.id} to Nearby Deliveries
                </h3>
                <button
                  className="text-2xl font-bold px-2 py-1 rounded hover:bg-green-700 focus:outline-none"
                  onClick={closeAssignmentModal}
                  aria-label="Close"
                >
                  ×
                </button>
              </div>

              {/* Content */}
              <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Map Section */}
                  <div>
                    <h4 className="font-semibold text-green-700 mb-3">Select Location & Radius</h4>
                    <div className="mb-4">
                      <MapContainer
                        center={[mapLocation.lat, mapLocation.lng]}
                        zoom={13}
                        style={{ height: '300px', width: '100%' }}
                        scrollWheelZoom={true}
                      >
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        <Marker position={[mapLocation.lat, mapLocation.lng]} />
                        <Circle 
                          center={[mapLocation.lat, mapLocation.lng]} 
                          radius={radius * 1000} 
                          pathOptions={{ color: 'green', fillColor: 'green', fillOpacity: 0.2 }} 
                        />
                        <LocationPicker location={mapLocation} setLocation={setMapLocation} />
                      </MapContainer>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <label className="text-sm text-green-700 font-medium">Radius:</label>
                      <input
                        type="range"
                        min={1}
                        max={MAX_RADIUS_KM}
                        value={radius}
                        onChange={e => setRadius(Number(e.target.value))}
                        className="flex-1 accent-green-600"
                      />
                      <span className="text-sm font-semibold text-green-700 min-w-[3rem]">{radius} km</span>
                    </div>
                    
                    <div className="mt-3 text-sm text-gray-600">
                      <p>Click on the map to set the center location</p>
                      <p>Adjust the radius to find nearby delivery people</p>
                    </div>
                  </div>

                  {/* Delivery Selection Section */}
                  <div>
                    <h4 className="font-semibold text-green-700 mb-3">Select Delivery People</h4>
                    
                    {nearbyDeliveries.length > 0 ? (
                      <div className="space-y-2 max-h-60 overflow-y-auto">
                        {nearbyDeliveries.map((delivery) => (
                          <label key={delivery.id} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={selectedDeliveryIds.includes(delivery.id)}
                              onChange={() => handleDeliverySelection(delivery.id)}
                              className="accent-green-600"
                            />
                            <div className="flex-1">
                              <div className="font-medium text-gray-900">{delivery.full_name}</div>
                              <div className="text-sm text-gray-600">{delivery.email}</div>
                              {delivery.latitude && delivery.longitude && (
                                <div className="text-xs text-gray-500">
                                  Location: {delivery.latitude.toFixed(4)}, {delivery.longitude.toFixed(4)}
                                </div>
                              )}
                            </div>
                          </label>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <p>No delivery people found within {radius}km radius</p>
                        <p className="text-sm mt-2">Try increasing the radius or selecting a different location</p>
                      </div>
                    )}

                    {/* Assignment Result */}
                    {assignmentResult && (
                      <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
                        <h5 className="font-semibold text-green-700 mb-2">Assignment Result:</h5>
                        <p className="text-green-700">{assignmentResult.message}</p>
                        {assignmentResult.nearby_deliveries && (
                          <div className="mt-2">
                            <p className="text-sm font-medium text-green-700">Notified Deliveries:</p>
                            <ul className="text-sm text-green-600 mt-1">
                              {assignmentResult.nearby_deliveries.map(d => (
                                <li key={d.id}>• {d.name} (ID: {d.id})</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 mt-6 pt-4 border-t border-gray-200">
                  <button
                    onClick={assignOrderToNearbyDeliveries}
                    disabled={isAssigning || selectedDeliveryIds.length === 0}
                    className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white py-3 px-4 rounded-lg font-semibold shadow-sm transition"
                  >
                    {isAssigning ? 'Assigning...' : `Assign to ${selectedDeliveryIds.length} Delivery${selectedDeliveryIds.length !== 1 ? 'ies' : 'y'}`}
                  </button>
                  <button
                    onClick={closeAssignmentModal}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <ToastContainer />
      </div>
    </AdminLayout>
  );
};

export default NearbyDeliveryAssignment; 