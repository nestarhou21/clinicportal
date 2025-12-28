import React from 'react';
import { 
  ChevronLeft, 
  Search, 
  RotateCcw, 
  Plus, 
  ChevronDown, 
  Calendar, 
  Columns, 
  ChevronRight
} from 'lucide-react';

export const Settlement: React.FC = () => {
  // Mock data 
  const settlements = [
    { id: '158', date: '2025/01/06', status: 'Confirmed', amount: '99,000' },
    { id: '157', date: '2025/01/06', status: 'Confirmed', amount: '4,796,827' },
    { id: '145', date: '2024/12/05', status: 'Completed', amount: '99,000' },
    { id: '139', date: '2024/12/04', status: 'Completed', amount: '3,440,000' },
    { id: '113', date: '2024/11/08', status: 'Completed', amount: '7,013,200' },
  ];

  return (
    <div className="min-h-screen bg-white p-8 font-sans text-slate-600 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <button className="p-1 hover:bg-slate-100 rounded-full transition-colors">
            <ChevronLeft className="text-slate-500" size={24} />
          </button>
          <h1 className="text-2xl font-bold text-slate-900">Settlement</h1>
        </div>
        <button className="flex items-center gap-2 text-slate-500 hover:text-slate-800 text-sm font-medium">
          <Columns size={16} className="rotate-90" /> 
          Helpful Tips
        </button>
      </div>

      {/* Info Cards - Darker Borders */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        {/* Bank Account Card */}
        <div className="bg-slate-50 p-6 rounded-lg border border-slate-300">
           <h3 className="text-xs font-semibold text-slate-500 mb-3">Lab Bank Account</h3>
           <p className="text-base font-bold text-slate-900 mb-2">KB국민은행 485-2103-8756-901 Stephanie</p>
           <div className="flex items-center gap-1 text-[11px] text-slate-500">
             <span className="inline-block scale-x-[-1]"><Columns size={10} /></span> 
             To update your information, contact <span className="text-blue-600 cursor-pointer hover:underline font-medium">TOSDENT Support</span>
           </div>
        </div>

        {/* Currency Card */}
        <div className="bg-slate-50 p-6 rounded-lg border border-slate-300">
           <h3 className="text-xs font-semibold text-slate-500 mb-3">Currency</h3>
           <span className="inline-block px-3 py-1 bg-black text-white text-xs font-bold rounded">KRW</span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="space-y-6">
        
        {/* Controls Header - Darker Border Bottom */}
        <div className="flex items-center justify-between border-b border-slate-300 pb-4">
           <div className="flex items-baseline gap-1">
             <span className="text-lg font-bold text-slate-900">Total <span className="text-purple-600">8</span> Rows</span>
           </div>
           <button className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-300 text-slate-700 rounded text-xs font-bold hover:bg-slate-50 transition-colors">
             Show 10 rows
             <ChevronDown size={14} />
           </button>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col md:flex-row items-end justify-between gap-4 pb-4">
          <div className="flex items-end gap-8 w-full md:w-auto">
            {/* ID Filter - Darker Underline */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-900 block">ID</label>
              <div className="relative">
                <input 
                  type="text" 
                  className="w-40 border-b border-slate-400 py-1 text-sm focus:outline-none focus:border-black placeholder-transparent bg-transparent"
                />
                <Search className="absolute right-0 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              </div>
            </div>

            {/* Date Filter - Darker Underline */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-900 block">Date</label>
              <div className="flex items-center gap-2 text-slate-400 border-b border-slate-400 py-1 w-40 cursor-pointer hover:text-slate-600">
                <Calendar size={14} />
                <span className="text-sm">Calendar</span>
              </div>
            </div>

            {/* Status Filter */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-900 block">Status</label>
              <button className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 border border-slate-200 hover:bg-slate-200 hover:border-slate-300 rounded text-xs font-bold text-slate-700 transition-colors">
                <Plus size={14} />
                Add
              </button>
            </div>

            {/* Add Filter Button */}
            <button className="flex items-center gap-1.5 px-3 py-1.5 text-slate-500 hover:text-slate-900 text-xs font-bold transition-colors mb-1">
              <Plus size={14} />
              Add Filter
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-2 px-4 py-2 text-slate-500 hover:bg-slate-100 rounded-lg text-sm font-bold transition-colors">
              <RotateCcw size={14} />
              Reset
            </button>
            <button className="flex items-center gap-2 px-6 py-2 bg-[#111] text-white rounded-lg text-sm font-bold hover:bg-black transition-colors shadow-md">
              <Search size={14} />
              Search
            </button>
          </div>
        </div>
        
        {/* Table */}
        <div className="w-full overflow-hidden">
          <table className="w-full text-left">
             <thead>
               <tr className="text-xs text-slate-500 font-medium border-b border-slate-300">
                 <th className="py-4 font-normal w-24">ID</th>
                 <th className="py-4 font-normal w-48">Date</th>
                 <th className="py-4 font-normal w-40">Status</th>
                 <th className="py-4 font-normal">Actual Deposit Amount</th>
                 <th className="py-4 font-normal text-right">Details</th>
               </tr>
             </thead>
             <tbody className="divide-y divide-slate-200">
               {settlements.map((item) => (
                 <tr key={item.id} className="hover:bg-slate-50 transition-colors group">
                   <td className="py-5 text-sm text-slate-500 font-medium">{item.id}</td>
                   <td className="py-5 text-sm text-slate-500">{item.date}</td>
                   <td className="py-5">
                     {item.status === 'Confirmed' ? (
                       <span className="px-2 py-1 bg-purple-50 text-purple-700 border border-purple-100 rounded text-[11px] font-bold">
                         {item.status}
                       </span>
                     ) : (
                       <span className="px-2 py-1 bg-slate-100 text-slate-600 border border-slate-200 rounded text-[11px] font-bold">
                         {item.status}
                       </span>
                     )}
                   </td>
                   <td className="py-5 text-sm text-slate-700 font-medium">{item.amount}</td>
                   <td className="py-5 text-right">
                      {/* Darker border for Details button */}
                      <button className="inline-flex items-center gap-2 px-3 py-1.5 border border-slate-300 rounded text-xs font-bold text-slate-600 hover:bg-slate-50 hover:border-slate-400 hover:text-slate-900 transition-all bg-white shadow-sm">
                        <Search size={12} />
                        Details
                      </button>
                   </td>
                 </tr>
               ))}
             </tbody>
          </table>

          {/* Pagination - Darker top border */}
          <div className="flex items-center justify-center gap-4 py-8 mt-4 border-t border-slate-300">
             <button className="w-8 h-8 flex items-center justify-center rounded-full bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 hover:border-slate-300 transition-all">
               <ChevronLeft size={16} />
             </button>
             <span className="text-xs font-bold text-slate-600">1 / 1</span>
             <button className="w-8 h-8 flex items-center justify-center rounded-full bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 hover:border-slate-300 transition-all">
               <ChevronRight size={16} />
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};