import React, { useState } from 'react';
import { Search, ExternalLink, Edit, Package, X, ChevronDown } from 'lucide-react';

interface ShippingItem {
  id: string;
  trackingNumber: string;
  carrier: string;
  orderNumbers: string[];
  officeName: string;
  country: string;
  createdDate: string;
  dayOfWeek: string;
}

const mockShippingData: ShippingItem[] = [
  {
    id: '3000000405',
    trackingNumber: '3209436705',
    carrier: 'DHL',
    orderNumbers: ['1000009865'],
    officeName: 'Tavistock dental',
    country: 'CA',
    createdDate: '2025/01/10',
    dayOfWeek: 'Friday',
  },
  {
    id: '3000000389',
    trackingNumber: '7963267115',
    carrier: 'DHL',
    orderNumbers: ['1000003456', '1000003457', '1000003458'],
    officeName: 'Floss Dental Pearland',
    country: 'US',
    createdDate: '2025/01/10',
    dayOfWeek: 'Friday',
  },
  {
    id: '3000000388',
    trackingNumber: '7963264691',
    carrier: 'DHL',
    orderNumbers: ['1000011811'],
    officeName: 'Warrnambool Smile Dental',
    country: 'AU',
    createdDate: '2025/01/10',
    dayOfWeek: 'Friday',
  },
  {
    id: '3000000386',
    trackingNumber: '3292382903',
    carrier: 'DHL',
    orderNumbers: ['1000010626'],
    officeName: 'New Gen Dental Surgery',
    country: 'AU',
    createdDate: '2025/01/09',
    dayOfWeek: 'Thursday',
  },
  {
    id: '3000000385',
    trackingNumber: '2583813610',
    carrier: 'DHL',
    orderNumbers: ['1000011851'],
    officeName: 'Clover Dental Care - West Haven',
    country: 'US',
    createdDate: '2025/01/09',
    dayOfWeek: 'Thursday',
  },
  {
    id: '3000000384',
    trackingNumber: '2583809900',
    carrier: 'DHL',
    orderNumbers: ['1000011836'],
    officeName: 'calimesa dental',
    country: 'US',
    createdDate: '2025/01/09',
    dayOfWeek: 'Thursday',
  },
  {
    id: '3000000374',
    trackingNumber: '5991891183',
    carrier: 'DHL',
    orderNumbers: ['1000011788'],
    officeName: 'Kokua Smiles (KFDC)',
    country: 'US',
    createdDate: '2025/01/08',
    dayOfWeek: 'Wednesday',
  },
  {
    id: '3000000373',
    trackingNumber: '6330600334',
    carrier: 'DHL',
    orderNumbers: ['1000011760', '1000011761'],
    officeName: 'Jinhyun Cho DDS',
    country: 'US',
    createdDate: '2025/01/08',
    dayOfWeek: 'Wednesday',
  },
];

