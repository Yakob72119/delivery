import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useNavigate,
  useLocation,
} from 'react-router-dom';
import Orders from './pages/Orders';
import AddProduct from './pages/AddProduct';
import Products from './pages/Products';
import ShopperPage from './pages/Shop';
import Navbar from './components/Topnav'; // Import Navbar
import BottomNav from './components/BottomNav';
import reportWebVitals from './reportWebVitals';
import Login from './pages/Login';
import AdminOrders from './pages/Orders';
import CategoryForm from './pages/Addcategories';
import SubCategoryForm from './pages/SubCat';
import ProductList from './pages/productlist';
import RegisterShopper from './pages/shopper';
import AssignOrderForm from './pages/Approveorders';
import RegisterDeliveryBoy from './pages/deliveryboy';
import UpdateCatItem from './pages/updateCatItem';
import AssignedOrders from './pages/assignedOrders';
import SubCategoryList from './pages/updatesubcat';
import EditProduct from './pages/edit-product';
import Chat from './pages/chat';
import Telalaki from './pages/telalaki';
import Sellers from './pages/sellers';
import SellerProductManagement from './pages/sellerproduct';
import CombinedProductUOM from './pages/combined';
import { jwtDecode } from 'jwt-decode'; // Import jwt-decode
import UOMCreate from './pages/uom';
import Seller from './pages/sellers';
import NearbyDeliveryAssignment from './pages/NearbyDeliveryAssignment';
import ProductApprovals from './pages/ProductApprovals';

// Utility function to get the token from localStorage
export const getTokenFromLocalStorage = () => {
  return localStorage.getItem('adminToken');
};

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(null); // Track authentication state
  const navigate = useNavigate();
  const location = useLocation();

  // Function to check if user is authenticated
  const checkAuthentication = () => {
    const token = getTokenFromLocalStorage(); // Check token in localStorage

    if (!token) {
      setIsAuthenticated(false); // No token found, user is not authenticated
      return;
    }

    try {
      // Decode the token (but don't check expiration)
      const decodedToken = jwtDecode(token);
      setIsAuthenticated(true); // Token is valid (no expiration check)
    } catch (error) {
      console.error('Invalid token:', error);
      localStorage.removeItem('adminToken'); // Remove invalid token
      setIsAuthenticated(false); // User is not authenticated
    }
  };

  // Initial check for authentication when app loads
  useEffect(() => {
    checkAuthentication();
  }, []);

  // Handle redirection based on authentication state
  useEffect(() => {
    if (isAuthenticated === false && location.pathname !== '/login') {
      console.log('Redirecting to login');
      navigate('/login');
    } else if (isAuthenticated === true && location.pathname === '/login') {
      console.log('Redirecting to home');
      navigate('/');
    }
  }, [isAuthenticated, navigate, location.pathname]);

  // Listen for changes to `localStorage` (e.g., token changes after login/logout)
  useEffect(() => {
    const handleStorageChange = () => {
      checkAuthentication();
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Show loading spinner while determining authentication state
  if (isAuthenticated === null) {
    return <div>Loading...</div>;
  }

  return (
    <div className="pb-16">
      {/* Show Navbar and BottomNav except on the login page and chat page */}
      {location.pathname !== '/login' && location.pathname !== '/chat' && <Navbar />}
      {location.pathname !== '/login' && location.pathname !== '/chat' && <BottomNav />}

      <Routes>
        <Route path="/" element={<AdminOrders />} />
        <Route path="/subcat" element={<SubCategoryForm />} />
        <Route path="/productlist" element={<ProductList />} />
        <Route path="/addproduct" element={<AddProduct />} />
        <Route path="/shopper" element={<RegisterShopper />} />
        <Route path="/products" element={<Products />} />
        <Route path="/shop" element={<ShopperPage />} />
        <Route path="/Approveorders" element={<AssignOrderForm />} />
        <Route path="/deliveryboy" element={<RegisterDeliveryBoy />} />
        <Route path="/addcategories" element={<CategoryForm />} />
        <Route path="/sellers" element={<Sellers />} />
        <Route path="/combined" element={<CombinedProductUOM />} />
        <Route path="/login" element={<Login />} />
        <Route path="/update" element={<UpdateCatItem />} />
        <Route path="/assigned" element={<AssignedOrders />} />
        <Route path="/updatesubcat" element={<SubCategoryList />} />
        <Route path="/edit-product/:id" element={<EditProduct />} />
        <Route path="/telalaki" element={<Telalaki />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/uom" element={<UOMCreate />} />
        <Route path="/sellerproduct" element={<SellerProductManagement />} />
        <Route path="/nearby-delivery" element={<NearbyDeliveryAssignment />} />
        <Route path="/product-approvals" element={<ProductApprovals />} />
      </Routes>
    </div>
  );
};

// Render the app into the root element
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <Router>
      <App />
    </Router>
  </React.StrictMode>
);

reportWebVitals();