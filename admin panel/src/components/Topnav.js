import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaHamburger, FaStore, FaBox, FaUsers, FaCommentDots, FaTools, FaSignOutAlt, FaProductHunt, FaUser, FaMapMarkerAlt, FaCheck} from "react-icons/fa"; // Importing FontAwesome icons

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  return (
    <nav className="bg-green-700 text-white fixed w-full z-10 top-0 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link to="/" className="text-2xl font-bold text-white">
              PIAZ
            </Link>
          </div>

          {/* Hamburger Menu for Mobile */}
          <div className="flex lg:hidden">
            <button
              onClick={toggleMenu}
              className="text-white focus:outline-none focus:ring-2 focus:ring-white rounded-md"
            >
              <FaHamburger className="h-6 w-6" />
            </button>
          </div>

          {/* Navigation Links - Desktop */}
          <div className="hidden lg:flex space-x-8 items-center">
            <Link
              to="/subcat"
              className="hover:bg-green-600 px-3 py-2 rounded-md text-sm font-medium flex items-center transition"
            >
              <FaTools className="mr-2" /> Add Subcategory
            </Link>
            <Link
              to="/addcategories"
              className="hover:bg-green-600 px-3 py-2 rounded-md text-sm font-medium flex items-center transition"
            >
              <FaStore className="mr-2" /> Add Category
            </Link>
            <Link
              to="/addproduct"
              className="hover:bg-green-600 px-3 py-2 rounded-md text-sm font-medium flex items-center transition"
            >
              <FaBox className="mr-2" /> Add Product
            </Link>
            <Link
              to="/"
              className="hover:bg-green-600 px-3 py-2 rounded-md text-sm font-medium flex items-center transition"
            >
              <FaBox className="mr-2" /> Orders
            </Link>
            <Link
              to="/shopper"
              className="hover:bg-green-600 px-3 py-2 rounded-md text-sm font-medium flex items-center transition"
            >
              <FaUsers className="mr-2" /> Shop
            </Link>
            <Link
              to="/deliveryboy"
              className="hover:bg-green-600 px-3 py-2 rounded-md text-sm font-medium flex items-center transition"
            >
              <FaUsers className="mr-2" /> Delivery Boy
            </Link>
            <Link
              to="/update"
              className="hover:bg-green-600 px-3 py-2 rounded-md text-sm font-medium flex items-center transition"
            >
              <FaTools className="mr-2" /> Update Category
            </Link>
            <Link
              to="/chat"
              className="hover:bg-green-600 px-3 py-2 rounded-md text-sm font-medium flex items-center transition"
            >
              <FaCommentDots className="mr-2" /> Chat
            </Link>
            <Link
              to="/nearby-delivery"
              className="hover:bg-green-600 px-3 py-2 rounded-md text-sm font-medium flex items-center transition"
            >
              <FaMapMarkerAlt className="mr-2" /> Nearby Delivery
            </Link>
            <Link
              to="/product-approvals"
              className="hover:bg-green-600 px-3 py-2 rounded-md text-sm font-medium flex items-center transition"
            >
              <FaCheck className="mr-2" /> Product Approvals
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {isOpen && (
        <div className="lg:hidden bg-green-800 text-white">
          <div className="px-2 pt-2 pb-3 space-y-1">
            <Link
              to="/subcat"
              className="block px-3 py-2 rounded-md text-base font-medium hover:bg-green-600 transition flex items-center"
              onClick={toggleMenu}
            >
              <FaTools className="mr-2" /> Add Subcategory
            </Link>
            <Link
              to="/addcategories"
              className="block px-3 py-2 rounded-md text-base font-medium hover:bg-green-600 transition flex items-center"
              onClick={toggleMenu}
            >
              <FaStore className="mr-2" /> Add Category
            </Link>
            <Link
              to="/combined"
              className="block px-3 py-2 rounded-md text-base font-medium hover:bg-green-600 transition flex items-center"
              onClick={toggleMenu}
            >
              <FaBox className="mr-2" /> test Add Product
            </Link>
            <Link
              to="/"
              className="block px-3 py-2 rounded-md text-base font-medium hover:bg-green-600 transition flex items-center"
              onClick={toggleMenu}
            >
              <FaBox className="mr-2" /> Orders
            </Link>
            <Link
              to="/shopper"
              className="block px-3 py-2 rounded-md text-base font-medium hover:bg-green-600 transition flex items-center"
              onClick={toggleMenu}
            >
              <FaUsers className="mr-2" /> Shop
            </Link>
            <Link
              to="/deliveryboy"
              className="block px-3 py-2 rounded-md text-base font-medium hover:bg-green-600 transition flex items-center"
              onClick={toggleMenu}
            >
              <FaUsers className="mr-2" /> Delivery Boy
            </Link>
            <Link
              to="/update"
              className="block px-3 py-2 rounded-md text-base font-medium hover:bg-green-600 transition flex items-center"
              onClick={toggleMenu}
            >
              <FaTools className="mr-2" /> Update Category
            </Link>
            <Link
              to="/chat"
              className="block px-3 py-2 rounded-md text-base font-medium hover:bg-green-600 transition flex items-center"
              onClick={toggleMenu}
            >
              <FaCommentDots className="mr-2" /> Chat
            </Link>
            <Link
              to="/updatesubcat"
              className="block px-3 py-2 rounded-md text-base font-medium hover:bg-green-600 transition flex items-center"
              onClick={toggleMenu}
            >
              <FaCommentDots className="mr-2" /> update subcategory
            </Link>
            <Link
            to="/sellers"
            className="block px-3 py-2 rounded-md text-base font-medium hover:bg-green-600 transition flex items-center"
            onClick={toggleMenu}
          >
            <FaUser className="mr-2" /> Sellers
          </Link>
          <Link
          to="/sellerproduct"
          className="block px-3 py-2 rounded-md text-base font-medium hover:bg-green-600 transition flex items-center"
          onClick={toggleMenu}
          >
            <FaProductHunt className="mr-2" /> Seller Products
          </Link>
          <Link
            to="/nearby-delivery"
            className="block px-3 py-2 rounded-md text-base font-medium hover:bg-green-600 transition flex items-center"
            onClick={toggleMenu}
          >
            <FaMapMarkerAlt className="mr-2" /> Nearby Delivery
          </Link>
          <Link
            to="/product-approvals"
            className="block px-3 py-2 rounded-md text-base font-medium hover:bg-green-600 transition flex items-center"
            onClick={toggleMenu}
          >
            <FaCheck className="mr-2" /> Product Approvals
          </Link>
          
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