export const ShippingManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [editingShipping, setEditingShipping] = useState<ShippingItem | null>(null);
  const [editTrackingNumber, setEditTrackingNumber] = useState('');
  const [editCarrier, setEditCarrier] = useState('');
  const [isEditingTracking, setIsEditingTracking] = useState(false);

  const filteredData = mockShippingData.filter((item) => {
    const search = searchTerm.toLowerCase();
    return (
      item.trackingNumber.toLowerCase().includes(search) ||
      item.orderNumbers.some((order) => order.toLowerCase().includes(search)) ||
      item.officeName.toLowerCase().includes(search)
    );
  });

  const handleEdit = (item: ShippingItem) => {
    setEditingShipping(item);
    setEditTrackingNumber(item.trackingNumber);
    setEditCarrier(item.carrier);
    setIsEditingTracking(false);
  };

  const handleCloseEdit = () => {
    setEditingShipping(null);
    setEditTrackingNumber('');
    setEditCarrier('');
    setIsEditingTracking(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Shipping Management</h1>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-colors">
          <Package size={16} />
          Create Shipping
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-5 bg-slate-50/50 border-b border-slate-100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Tracking Number, Order Number, Office Name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg py-2 pl-9 pr-4 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-[10px] uppercase tracking-widest font-bold text-slate-400">
              <tr>
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Tracking Number</th>
                <th className="px-6 py-4">Order Number</th>
                <th className="px-6 py-4">Office Name</th>
                <th className="px-6 py-4">Created Date</th>
                <th className="px-6 py-4">Documents</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredData.map((item) => (
                <tr key={item.id} className="group hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <span className="text-sm text-slate-500">{item.id}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <a
                        href={`#tracking-${item.trackingNumber}`}
                        className="text-sm font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                      >
                        {item.trackingNumber}
                      </a>
                      <p className="text-[10px] text-slate-400 font-semibold uppercase mt-0.5">
                        {item.carrier}
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <a
                        href={`#order-${item.orderNumbers[0]}`}
                        className="text-sm font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                      >
                        {item.orderNumbers[0]}
                      </a>
                      {item.orderNumbers.length > 1 && (
                        <span className="text-xs font-semibold text-blue-600">
                          + {item.orderNumbers.length - 1}more
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-sm font-medium text-slate-800">{item.officeName}</p>
                      <p className="text-[10px] text-slate-400 font-semibold uppercase mt-0.5">
                        {item.country}
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{item.createdDate}</p>
                      <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                        {item.dayOfWeek}
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <button className="text-slate-300 hover:text-slate-600 transition-colors">
                      <ExternalLink size={16} />
                    </button>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => handleEdit(item)}
                      className="inline-flex items-center gap-1.5 text-slate-400 hover:text-slate-600 text-sm font-medium transition-colors"
                    >
                      <Edit size={14} />
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-5 border-t border-slate-100 bg-slate-50/30 flex justify-between items-center text-sm text-slate-500">
          <span>Showing {filteredData.length} of {mockShippingData.length} results</span>
          <div className="flex gap-2">
            <button className="px-3 py-1 bg-white border border-slate-200 rounded-md hover:bg-slate-50 disabled:opacity-50" disabled>
              Previous
            </button>
            <button className="px-3 py-1 bg-indigo-600 text-white border border-indigo-600 rounded-md">1</button>
            <button className="px-3 py-1 bg-white border border-slate-200 rounded-md hover:bg-slate-50">2</button>
            <button className="px-3 py-1 bg-white border border-slate-200 rounded-md hover:bg-slate-50">3</button>
            <button className="px-3 py-1 bg-white border border-slate-200 rounded-md hover:bg-slate-50">Next</button>

      {/* Edit Shipping Modal */}
      {editingShipping && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg relative animate-in fade-in zoom-in-95 duration-200">
            <button
              type="button"
              onClick={handleCloseEdit}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-600 transition"
            >
              <X size={18} />
            </button>
            
            <div className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Edit Shipping Information</h2>
              
              {/* Tracking Number */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-900 mb-2">Tracking Number</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={editTrackingNumber}
                    onChange={(e) => setEditTrackingNumber(e.target.value)}
                    disabled={!isEditingTracking}
                    className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 disabled:bg-gray-50 disabled:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900"
                  />
                  <button
                    type="button"
                    onClick={() => setIsEditingTracking(!isEditingTracking)}
                    className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-semibold hover:bg-gray-800 transition"
                  >
                    Edit
                  </button>
                </div>
              </div>

              {/* Delivery Carrier */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-900 mb-2">Delivery Carrier</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setEditCarrier('UPS')}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                      editCarrier === 'UPS'
                        ? 'bg-gray-900 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    UPS
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditCarrier('DHL')}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                      editCarrier === 'DHL'
                        ? 'bg-gray-900 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    DHL
                  </button>
                </div>
              </div>

              {/* Orders */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-900 mb-2">Orders</label>
                <p className="text-xs text-gray-400 mb-3">
                  You can add orders for shipments that do not have a tracking number entered.
                </p>
                
                <div className="relative mb-3">
                  <button
                    type="button"
                    className="w-full text-left border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-400 hover:bg-gray-50 flex items-center justify-between"
                  >
                    <span>Office Name *</span>
                    <ChevronDown size={16} />
                  </button>
                </div>

                {/* Order List */}
                <div className="space-y-2">
                  {editingShipping.orderNumbers.map((orderNum, idx) => (
                    <div key={orderNum} className="bg-gray-50 rounded-lg p-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <a
                            href={`#order-${orderNum}`}
                            className="text-sm font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                          >
                            {orderNum}
                          </a>
                          <p className="text-sm text-gray-700 mt-1">violet pantic</p>
                          <p className="text-xs text-gray-400 mt-0.5">{editingShipping.officeName}</p>
                        </div>
                        <span className="text-xs text-red-500 font-medium">- 2024/11/20</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
          </div>
        </div>
      </div>
    </div>
  );
};
