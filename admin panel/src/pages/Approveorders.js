import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AdminLayout from '../components/AdminLayout';
import { MapContainer, Marker, Circle, TileLayer, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const DEFAULT_RADIUS = 3; // km
const DEFAULT_CENTER = { lat: 9.03, lng: 38.74 };

function LocationPicker({ location, setLocation }) {
  useMapEvents({
    click(e) {
      setLocation({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

const ApproveOrders = () => {
  const [orders, setOrders] = useState([]);
  const [deliveryBoys, setDeliveryBoys] = useState([]);
  const [shoppers, setShoppers] = useState([]); // Add shoppers state
  const [assignments, setAssignments] = useState({});
  // New state for nearby assignment
  const [showNearbyModal, setShowNearbyModal] = useState(false);
  const [modalOrder, setModalOrder] = useState(null);
  const [mapLocation, setMapLocation] = useState(DEFAULT_CENTER);
  const [radius, setRadius] = useState(DEFAULT_RADIUS);
  const [nearbyResult, setNearbyResult] = useState(null);
  const [assigningNearby, setAssigningNearby] = useState(false);
  // Multi-delivery selection for nearby modal
  const [selectedDeliveryIds, setSelectedDeliveryIds] = useState([]);

  const fetchData = async () => {
    try {
      const ordersResponse = await axios.get('https://backend.yeniesuq.com/api/payments/orders');
      const ordersData = ordersResponse.data.orders.filter(order => order.payment_status === 'Approved');
      setOrders(ordersData);
      
      const deliveryBoysResponse = await axios.get('https://backend.yeniesuq.com/api/deliveryboy');
      setDeliveryBoys(deliveryBoysResponse.data.deliveryBoys || []);
      
      // Fetch shoppers
      const shoppersResponse = await axios.get('https://backend.yeniesuq.com/api/shoppers');
      setShoppers(shoppersResponse.data.shoppers || []);
    } catch (error) {
      toast.error('Error fetching data. Please try again later.');
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSelectChange = (orderId, field, value) => {
    setAssignments((prev) => ({
      ...prev,
      [orderId]: {
        ...prev[orderId],
        [field]: value,
      },
    }));
  };

  const handleAssignOrder = async (orderId) => {
    const { shopper_id, delivery_id } = assignments[orderId] || {};
    const order = orders.find(order => order.id === orderId);
    if (!shopper_id || !delivery_id) {
      toast.error('Please select both a shopper and a delivery boy.');
      return;
    }
    if (!order || !order.id) {
      toast.error('Order information is missing for this order.');
      return;
    }
    try {
      const assignmentData = { shopper_id, delivery_id, payment_id: order.id };
      await axios.post(`https://backend.yeniesuq.com/api/assign/assign`, assignmentData);
      toast.success('Order assigned successfully!');
      fetchData();
    } catch (error) {
      toast.error('Error assigning order. Please try again.');
    }
  };

  // --- New: Assign to Nearby Delivery ---
  const openNearbyModal = (order) => {
    setModalOrder(order);
    setShowNearbyModal(true);
    setMapLocation(DEFAULT_CENTER);
    setRadius(DEFAULT_RADIUS);
    setNearbyResult(null);
    setSelectedDeliveryIds([]);
  };
  const closeNearbyModal = () => {
    setShowNearbyModal(false);
    setModalOrder(null);
    setNearbyResult(null);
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
  const handleNearbyAssign = async () => {
    if (!modalOrder) return;
    if (!selectedDeliveryIds.length) {
      toast.error('Please select at least one delivery person.');
      return;
    }
    setAssigningNearby(true);
    try {
      const res = await axios.post(
        `https://backend.yeniesuq.com/api/payments/assign-nearby/${modalOrder.id}`,
        { delivery_ids: selectedDeliveryIds, location: mapLocation, radius_km: radius }
      );
      setNearbyResult(res.data);
      toast.success(res.data.message || 'Order sent to nearby deliveries!');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to assign to nearby deliveries.');
      setNearbyResult(null);
    } finally {
      setAssigningNearby(false);
    }
  };

  const getNearbyDeliveries = () => {
    if (!mapLocation) return [];
    return deliveryBoys.filter(delivery => {
      if (!delivery.latitude || !delivery.longitude || !delivery.is_available) {
        return false;
      }
      // Calculate distance using Haversine formula
      const R = 6371;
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
        <h2 className="text-2xl font-bold text-green-700">Approve and Assign Orders</h2>
        <div className="space-y-4 mt-4">
          {orders.length > 0 ? (
            orders.map((order) => (
              <div key={order.id} className="border border-green-200 p-4 mb-4 rounded-2xl shadow-sm bg-white">
                <h3 className="font-semibold text-lg text-green-700">Order #{order.id}</h3>
                <p className="text-green-800">Payment Status: <span className="font-semibold">{order.payment_status}</span></p>
                <p className="text-green-800">Total Price: <span className="font-semibold">{order.total_price}</span></p>
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 mt-2">
                  {/* Shopper */}
                  <div className="flex flex-col flex-1">
                    <label htmlFor={`shopper-${order.id}`} className="font-semibold text-green-700">
                      Select Shopper:
                    </label>
                    <select
                      id={`shopper-${order.id}`}
                      className="p-2 border border-green-300 rounded focus:ring-2 focus:ring-green-400"
                      onChange={(e) => handleSelectChange(order.id, 'shopper_id', e.target.value)}
                      value={assignments[order.id]?.shopper_id || ''}
                      disabled={order.isAssigned}
                    >
                      <option value="">Select Shopper</option>
                      {shoppers.map((shopper) => (
                        <option key={shopper.id} value={shopper.id}>
                          {shopper.full_name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {/* Delivery Boy */}
                  <div className="flex flex-col flex-1">
                    <label htmlFor={`deliveryBoy-${order.id}`} className="font-semibold text-green-700">
                      Select Delivery Boy:
                    </label>
                    <select
                      id={`deliveryBoy-${order.id}`}
                      className="p-2 border border-green-300 rounded focus:ring-2 focus:ring-green-400"
                      onChange={(e) => handleSelectChange(order.id, 'delivery_id', e.target.value)}
                      value={assignments[order.id]?.delivery_id || ''}
                      disabled={order.isAssigned}
                    >
                      <option value="">Select Delivery Boy</option>
                      {deliveryBoys.map((deliveryBoy) => (
                        <option key={deliveryBoy.id} value={deliveryBoy.id}>
                          {deliveryBoy.full_name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 mt-4">
                  <button
                    onClick={() => handleAssignOrder(order.id)}
                    className="bg-green-600 hover:bg-green-700 text-white p-2 rounded-lg font-semibold shadow-sm transition disabled:opacity-60"
                    disabled={order.isAssigned}
                  >
                    {order.isAssigned ? 'Assigned' : 'Assign Order'}
                  </button>
                  {/* New: Assign to Nearby Delivery Button */}
                  <button
                    onClick={() => openNearbyModal(order)}
                    className="bg-white border border-green-600 text-green-700 hover:bg-green-50 p-2 rounded-lg font-semibold shadow-sm transition"
                  >
                    Assign to Nearby Delivery
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-green-700">No approved orders found.</p>
          )}
        </div>
        <ToastContainer />
        {/* Modal for Assign to Nearby Delivery */}
        {showNearbyModal && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md relative flex flex-col">
              {/* Sticky green header for mobile */}
              <div className="sticky top-0 z-10 bg-green-600 text-white py-3 px-4 rounded-t-2xl flex items-center justify-between">
                <h3 className="text-lg font-bold">Assign to Nearby Delivery</h3>
                <button
                  className="text-2xl font-bold px-2 py-1 rounded hover:bg-green-700 focus:outline-none"
                  onClick={closeNearbyModal}
                  aria-label="Close"
                >
                  ×
                </button>
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <div className="mb-2 text-sm text-green-800">Pick location and radius to notify available deliveries.</div>
                {/* Filter delivery boys by radius and location */}
                <div className="mb-4">
                  <label className="block font-semibold text-green-700 mb-1">Select Delivery People:</label>
                  {nearbyDeliveries.length > 0 ? (
                    <div className="grid grid-cols-1 gap-2 max-h-32 overflow-y-auto pr-2">
                      {nearbyDeliveries.map((delivery) => (
                        <label key={delivery.id} className="flex items-center gap-2 text-green-800">
                          <input
                            type="checkbox"
                            value={delivery.id}
                            checked={selectedDeliveryIds.includes(delivery.id)}
                            onChange={() => handleDeliverySelection(delivery.id)}
                            className="accent-green-600"
                          />
                          <span>{delivery.full_name}</span>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <p>No delivery is accessible within the selected radius.</p>
                      <p className="text-sm mt-2">Try increasing the radius or selecting a different location.</p>
                    </div>
                  )}
                  <div className="text-xs text-green-600 mt-1">You can select multiple delivery people.</div>
                </div>
                <div className="mb-4 rounded-xl overflow-hidden border border-green-200 shadow-sm">
                  <MapContainer
                    center={[mapLocation.lat, mapLocation.lng]}
                    zoom={13}
                    style={{ height: '220px', width: '100%' }}
                    scrollWheelZoom={true}
                  >
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <Marker position={[mapLocation.lat, mapLocation.lng]} />
                    <Circle center={[mapLocation.lat, mapLocation.lng]} radius={radius * 1000} pathOptions={{ color: 'green' }} />
                    <LocationPicker location={mapLocation} setLocation={setMapLocation} />
                  </MapContainer>
                  <div className="flex items-center gap-2 mt-2 px-2">
                    <label className="text-sm text-green-700">Radius: </label>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={radius}
                      onChange={e => setRadius(Number(e.target.value))}
                      className="w-32 accent-green-600"
                    />
                    <span className="text-sm font-semibold text-green-700">{radius} km</span>
                  </div>
                </div>
                <button
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg w-full font-semibold mb-2 shadow-sm transition disabled:opacity-60"
                  onClick={handleNearbyAssign}
                  disabled={assigningNearby || nearbyDeliveries.length === 0 || selectedDeliveryIds.length === 0}
                >
                  {assigningNearby ? 'Assigning...' : 'Send to Nearby Deliveries'}
                </button>
                {nearbyResult && (
                  <div className="mt-2 text-green-700 text-sm bg-green-50 rounded-lg p-2">
                    <div>{nearbyResult.message}</div>
                    {nearbyResult.notified_deliveries && (
                      <div className="mt-1">
                        <div className="font-semibold">Notified Deliveries:</div>
                        <ul className="list-disc ml-5">
                          {nearbyResult.notified_deliveries.map(d => (
                            <li key={d.id}>{d.name} (ID: {d.id})</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default ApproveOrders;
