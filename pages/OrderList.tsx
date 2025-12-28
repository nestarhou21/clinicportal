
import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Download, RefreshCw } from 'lucide-react';
import { Order, OrderStatus } from '../types';

interface OrderListProps {
  orders: Order[];
}

type StatusFilter = 'ALL' | 'ACTIVE' | 'PENDING';

const activeStatuses = new Set<OrderStatus>([
  OrderStatus.NEW,
  OrderStatus.LAB_PROCESSING,
  OrderStatus.PENDING_APPROVAL,
  OrderStatus.DELAYED,
  OrderStatus.URGENT,
]);

export const OrderList: React.FC<OrderListProps> = ({ orders }) => {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const filteredOrders = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesSearch =
        normalizedSearch.length === 0 ||
        order.orderNumber.toLowerCase().includes(normalizedSearch) ||
        order.dentist.office.toLowerCase().includes(normalizedSearch) ||
        order.patient.name.toLowerCase().includes(normalizedSearch);

      if (!matchesSearch) return false;

      if (statusFilter === 'ACTIVE') {
        return activeStatuses.has(order.status);
      }

      if (statusFilter === 'PENDING') {
        return order.status === OrderStatus.PENDING_APPROVAL;
      }

      return true;
    });
  }, [orders, searchTerm, statusFilter]);

  const totalCount = orders.length;
  const activeCount = orders.filter((order) => activeStatuses.has(order.status)).length;
  const pendingCount = orders.filter((order) => order.status === OrderStatus.PENDING_APPROVAL).length;

  return (
    <div className="space-y-12 animate-in fade-in duration-500">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Order List</h1>
          <p className="text-slate-500 text-sm">Manage and track all patient orders.</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold hover:bg-slate-50 transition-colors">
            <Download size={16} />
            Invoice Export
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold hover:bg-slate-50 transition-colors">
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-5 bg-slate-50/50 border-b border-slate-50 flex flex-wrap gap-5 items-center">
          <div className="flex bg-white border border-slate-200 rounded-lg p-1">
            <button
              onClick={() => setStatusFilter('ALL')}
              className={`px-4 py-1 text-sm font-bold rounded-md ${
                statusFilter === 'ALL'
                  ? 'text-indigo-600 bg-indigo-50'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              All {totalCount}
            </button>
            <button
              onClick={() => setStatusFilter('ACTIVE')}
              className={`px-4 py-1 text-sm font-bold rounded-md ${
                statusFilter === 'ACTIVE'
                  ? 'text-indigo-600 bg-indigo-50'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Active {activeCount}
            </button>
            <button
              onClick={() => setStatusFilter('PENDING')}
              className={`px-4 py-1 text-sm font-bold rounded-md ${
                statusFilter === 'PENDING'
                  ? 'text-indigo-600 bg-indigo-50'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Pending {pendingCount}
            </button>
          </div>
          
          <div className="flex-1 min-w-[200px] relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text" 
              placeholder="Search by ID, Office, or Patient..." 
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg py-2 pl-9 pr-4 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold hover:bg-slate-50">
            <Filter size={16} />
            Filters
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-[10px] uppercase tracking-widest font-bold text-slate-400">
              <tr>
                <th className="px-6 py-4">Order No</th>
                <th className="px-6 py-4">Office Name</th>
                <th className="px-6 py-4">Patient Name</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Channel</th>
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">Order Date</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredOrders.map((order) => (
                <tr
                  key={order.id}
                  className="group hover:bg-slate-50 transition-colors cursor-pointer"
                  onClick={() => navigate(`/orders/${order.orderNumber}`)}
                >
                  <td className="px-6 py-4">
                    <div>
                      <span className="font-bold text-slate-900">{order.orderNumber}</span>
                      <p className="text-[10px] text-slate-400 font-medium">{order.dentist.office}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{order.dentist.office}</td>
                  <td className="px-6 py-4 font-bold text-slate-800 uppercase text-xs">{order.patient.name}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[10px] font-bold tracking-tight uppercase border ${
                      order.status === OrderStatus.LAB_PROCESSING 
                        ? 'bg-slate-50 text-slate-600 border-slate-200' 
                        : 'bg-rose-50 text-rose-600 border-rose-100'
                    }`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">{order.channel ?? '-'}</td>
                  <td className="px-6 py-4 text-sm text-slate-800 font-medium">{order.product}</td>
                  <td className="px-6 py-4 text-sm text-slate-500">{order.updateDate}</td>
                  <td className="px-6 py-4 text-right">
                    <button
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-xl shadow-sm hover:bg-slate-800"
                      onClick={(event) => {
                        event.stopPropagation();
                        navigate(`/orders/${order.orderNumber}`);
                      }}
                    >
                      View Detail
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="p-5 border-t border-slate-100 bg-slate-50/30 flex justify-between items-center text-sm text-slate-500">
          <span>Showing {filteredOrders.length} of {totalCount} results</span>
          <div className="flex gap-2">
            <button className="px-3 py-1 bg-white border border-slate-200 rounded-md hover:bg-slate-50 disabled:opacity-50" disabled>Previous</button>
            <button className="px-3 py-1 bg-indigo-600 text-white border border-indigo-600 rounded-md">1</button>
            <button className="px-3 py-1 bg-white border border-slate-200 rounded-md hover:bg-slate-50">2</button>
            <button className="px-3 py-1 bg-white border border-slate-200 rounded-md hover:bg-slate-50">3</button>
            <button className="px-3 py-1 bg-white border border-slate-200 rounded-md hover:bg-slate-50">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
};
