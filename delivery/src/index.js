import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import './index.css';
import DeliveryOrders from './page/delivery';
import Login from './page/login';
import BottomNav from './componets/bottom';
import NearbyShoppers from './page/shops';
import ScanOrder from './page/scan';
import { jwtDecode } from 'jwt-decode';
import OrderDetailsPage from './page/OrderDetailsPage';
import Chat from './page/chat';
import AvailableOrders from './page/AvailableOrders';

function MainApp() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [deliveryId, setDeliveryId] = useState(null);
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem('deliveryboy_token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        if (decoded) {
          setIsAuthenticated(true);
          setDeliveryId(decoded.id);
        }
      } catch (error) {
        console.error('Invalid token:', error);
        setIsAuthenticated(false);
        setDeliveryId(null);
      }
    }
  }, []);


  const isChatPage = location.pathname.startsWith('/chat');

  return (
    <div>
      <Routes>
        <Route path="/available-orders" element={<AvailableOrders />} />
        <Route path="/" element={isAuthenticated ? <DeliveryOrders deliveryId={deliveryId} /> : <Navigate to="/login" />} />
        <Route path="/delivery" element={<DeliveryOrders />} /> 
        <Route path="/shops" element={<NearbyShoppers />} />
        <Route path="/orders/:paymentId" element={<OrderDetailsPage />} />
        <Route path="/scan" element={<ScanOrder />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/login" element={<Login />} />
      </Routes>
 <BottomNav />
    </div>
  );
}

function App() {
  return (
    <Router>
      <MainApp />
    </Router>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
