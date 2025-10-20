import { NavLink } from 'react-router-dom';
import { AiOutlineShop, AiOutlineScan, AiOutlineHome, AiOutlineMessage, AiOutlineBell } from 'react-icons/ai';
import { twMerge } from 'tailwind-merge';

const BottomNav = () => {
  const navItems = [
    { id: 'shops', label: 'Shops', icon: AiOutlineShop, path: '/shops' },
    { id: 'scan', label: 'Scan', icon: AiOutlineScan, path: '/scan' },
    { id: 'home', label: 'Home', icon: AiOutlineHome, path: '/delivery' },
    { id: 'available', label: 'Available', icon: AiOutlineBell, path: '/available-orders' },
    { id: 'chat', label: 'Chat', icon: AiOutlineMessage, path: '/chat' },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 bg-white shadow-md border-t border-gray-200 flex justify-around py-1 z-50">
      {navItems.map(({ id, label, icon: Icon, path }) => (
        <NavLink
          key={id}
          to={path}
          className={({ isActive }) =>
            twMerge(
              'flex flex-col items-center text-sm transition-colors duration-200',
              isActive ? 'text-green-600 font-semibold' : 'text-gray-500 hover:text-green-500'
            )
          }
        >
          <Icon size={18} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
};

export default BottomNav;
