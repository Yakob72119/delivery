import { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Menu, X, Truck, ShoppingBasket, User, CreditCard, Settings, Home } from 'lucide-react';

const SidebarMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const pathname = location.pathname;
  const [isMobile, setIsMobile] = useState(false);

  // Check if mobile on mount and resize
  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    
    checkIfMobile();
    window.addEventListener('resize', checkIfMobile);
    
    return () => window.removeEventListener('resize', checkIfMobile);
  }, []);

  // Close menu when clicking outside on mobile
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isMobile && isOpen && !event.target.closest('.sidebar-container')) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMobile, isOpen]);

  const menuItems = [
 
    { label: 'Telalaki Deliveries', path: '/telalaki-drivers', icon: <Truck size={10} /> },
    { label: 'Shufers', path: '/shufers', icon: <ShoppingBasket size={10} /> },
    { label: 'UOM', path: '/uom', icon: <Settings size={10} /> },
  ];

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        className={`fixed top-4 left-4 z-50 bg-green-600 text-white p-3 rounded-xl shadow-lg transition-all duration-300 hover:bg-green-700 ${
          isOpen ? 'rotate-90' : ''
        } lg:hidden`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle menu"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Overlay */}
      {isOpen && isMobile && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"></div>
      )}

      {/* Sidebar */}
      <div
        className={`sidebar-container fixed top-0 left-0 h-full w-72 bg-gradient-to-b from-green-800 to-green-900 text-white p-6 shadow-2xl transform transition-transform duration-300 z-40 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        {/* Logo/Branding */}
        <div className="flex items-center mb-10">
          <div className="bg-white text-green-800 p-2 rounded-lg mr-3">
            <Truck size={28} />
          </div>
          <h1 className="text-2xl font-bold">Telalaki</h1>
        </div>

        {/* Menu Items */}
        <nav>
          <ul className="space-y-3">
            {menuItems.map((item) => (
              <li key={item.path}>
                <Link to={item.path}>
                  <div
                    className={`flex items-center p-4 rounded-xl transition-all duration-200 ${
                      pathname === item.path
                        ? 'bg-green-700 shadow-inner'
                        : 'hover:bg-green-700/50'
                    }`}
                    onClick={() => isMobile && setIsOpen(false)}
                  >
                    <span className="mr-3">{item.icon}</span>
                    <span className="font-medium">{item.label}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Footer/User Info */}
        <div className="absolute bottom-6 left-0 right-0 px-6">
          <div className="border-t border-green-700 pt-4">
            <div className="flex items-center">
              <div className="bg-white text-green-800 rounded-full w-10 h-10 flex items-center justify-center mr-3">
                <User size={20} />
              </div>
              <div>
                {/* User info content */}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SidebarMenu;
