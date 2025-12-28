import React, { useMemo, useState } from 'react';
import { 
  Search, 
  RefreshCw, 
  ChevronLeft, 
  ChevronDown,
  FileText,
  File,
  Wrench,
  Truck,
  Flag
} from 'lucide-react';
import { Order, OrderStatus } from '../types';

// Mocking the Tooth icon since it's not in standard Lucide sets
const ToothIcon = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    className={className}
    width="24" height="24"
  >
    <path d="M7 2c-2.76 0-5 2.24-5 5 0 2.3 1.62 4.22 3.78 4.8.08 3.03.68 7.02 2.22 9.2.66 1.33 1.95 2 3.16 2h1.68c1.21 0 2.5-.67 3.16-2 1.54-2.18 2.14-6.17 2.22-9.2C20.38 11.22 22 9.3 22 7c0-2.76-2.24-5-5-5-2.03 0-3.76 1.19-4.57 2.91C11.53 3.37 9.4 2 7 2z"/>
  </svg>
);

interface OrderBoardProps {
  orders: Order[];
  onMoveOrder: (orderId: string, status: OrderStatus) => void;
}

export const OrderBoard: React.FC<OrderBoardProps> = ({ orders, onMoveOrder }) => {
  const [filters, setFilters] = useState({ orderNumber: '', office: '', patient: '', dentist: '' });

  const columns = [
    { 
      id: OrderStatus.PENDING_APPROVAL, 
      label: 'Pending Approval & Pending Order', 
      icon: <FileText size={18} className="text-red-500" />,
      headerClass: 'text-red-500',
      countBg: 'bg-gray-200',
    },
    { 
      id: OrderStatus.DRAFT, 
      label: 'Draft', 
      icon: <File size={18} className="text-gray-500" />,
      headerClass: 'text-gray-600',
      countBg: 'bg-gray-200',
    },
    { 
      id: OrderStatus.NEW, 
      label: 'New', 
      icon: <ToothIcon className="text-purple-600 w-5 h-5" />,
      headerClass: 'text-purple-600',
      countBg: 'bg-gray-200',
    },
    { 
      id: OrderStatus.LAB_PROCESSING, 
      label: 'Lab Processing', 
      icon: <Wrench size={18} className="text-gray-500" />,
      headerClass: 'text-gray-600',
      countBg: 'bg-gray-200',
    },
    { 
      id: OrderStatus.LAB_SHIPPED, 
      label: 'Lab Shipped', 
      icon: <Truck size={18} className="text-gray-500" />,
      headerClass: 'text-gray-600',
      countBg: 'bg-gray-200',
    },
  ];

  const handleDragStart = (event: React.DragEvent<HTMLDivElement>, orderId: string) => {
    event.dataTransfer.setData('text/plain', orderId);
    event.dataTransfer.effectAllowed = 'move';
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>, status: OrderStatus) => {
    event.preventDefault();
    const orderId = event.dataTransfer.getData('text/plain');
    if (orderId) {
      onMoveOrder(orderId, status);
    }
  };

  const visibleOrders = useMemo(() => {
    const orderNumber = filters.orderNumber.trim().toLowerCase();
    const office = filters.office.trim().toLowerCase();
    const patient = filters.patient.trim().toLowerCase();
    const dentist = filters.dentist.trim().toLowerCase();

    return orders.filter((order) => {
      if (orderNumber && !order.orderNumber.toLowerCase().includes(orderNumber)) return false;
      if (office && !order.dentist.office.toLowerCase().includes(office)) return false;
      if (patient && !order.patient.name.toLowerCase().includes(patient)) return false;
      if (dentist && !order.dentist.name?.toLowerCase().includes(dentist)) return false; 
      return true;
    });
  }, [orders, filters]);

  const handleFilterChange = (field: string, value: string) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="bg-white h-screen flex flex-col p-6 font-sans text-slate-600 overflow-hidden">
      {/* Custom Scrollbar Styles for the columns */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent; 
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #cbd5e1; 
          border-radius: 20px;       
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background-color: #94a3b8; 
        }
      `}</style>

      {/* Header */}
      <div className="flex-shrink-0 mb-6 flex items-center gap-2">
        <button className="p-1 hover:bg-slate-100 rounded-full">
          <ChevronLeft className="text-slate-400" size={24} />
        </button>
        <h1 className="text-2xl font-bold text-slate-800">Order Board</h1>
      </div>

      {/* Filter Section */}
      <div className="flex-shrink-0 bg-[#F3F5F7] p-5 rounded-xl mb-6">
        <div className="flex flex-col md:flex-row gap-4 items-end">
          
          <div className="flex-1 space-y-1 w-full">
            <label className="text-xs text-slate-500 font-bold ml-1 uppercase">Order Number</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Enter an order number"
                value={filters.orderNumber}
                onChange={(e) => handleFilterChange('orderNumber', e.target.value)}
                className="w-full pl-4 pr-10 py-2.5 rounded-lg border border-slate-200 focus:border-slate-400 focus:ring-0 text-sm shadow-sm"
              />
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            </div>
          </div>

          <div className="flex-1 space-y-1 w-full">
            <label className="text-xs text-slate-500 font-bold ml-1 uppercase">Office</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Enter an office name"
                value={filters.office}
                onChange={(e) => handleFilterChange('office', e.target.value)}
                className="w-full pl-4 pr-10 py-2.5 rounded-lg border border-slate-200 focus:border-slate-400 focus:ring-0 text-sm shadow-sm"
              />
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            </div>
          </div>

          <div className="flex-1 space-y-1 w-full">
            <label className="text-xs text-slate-500 font-bold ml-1 uppercase">Patient</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Enter a patient's name"
                value={filters.patient}
                onChange={(e) => handleFilterChange('patient', e.target.value)}
                className="w-full pl-4 pr-10 py-2.5 rounded-lg border border-slate-200 focus:border-slate-400 focus:ring-0 text-sm shadow-sm"
              />
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            </div>
          </div>

          <div className="flex-1 space-y-1 w-full">
            <label className="text-xs text-slate-500 font-bold ml-1 uppercase">Dentist</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Enter a dentist's name"
                value={filters.dentist}
                onChange={(e) => handleFilterChange('dentist', e.target.value)}
                className="w-full pl-4 pr-10 py-2.5 rounded-lg border border-slate-200 focus:border-slate-400 focus:ring-0 text-sm shadow-sm"
              />
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            </div>
          </div>

          <div className="flex gap-3 w-full md:w-auto mt-2 md:mt-0">
            <button 
              onClick={() => setFilters({ orderNumber: '', office: '', patient: '', dentist: '' })}
              className="bg-white text-slate-700 font-bold px-6 py-2.5 rounded-lg text-sm shadow-sm hover:bg-gray-50 transition-colors border border-slate-200"
            >
              Reset
            </button>
            <button className="bg-[#111111] text-white font-bold px-6 py-2.5 rounded-lg text-sm hover:bg-black transition-colors shadow-lg">
              Search
            </button>
          </div>
        </div>
      </div>

      {/* Stats and Controls */}
      <div className="flex-shrink-0 flex justify-between items-center mb-4">
        <div className="text-slate-500 font-bold text-sm">
          Total Orders <span className="text-slate-900">{orders.length}</span>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1 text-slate-500 text-sm cursor-pointer hover:text-slate-700 font-medium">
            <span>Sort by Turnaround Date</span>
            <ChevronDown size={14} />
          </div>
          <button className="flex items-center gap-1.5 text-purple-600 bg-purple-50 px-3 py-1.5 rounded-md text-sm font-bold hover:bg-purple-100 transition-colors">
            <RefreshCw size={14} />
            Refresh Board
          </button>
        </div>
      </div>

      {/* Kanban Board Container - constrained height */}
      <div className="flex-1 flex overflow-x-auto gap-4 pb-2 min-h-0">
        {columns.map((col) => {
          const columnOrders = visibleOrders.filter((order) => order.status === col.id);
          return (
            <div
              key={col.id}
              className="w-[280px] flex-shrink-0 flex flex-col h-full"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => handleDrop(event, col.id)}
            >
              {/* Column Header */}
              <div className="flex-shrink-0 bg-white p-3 rounded-xl border border-slate-300 shadow-sm flex items-center justify-between mb-3 mr-2">
                <div className="flex items-center gap-2">
                  {col.icon}
                  <span className={`font-bold text-sm ${col.headerClass} leading-tight`}>
                    {col.label}
                  </span>
                </div>
                <div className={`${col.countBg} text-slate-600 text-xs font-bold px-2 py-1 rounded-full min-w-[24px] text-center`}>
                  {columnOrders.length}
                </div>
              </div>

              {/* Scrollable Drop Area / Order List */}
              <div className="flex-1 overflow-y-auto min-h-0 space-y-3 custom-scrollbar pr-2 pb-2">
                {columnOrders.map((order) => (
                  <div
                    key={order.id}
                    draggable
                    onDragStart={(event) => handleDragStart(event, order.id)}
                    className="bg-white p-4 rounded-xl border border-slate-300 shadow-sm hover:shadow-md transition-all cursor-grab active:cursor-grabbing group"
                  >
                    {/* Top Row: ID and Date */}
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-xs text-slate-400 font-medium">{order.orderNumber}</span>
                      <div className="flex items-center gap-1 text-red-500">
                        <Flag size={10} fill="currentColor" />
                        <span className="text-[10px] font-bold">{order.updateDate}</span>
                      </div>
                    </div>

                    {/* Middle Row: Names */}
                    <div className="mb-4">
                      <div className="text-xs text-slate-500 mb-0.5 font-medium">{order.patient.name}</div>
                      <div className="font-bold text-slate-900 text-sm">{order.dentist.office}</div>
                    </div>

                    {/* Bottom Row: Scanner Type */}
                    <div className="flex justify-end border-t border-slate-100 pt-2">
                      <span className="text-[10px] text-slate-400 font-bold">
                        {order.category === 'Digital Dentistry' ? 'Medit' : '3Shape'}
                      </span>
                    </div>
                  </div>
                ))}
                
                {/* Empty State / Dropzone visual */}
                {columnOrders.length === 0 && (
                   <div className="h-24 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center text-slate-400 text-xs font-bold">
                     Drop here
                   </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};