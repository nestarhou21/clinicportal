import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Clock, 
  ChevronRight, 
  Settings, 
  Bell, 
  Store, 
  User, 
  MessageSquare,
  AlertTriangle
} from 'lucide-react';
import { Order, OrderStatus } from '../types';

// Mock Icon for Tooth (Lab) since it's not standard in Lucide
const ToothIcon = ({ className, size = 20 }: { className?: string; size?: number }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
    width={size} 
    height={size}
  >
    <path d="M7 2c-2.76 0-5 2.24-5 5 0 2.3 1.62 4.22 3.78 4.8.08 3.03.68 7.02 2.22 9.2.66 1.33 1.95 2 3.16 2h1.68c1.21 0 2.5-.67 3.16-2 1.54-2.18 2.14-6.17 2.22-9.2C20.38 11.22 22 9.3 22 7c0-2.76-2.24-5-5-5-2.03 0-3.76 1.19-4.57 2.91C11.53 3.37 9.4 2 7 2z"/>
  </svg>
);

interface DashboardProps {
  orders: Order[];
}

export const Dashboard: React.FC<DashboardProps> = ({ orders }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'Active' | 'Pending'>('Active');

  // Stats calculation
  const urgentCount = 10; // Mocked from screenshot
  const delayCount = 5;   // Mocked from screenshot

  // Mock Data for LinkTalk to match screenshot
  const linkTalkMessages = [
    { id: 1, type: 'Office', name: 'Stephanie', msg: 'sounds good, we will update you', orderId: '1000011874', date: '01/09' },
    { id: 2, type: 'Office', name: 'Stephanie', msg: '네 알겠습니다', orderId: '1000012016', date: '01/09' },
    { id: 3, type: 'Office', name: 'Stephanie', msg: 'Ok. Please let us get it here by Jan 20th. Thank you.', orderId: '1000011868', date: '01/06' },
    { id: 4, type: 'Lab', name: 'TOS DENTAL LAB', msg: '안녕하세요 원장님! 상, 하악 astron clear night guard를 선택해주셨고...', orderId: '1000011610', date: '01/06' },
    { id: 5, type: 'TOSDENT', name: 'Stephanie', msg: '원장님! 중복 결제된 내역은 환불 처리해두겠습니다. :)', orderId: '1000011303', date: '01/06' },
  ];

  const statusCards = [
    { label: 'Draft', value: 0 },
    { label: 'New', value: 7 },
    { label: 'Lab Processing', value: 10 },
    { label: 'Lab Shipped', value: 19 },
    { label: 'Pending Order', value: 0 },
    { label: 'Pending Approval', value: 5 },
  ];

  const activeOrders = [
    { id: '1', status: 'New', orderNumber: '1000012177', patient: 'Stephanie', date: '2025/01/11' },
    { id: '2', status: 'Lab Shipped', orderNumber: '1000011788', patient: 'Stephanie', date: '2025/01/11' },
    { id: '3', status: 'New', orderNumber: '1000011687', patient: 'Stephanie', date: '2025/01/11' },
  ];

  return (
    <div className="min-h-screen bg-white p-8 font-sans text-slate-700 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Home</h1>
        </div>
        <div className="flex gap-3">
           <button className="px-6 py-2 bg-[#F3F5F7] text-slate-600 rounded-lg font-medium hover:bg-slate-200 transition-colors">
             Remake
           </button>
           <button 
             onClick={() => navigate('/place-order')}
             className="px-6 py-2 bg-[#F3F5F7] text-slate-600 rounded-lg font-medium hover:bg-slate-200 transition-colors"
            >
              Place Order
            </button>
        </div>
      </div>

      {/* Order Issues */}
      <section className="mb-10">
        <h2 className="text-base font-bold text-slate-800 mb-4">Order Issues</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Urgent Order */}
          <div className="bg-[#FAFAFA] rounded-xl p-5 flex items-center justify-between cursor-pointer hover:bg-slate-100 transition-colors">
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-slate-400" size={20} />
              <span className="text-sm font-medium text-slate-600">Urgent Order</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-red-500">{urgentCount}</span>
              <ChevronRight className="text-slate-300" size={20} />
            </div>
          </div>
          
          {/* Delay Order */}
          <div className="bg-[#FAFAFA] rounded-xl p-5 flex items-center justify-between cursor-pointer hover:bg-slate-100 transition-colors">
            <div className="flex items-center gap-3">
              <Clock className="text-slate-400" size={20} />
              <span className="text-sm font-medium text-slate-600">Delay Order</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-red-500">{delayCount}</span>
              <ChevronRight className="text-slate-300" size={20} />
            </div>
          </div>
        </div>
      </section>

      {/* My Order Status */}
      <section className="mb-10">
        <h2 className="text-base font-bold text-slate-800 mb-4">My Order Status</h2>
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 divide-x divide-y md:divide-y-0 divide-slate-200">
          {statusCards.map((card, i) => (
            <div key={i} className="p-6 hover:bg-slate-50 transition-colors cursor-pointer group h-32 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="text-xs text-slate-400 font-medium">{card.label}</span>
                <ChevronRight size={16} className="text-slate-200 group-hover:text-slate-400" />
              </div>
              <div className="text-center text-2xl font-bold text-slate-800">{card.value}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom Section: Order List & LinkTalk */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left: Order List */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-base font-bold text-slate-800">Order List</h2>
          </div>
          
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm min-h-[500px]">
            {/* Tabs */}
            <div className="flex items-center gap-6 px-6 pt-6 pb-2 border-b border-slate-100">
              <button 
                onClick={() => setActiveTab('Active')}
                className={`text-lg font-bold pb-2 ${activeTab === 'Active' ? 'text-slate-900' : 'text-slate-300'}`}
              >
                Active <span className="text-purple-600 ml-1">36</span>
              </button>
              <button 
                onClick={() => setActiveTab('Pending')}
                className={`text-lg font-bold pb-2 ${activeTab === 'Pending' ? 'text-slate-900' : 'text-slate-300'}`}
              >
                Pending <span className="text-purple-600 ml-1">5</span>
              </button>
            </div>

            {/* Table Header */}
            <div className="grid grid-cols-12 px-6 py-4 text-xs font-medium text-slate-400 border-b border-slate-50">
              <div className="col-span-2">Order Status</div>
              <div className="col-span-3">Order Number</div>
              <div className="col-span-4">Patient Name</div>
              <div className="col-span-3 text-right">Order Update Date</div>
            </div>

            {/* Table Rows */}
            <div className="divide-y divide-slate-50">
              {activeOrders.map((order) => (
                <div key={order.id} className="grid grid-cols-12 px-6 py-5 items-center hover:bg-slate-50 transition-colors cursor-pointer">
                  <div className="col-span-2">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-bold border ${
                      order.status === 'New' 
                        ? 'bg-white border-slate-200 text-slate-600' 
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}>
                      {order.status === 'New' ? <ToothIcon size={10} className="text-slate-400" /> : <Store size={10} className="text-slate-400" />}
                      {order.status}
                    </span>
                  </div>
                  <div className="col-span-3 text-sm text-slate-500 font-medium">{order.orderNumber}</div>
                  <div className="col-span-4 text-sm text-slate-700 font-medium">{order.patient}</div>
                  <div className="col-span-3 text-right text-sm text-slate-400">{order.date}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: LinkTalk */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm h-full flex flex-col">
            <div className="p-5 border-b border-slate-100 flex items-center gap-2">
              <div className="w-6 h-6 bg-purple-600 rounded flex items-center justify-center">
                 <MessageSquare size={14} className="text-white" />
              </div>
              <h3 className="font-bold text-slate-800">LinkTalk</h3>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              <div className="text-xs text-slate-400 mb-2">Recent</div>
              
              {linkTalkMessages.map((msg) => (
                <div key={msg.id} className="flex gap-3 group cursor-pointer">
                  {/* Avatar */}
                  <div className="mt-1">
                    {msg.type === 'Office' && <User className="text-purple-500 bg-purple-50 p-1 rounded-full w-8 h-8" />}
                    {msg.type === 'Lab' && <ToothIcon className="text-green-600 bg-green-50 p-1.5 rounded-full w-8 h-8" />}
                    {msg.type === 'TOSDENT' && <div className="text-white bg-purple-600 text-[10px] font-bold rounded-full w-8 h-8 flex items-center justify-center">D</div>}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0 border-b border-slate-50 pb-4 group-last:border-0">
                    <div className="flex justify-between items-start mb-0.5">
                      <div className="flex items-center gap-1">
                        <span className="font-bold text-slate-800 text-sm">
                          {msg.type === 'Lab' || msg.type === 'TOSDENT' ? msg.type : 'Office'}
                        </span>
                        <span className="text-xs text-slate-400 truncate max-w-[100px]">{msg.name}</span>
                      </div>
                    </div>
                    
                    <p className="text-xs text-slate-600 line-clamp-2 mb-2 leading-relaxed">
                      {msg.msg}
                    </p>

                    <div className="flex justify-between items-end">
                      <span className="text-[10px] text-slate-300">{msg.orderId}</span>
                      <span className="text-[10px] text-slate-400">{msg.date}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};