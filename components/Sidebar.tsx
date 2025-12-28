
import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Home,
  ClipboardList,
  Layout,
  Truck,
  Package,
  Wallet,
  MessageSquare,
  Bell,
  ChevronLeft,
  PlusCircle,
  ChevronRight,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onToggle }) => {
  const location = useLocation();
  
  const menuItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/notifications', icon: Bell, label: 'Notification' },
  ];

  const secondaryItems = [
    { path: '/settlement', icon: Wallet, label: 'Settlement' },
    { path: '/support', icon: MessageSquare, label: 'Support' },
  ];

  const isOrderPath = location.pathname === '/orders' || location.pathname === '/board';
  const [isOrderOpen, setIsOrderOpen] = React.useState(true);

  return (
    <aside 
      className={`relative h-full bg-white border-r border-slate-200 transition-all duration-300 ${
        isOpen ? 'w-64' : 'w-20'
      } flex flex-col`}
    >
      <div className="p-4 flex items-center justify-between">
        {isOpen ? (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">T</div>
            <span className="text-xl font-bold tracking-tight">TOSDENT</span>
          </div>
        ) : (
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold mx-auto">D</div>
        )}
      </div>

      <div className="px-4 mb-6">
        <NavLink
          to="/place-order"
          className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl transition-colors ${
            isOpen ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'p-3'
          } hover:bg-indigo-100`}
        >
          <PlusCircle size={20} />
          {isOpen && <span>Place Order</span>}
        </NavLink>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 space-y-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                isActive
                  ? 'bg-slate-900 text-white shadow-lg shadow-slate-200'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`
            }
          >
            <item.icon size={20} />
            {isOpen && <span className="font-medium">{item.label}</span>}
          </NavLink>
        ))}

        <div className="mt-2">
          {isOpen && (
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-6 mb-2 px-3">
              Order Management
            </div>
          )}
          <button
            onClick={() => setIsOrderOpen((prev) => !prev)}
            className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg transition-all ${
              isOrderPath ? 'bg-slate-900 text-white shadow-lg shadow-slate-200' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <div className="flex items-center gap-3">
              <ClipboardList size={20} />
              {isOpen && <span className="font-medium">Order Management</span>}
            </div>
            {isOpen && (
              <ChevronRight
                size={16}
                className={`transition-transform duration-200 ${isOrderOpen ? 'rotate-90' : ''}`}
              />
            )}
          </button>

          {isOrderOpen && (
            <div className={`mt-1 space-y-1 ${isOpen ? 'pl-8' : 'pl-3'}`}>
              <NavLink
                to="/orders"
                className={({ isActive }) =>
                  `w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 font-semibold'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                <ClipboardList size={18} />
                {isOpen && <span>Order List</span>}
              </NavLink>
              <NavLink
                to="/board"
                className={({ isActive }) =>
                  `w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 font-semibold'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                <Layout size={18} />
                {isOpen && <span>Order Board</span>}
              </NavLink>
            </div>
          )}
        </div>

        <div className="mt-2 space-y-1">
          <NavLink
            to="/shipping"
            className={({ isActive }) =>
              `w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                isActive
                  ? 'bg-slate-900 text-white shadow-lg shadow-slate-200'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`
            }
          >
            <Package size={20} />
            {isOpen && <span className="font-medium">Shipping Management</span>}
          </NavLink>
          {secondaryItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-lg shadow-slate-200'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              <item.icon size={20} />
              {isOpen && <span className="font-medium">{item.label}</span>}
            </NavLink>
          ))}
        </div>
      </nav>

      <div className="p-4 border-t border-slate-100">
        <div className={`flex items-center ${isOpen ? 'gap-3' : 'justify-center'}`}>
          <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center overflow-hidden">
            <img src="https://picsum.photos/seed/dentist/40/40" alt="Profile" />
          </div>
          {isOpen && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">Dr. Stephanie</p>
              <p className="text-xs text-slate-400 truncate">Dentist</p>
            </div>
          )}
        </div>
      </div>

      <button 
        onClick={onToggle}
        className="absolute -right-3 top-20 w-6 h-6 bg-white border border-slate-200 rounded-full flex items-center justify-center shadow-sm hover:bg-slate-50 transition-colors z-10"
      >
        <ChevronLeft size={14} className={`transition-transform duration-300 ${!isOpen ? 'rotate-180' : ''}`} />
      </button>
    </aside>
  );
};
