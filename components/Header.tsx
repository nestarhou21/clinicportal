import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, Settings, HelpCircle, MessageSquare, CreditCard, User, Megaphone, ClipboardList } from 'lucide-react';
import { NotificationCategory, NotificationItem } from '../types';

interface HeaderProps {
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onMarkRead: (id: string) => void;
}

const filterOptions: { label: string; value: NotificationCategory | 'ALL'; icon: React.ElementType }[] = [
  { label: 'All', value: 'ALL', icon: Bell },
  { label: 'LinkTalk', value: 'LinkTalk', icon: MessageSquare },
  { label: 'Order', value: 'Order', icon: ClipboardList },
  { label: 'Payment', value: 'Payment', icon: CreditCard },
  { label: 'User', value: 'User', icon: User },
  { label: 'Promotion', value: 'Promotion', icon: Megaphone },
];

export const Header: React.FC<HeaderProps> = ({ notifications, onMarkAllRead, onMarkRead }) => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<NotificationCategory | 'ALL'>('ALL');

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.isRead).length,
    [notifications]
  );

  const filteredNotifications = useMemo(() => {
    if (activeFilter === 'ALL') return notifications;
    return notifications.filter((item) => item.category === activeFilter);
  }, [notifications, activeFilter]);

  const canMarkAllRead = unreadCount > 0;

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center gap-4 flex-1">
        <div className="relative w-96 max-w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search orders, patients, or invoices..."
            className="w-full bg-slate-50 border-none rounded-lg py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative">
          <button
            onClick={() => setIsOpen((prev) => !prev)}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors relative"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {isOpen && (
            <div className="absolute right-0 mt-3 w-[380px] rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60 z-20 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-slate-900">Notification</p>
                  <p className="text-[11px] text-slate-400">You have {unreadCount} unread updates.</p>
                </div>
                <button
                  onClick={onMarkAllRead}
                  disabled={!canMarkAllRead}
                  className={`text-[11px] font-semibold px-3 py-1.5 rounded-full border transition-all ${
                    canMarkAllRead
                      ? 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      : 'border-slate-100 text-slate-300 cursor-not-allowed'
                  }`}
                >
                  Read All
                </button>
              </div>

              <div className="px-4 py-3 flex flex-wrap gap-2 border-b border-slate-100">
                {filterOptions.map((option) => {
                  const isActive = activeFilter === option.value;
                  const Icon = option.icon;
                  return (
                    <button
                      key={option.value}
                      onClick={() => setActiveFilter(option.value)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all ${
                        isActive ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      <Icon size={12} />
                      {option.label}
                    </button>
                  );
                })}
              </div>

              <div className="max-h-[420px] overflow-y-auto">
                {filteredNotifications.length === 0 ? (
                  <div className="px-5 py-8 text-center text-sm text-slate-400">No notifications yet.</div>
                ) : (
                  filteredNotifications.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => onMarkRead(item.id)}
                      className={`w-full text-left px-5 py-4 border-b border-slate-100 hover:bg-slate-50 transition-colors ${
                        item.isRead ? 'bg-white' : 'bg-slate-50/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4 text-[11px] text-slate-400 mb-1">
                        <span className="font-semibold text-slate-500">{item.title}</span>
                        <span>{item.time}</span>
                      </div>
                      <p className="text-sm text-slate-700">{item.message}</p>
                      <div className="mt-3 flex items-center gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                          {item.category}
                        </span>
                        {item.statusTag && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                            {item.statusTag}
                          </span>
                        )}
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
        <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors">
          <Settings size={20} />
        </button>
        <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors">
          <HelpCircle size={20} />
        </button>
        <div className="h-6 w-[1px] bg-slate-200 mx-2"></div>
        <button 
          onClick={() => navigate('/place-order')}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors shadow-sm shadow-indigo-200"
        >
          New Order
        </button>
      </div>
    </header>
  );
};
