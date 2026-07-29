import { useState } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Languages } from 'lucide-react';

const navItems = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/events', label: 'Events' },
  { to: '/admin/categories', label: 'Categories' },
  { to: '/admin/customers', label: 'Customers' },
  { to: '/admin/payments', label: 'Payments' },
  { to: '/admin/analytics', label: 'AI analytics' },
  
];

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { i18n } = useTranslation();

  return (
    <div className="min-h-screen bg-paper">
      {/* Top bar — only visible on mobile/tablet, holds the hamburger toggle */}
      <div className="md:hidden flex items-center gap-3 bg-[#2B2A38] px-4 py-3">
        <button
          onClick={() => setSidebarOpen(true)}
          className="text-paper text-2xl leading-none"
          aria-label="Open menu"
        >
          ☰
        </button>
        <span className="text-gray-300 text-sm font-medium">Admin Menu</span>
      </div>

      <div className="flex">
        {/* Backdrop — clicking outside the open drawer closes it */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/40 z-40 md:hidden"
          />
        )}

        <aside
          className={`
            fixed md:static top-0 left-0 h-screen md:h-auto w-[220px] md:w-[190px]
            bg-ink px-3.5 py-5 flex flex-col gap-1 shrink-0 z-50
            transition-transform duration-200
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0
          `}
        >
          <div className="flex items-center justify-between mb-5 md:block">
            <Link to="/admin" className="text-paper font-display text-base px-2.5">EventMeaekel</Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="text-gray-400 text-xl md:hidden px-2.5"
              aria-label="Close menu"
            >
              ✕
            </button>
          </div>

          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `text-base px-2.5 py-2.5 rounded-lg ${
                  isActive ? 'bg-[#2B2A38] text-paper' : 'text-gray-400 hover:text-paper'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          <div className="mt-auto pt-3 border-t border-[#2B2A38]">
            <button
              onClick={() => i18n.changeLanguage(i18n.language === 'en' ? 'am' : 'en')}
              className="w-full flex items-center gap-2.5 text-gray-400 hover:text-paper hover:bg-[#2B2A38] text-sm px-2.5 py-2.5 rounded-lg transition-colors"
            >
              <Languages size={16} />
              {i18n.language === 'en' ? 'አማርኛ' : 'English'}
            </button>
          </div>
        </aside>

        <main className="flex-1 p-4 sm:p-8 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;