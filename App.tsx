
import React, { useEffect, useRef, useState } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './pages/Dashboard';
import { OrderList } from './pages/OrderList';
import { OrderDetail } from './pages/OrderDetail';
import { OrderBoard } from './pages/OrderBoard';
import { ShippingManagement } from './pages/ShippingManagement';
import { NewOrderWizard } from './pages/NewOrderWizard';
import { Settlement } from './pages/Settlement';
import { Support } from './pages/Support';
import { Notifications } from './pages/Notifications';
import { NotificationItem, Order, OrderStatus } from './types';
import { mockOrders } from './data/mockOrders';
import { mockNotifications } from './data/mockNotifications';

const AppContent: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const mainContentRef = useRef<HTMLElement | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [orders, setOrders] = useState<Order[]>(mockOrders);
  const [notifications, setNotifications] = useState<NotificationItem[]>(mockNotifications);

  useEffect(() => {
    mainContentRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  const handleCreateOrder = (order: Order) => {
    setOrders((prev) => [order, ...prev]);
  };

  const handleUpdateOrderStatus = (
    orderId: string,
    status: OrderStatus,
    updates?: Partial<Pick<Order, 'progressEndDate' | 'shippingNumber'>>
  ) => {
    const stampedDate = new Date().toISOString().slice(0, 10).replace(/-/g, '/');
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status, updateDate: stampedDate, ...updates } : order
      )
    );
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
  };

  const handleMarkRead = (id: string) => {
    setNotifications((prev) => prev.map((item) => (item.id === id ? { ...item, isRead: true } : item)));
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50">
      <Sidebar 
        isOpen={isSidebarOpen} 
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)} 
      />
      
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header
          notifications={notifications}
          onMarkAllRead={handleMarkAllRead}
          onMarkRead={handleMarkRead}
        />
        
        <main ref={mainContentRef} className="flex-1 overflow-y-auto p-8 md:p-10 lg:p-12">
          <div className="mx-auto w-full max-w-[1400px]">
            <Routes>
              <Route path="/" element={<Dashboard orders={orders} />} />
              <Route path="/notifications" element={
                <Notifications
                  notifications={notifications}
                  onMarkAllRead={handleMarkAllRead}
                  onMarkRead={handleMarkRead}
                />
              } />
              <Route path="/orders" element={<OrderList orders={orders} />} />
              <Route
                path="/orders/:orderNumber"
                element={<OrderDetail orders={orders} onUpdateStatus={handleUpdateOrderStatus} />}
              />
              <Route path="/board" element={<OrderBoard orders={orders} onMoveOrder={handleUpdateOrderStatus} />} />
              <Route path="/place-order" element={
                <NewOrderWizard
                  onCancel={() => navigate('/')}
                  onSubmit={handleCreateOrder}
                />
              } />
              <Route path="/shipping" element={<ShippingManagement />} />
              <Route path="/settlement" element={<Settlement />} />
              <Route path="/support" element={<Support />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
};

export default App;
