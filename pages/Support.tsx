
import React from 'react';
import { Send, Plus, Image, Paperclip, Smile, MoreHorizontal } from 'lucide-react';

export const Support: React.FC = () => {
  return (
    <div className="h-[calc(100vh-140px)] flex flex-col animate-in fade-in duration-500">
       <div className="mb-8">
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">TOSDENT Support</h1>
          <p className="text-slate-500 text-sm">Direct communication with our technical and support teams.</p>
        </div>

        <div className="flex-1 bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden flex">
          <div className="w-80 border-r border-slate-100 hidden lg:flex flex-col">
             <div className="p-6 border-b border-slate-100">
                <div className="relative">
                  <input type="text" placeholder="Search chats..." className="w-full bg-slate-50 border-none rounded-xl py-2 px-4 text-sm" />
                </div>
             </div>
             <div className="flex-1 overflow-y-auto">
                {[
                  { name: 'TOSDENT Support', last: 'Case #1000012177 updated', active: true, time: '10:30 AM' },
                  { name: 'Dr. Stephanie (Blue Dental)', last: 'Thanks for the quick turnaround!', active: false, time: 'Yesterday' },
                  { name: 'Billing Dept.', last: 'Invoice #847 is now ready', active: false, time: 'Monday' },
                ].map((chat, i) => (
                  <div key={i} className={`p-4 flex gap-3 cursor-pointer transition-colors ${chat.active ? 'bg-indigo-50/50 border-r-4 border-r-indigo-600' : 'hover:bg-slate-50'}`}>
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 flex-shrink-0 flex items-center justify-center font-bold text-slate-400">
                      {chat.name[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                       <div className="flex justify-between items-baseline mb-1">
                          <p className="text-sm font-bold truncate">{chat.name}</p>
                          <span className="text-[10px] text-slate-400">{chat.time}</span>
                       </div>
                       <p className="text-xs text-slate-500 truncate">{chat.last}</p>
                    </div>
                  </div>
                ))}
             </div>
          </div>

          <div className="flex-1 flex flex-col bg-slate-50/30">
             <div className="px-6 py-4 bg-white border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold">D</div>
                   <div>
                      <p className="font-bold text-slate-900">TOSDENT Support</p>
                      <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Now</span>
                      </div>
                   </div>
                </div>
                <button className="p-2 text-slate-400 hover:text-slate-600"><MoreHorizontal /></button>
             </div>

             <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="flex flex-col items-center text-center space-y-2 py-8">
                   <div className="w-16 h-16 bg-white rounded-3xl shadow-sm border border-slate-100 flex items-center justify-center text-slate-300">
                      <Smile size={32} />
                   </div>
                   <p className="text-xs font-bold text-slate-400 uppercase tracking-widest pt-4">Conversation started on Jan 08, 2025</p>
                </div>

                <div className="flex justify-end">
                   <div className="max-w-[70%] bg-indigo-600 text-white p-4 rounded-2xl rounded-tr-none shadow-lg shadow-indigo-100">
                      <p className="text-sm">Hello, I have a question regarding the scan quality of Case #1000012184. Could you please check if it's sufficient for the aligners?</p>
                      <span className="text-[10px] opacity-60 mt-2 block font-medium">10:30 AM</span>
                   </div>
                </div>

                <div className="flex items-start gap-3">
                   <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex-shrink-0 flex items-center justify-center text-xs font-bold">D</div>
                   <div className="max-w-[70%] bg-white p-4 rounded-2xl rounded-tl-none border border-slate-100 shadow-sm">
                      <p className="text-sm">Hi Dr. Wong! Our technicians are reviewing the case right now. Based on the preview, it looks like the molar areas might need a re-scan for better accuracy. We will confirm in 15 minutes.</p>
                      <span className="text-[10px] text-slate-400 mt-2 block font-medium">10:32 AM</span>
                   </div>
                </div>

                <div className="flex justify-end">
                   <div className="max-w-[70%] bg-indigo-600 text-white p-4 rounded-2xl rounded-tr-none shadow-lg shadow-indigo-100">
                      <p className="text-sm">Understood. I will wait for the final confirmation before calling the patient back in. Thanks!</p>
                      <span className="text-[10px] opacity-60 mt-2 block font-medium">10:35 AM</span>
                   </div>
                </div>
             </div>

             <div className="p-6 bg-white border-t border-slate-100">
                <div className="relative bg-slate-50 rounded-2xl p-2 border border-slate-100 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:bg-white transition-all">
                   <textarea rows={2} placeholder="Type your message here..." className="w-full bg-transparent border-none p-3 text-sm focus:ring-0 outline-none resize-none"></textarea>
                   <div className="flex items-center justify-between px-2 pt-2 pb-1 border-t border-slate-100 mt-2">
                      <div className="flex gap-2">
                         <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"><Image size={20}/></button>
                         <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"><Paperclip size={20}/></button>
                         <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"><Smile size={20}/></button>
                      </div>
                      <button className="flex items-center gap-2 px-6 py-2 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200">
                        <Send size={16} />
                        Send
                      </button>
                   </div>
                </div>
                <p className="text-[10px] text-slate-400 text-center mt-3 font-medium uppercase tracking-widest">Typical response time: 5-10 minutes</p>
             </div>
          </div>
        </div>
    </div>
  );
};
