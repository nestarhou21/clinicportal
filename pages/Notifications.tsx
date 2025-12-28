import React, { useMemo, useState } from 'react';
import { Bell, ClipboardList, CreditCard, Megaphone, MessageSquare, User } from 'lucide-react';
import { NotificationCategory, NotificationItem } from '../types';

interface NotificationsProps {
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

export const Notifications: React.FC<NotificationsProps> = ({ notifications, onMarkAllRead, onMarkRead }) => {
  const [activeFilter, setActiveFilter] = useState<NotificationCategory | 'ALL'>('ALL');

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.isRead).length,
    [notifications]
  );

  const filteredNotifications = useMemo(() => {
    if (activeFilter === 'ALL') return notifications;
    return notifications.filter((item) => item.category === activeFilter);
  }, [notifications, activeFilter]);

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Notification</h1>
          <p className="text-slate-500 text-sm">Track order updates, messages, and payments.</p>
        </div>
        <button
          onClick={onMarkAllRead}
          disabled={unreadCount === 0}
          className={`px-4 py-2 rounded-lg text-xs font-bold border transition-all ${
            unreadCount > 0
              ? 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              : 'bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed'
          }`}
        >
          Mark all as read
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap gap-2">
          {filterOptions.map((option) => {
            const isActive = activeFilter === option.value;
            const Icon = option.icon;
            return (
              <button
                key={option.value}
                onClick={() => setActiveFilter(option.value)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all ${
                  isActive ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                }`}
              >
                <Icon size={12} />
                {option.label}
              </button>
            );
          })}
        </div>

        <div className="divide-y divide-slate-100">
          {filteredNotifications.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-slate-400">No notifications yet.</div>
          ) : (
            filteredNotifications.map((item) => (
              <button
                key={item.id}
                onClick={() => onMarkRead(item.id)}
                className={`w-full text-left px-6 py-5 transition-colors ${
                  item.isRead ? 'bg-white hover:bg-slate-50' : 'bg-slate-50/70 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-500">{item.title}</span>
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                      {item.category}
                    </span>
                  </div>
                  <span>{item.time}</span>
                </div>
                <p className="text-sm text-slate-700">{item.message}</p>
                {item.statusTag && (
                  <span className="mt-3 inline-flex text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                    {item.statusTag}
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
