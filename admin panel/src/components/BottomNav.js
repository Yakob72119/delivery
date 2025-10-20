import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  AiOutlineHome, 
  AiFillFile, 
  AiOutlineAppstoreAdd, 
  AiFillProduct, 
  AiFillAccountBook, 
  AiFillContainer, 
  AiTwotoneUpCircle, 
  AiOutlineShop, 
  AiFillCar, 
  AiOutlineEnvironment,
  AiOutlineMore,
  AiOutlineClose,
  AiOutlineCheck
} from "react-icons/ai";
import { BsBoxSeam } from "react-icons/bs";

const BottomNav = () => {
  const [activeTab, setActiveTab] = useState("orders");
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const navigate = useNavigate();

  // Core navigation items (most frequently used)
  const coreItems = [
    { id: "orders", label: "Orders", icon: <BsBoxSeam />, route: "/" },
    { id: "add-product", label: "Add Item", icon: <AiOutlineAppstoreAdd />, route: "/addproduct" },
    { id: "products", label: "Products", icon: <AiFillProduct />, route: "/productlist" },
    { id: "approved", label: "Approve", icon: <AiTwotoneUpCircle/>, route: "/Approveorders" },
  ];

  // Additional items in "More" section
  const moreItems = [
    { id: "telalaki", label: "Telalaki", icon: <AiFillCar/>, route: "/telalaki" },
    { id: "add-categories", label: "Add Category", icon: <AiFillContainer />, route: "/addcategories" },
    { id: "shop", label: "Shop Locations", icon: <AiOutlineShop />, route: "/shop" },
    { id: "assigned", label: "Assigned Orders", icon: <AiFillFile/>, route: "/assigned" },
    { id: "nearby-delivery", label: "Nearby Delivery", icon: <AiOutlineEnvironment/>, route: "/nearby-delivery" },
    { id: "product-approvals", label: "Product Approvals", icon: <AiOutlineCheck/>, route: "/product-approvals" },
    { id: "sellers", label: "Sellers", icon: <AiOutlineShop/>, route: "/sellers" },
    { id: "chat", label: "Chat", icon: <AiFillAccountBook/>, route: "/chat" },
  ];

  const handleNavigation = (route, id) => {
    setActiveTab(id);
    navigate(route);
    setShowMoreMenu(false);
  };

  const handleMoreClick = () => {
    setShowMoreMenu(!showMoreMenu);
  };

  return (
    <>
      {/* More Menu Modal */}
      {showMoreMenu && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-20 flex items-end">
          <div className="bg-white w-full rounded-t-3xl shadow-2xl animate-slide-up max-h-[70vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800">More Options</h3>
              <button
                onClick={() => setShowMoreMenu(false)}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <AiOutlineClose className="text-xl text-gray-600" />
              </button>
            </div>
            
            {/* More Items Grid */}
            <div className="p-4">
              <div className="grid grid-cols-3 gap-4">
                {moreItems.map((item) => (
                  <button
                    key={item.id}
                    className={`flex flex-col items-center justify-center p-4 rounded-2xl transition-all ${
                      activeTab === item.id
                        ? "bg-green-100 text-green-600 shadow-md" 
                        : "bg-gray-50 text-gray-600 hover:bg-green-50 hover:text-green-600 hover:shadow-sm"
                    }`}
                    onClick={() => handleNavigation(item.route, item.id)}
                  >
                    <div className="text-2xl mb-2">{item.icon}</div>
                    <span className="text-xs font-medium text-center leading-tight">
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white shadow-lg border-t flex items-center h-16 z-10">
        <div className="flex justify-around items-center w-full">
          {/* Core Navigation Items */}
          {coreItems.map((item) => (
            <button
              key={item.id}
              className={`flex flex-col items-center justify-center group transition-all ${
                activeTab === item.id
                  ? "text-green-600 scale-105" 
                  : "text-gray-500 hover:text-green-600"
              }`}
              onClick={() => handleNavigation(item.route, item.id)}
              aria-label={item.label}
            >
              <div className={`text-xl mb-1 transition-transform ${
                activeTab === item.id ? "scale-110" : "group-hover:scale-105"
              }`}>
                {item.icon}
              </div>
              <span className={`text-xs font-medium ${
                activeTab === item.id ? "font-bold" : ""
              }`}>
                {item.label}
              </span>
            </button>
          ))}

          {/* More Button */}
          <button
            className={`flex flex-col items-center justify-center group transition-all ${
              showMoreMenu
                ? "text-green-600 scale-105" 
                : "text-gray-500 hover:text-green-600"
            }`}
            onClick={handleMoreClick}
            aria-label="More options"
          >
            <div className={`text-xl mb-1 transition-transform ${
              showMoreMenu ? "scale-110 rotate-45" : "group-hover:scale-105"
            }`}>
              <AiOutlineMore />
            </div>
            <span className={`text-xs font-medium ${
              showMoreMenu ? "font-bold" : ""
            }`}>
              More
            </span>
          </button>
        </div>

        {/* Active Tab Indicator */}
        <div
          className="absolute bottom-0 h-[3px] bg-green-600 transition-all duration-300 rounded-t-full"
          style={{
            width: `${100 / 5}%`, // 5 items total (4 core + 1 more)
            left: `${(coreItems.findIndex((item) => item.id === activeTab) * 100) / 5}%`,
            opacity: activeTab === "more" ? 0 : 1,
          }}
        />
      </nav>

      {/* Custom Animation Styles */}
      <style jsx>{`
        @keyframes slide-up {
          from {
            transform: translateY(100%);
          }
          to {
            transform: translateY(0);
          }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
      `}</style>
    </>
  );
};

export default BottomNav;
