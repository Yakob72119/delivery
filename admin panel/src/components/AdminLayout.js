import React from 'react';

const sidebarLinks = [
  { name: 'Dashboard', path: '/dashboard' },
  { name: 'Products', path: '/products' },
  { name: 'Orders', path: '/orders' },
  { name: 'Categories', path: '/categories' },
  { name: 'Sellers', path: '/sellers' },
  { name: 'Delivery', path: '/deliveryboy' },
  // Add more links as needed
];

export default function AdminLayout({ children }) {
  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar: hidden on mobile, visible on md+ */}
      <aside className="hidden md:flex w-64 bg-white shadow-lg flex-col">
        <div className="h-16 flex items-center justify-center font-bold text-xl border-b">Admin Panel</div>
        <nav className="flex-1 p-4 space-y-2">
          {sidebarLinks.map(link => (
            <a
              key={link.name}
              href={link.path}
              className="block px-4 py-2 rounded hover:bg-gray-200 text-gray-700 font-medium"
            >
              {link.name}
            </a>
          ))}
        </nav>
      </aside>
      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Topbar: hidden on mobile, visible on md+ */}
        <header className="hidden md:flex h-16 bg-white shadow items-center px-6 justify-between">
          <div className="font-semibold text-lg">YeneAdmin</div>
          <div className="flex items-center space-x-4">
            {/* Placeholder for user/profile/settings */}
            <span className="text-gray-600">Admin</span>
          </div>
        </header>
        {/* Content: add md:pl-0 to remove sidebar padding on mobile */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
} 