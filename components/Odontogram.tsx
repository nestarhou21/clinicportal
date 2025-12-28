
import React from 'react';

interface OdontogramProps {
  selectedTeeth: number[];
  onToggleTeeth: (tooth: number) => void;
  arc: 'Maxilla' | 'Mandible';
}

export const Odontogram: React.FC<OdontogramProps> = ({ selectedTeeth, onToggleTeeth, arc }) => {
  // Simple schematic layout for a teeth arc
  const upperTeeth = Array.from({ length: 16 }, (_, i) => i + 1);
  const lowerTeeth = Array.from({ length: 16 }, (_, i) => 32 - i);

  const currentTeeth = arc === 'Maxilla' ? upperTeeth : lowerTeeth;

  return (
    <div className="relative w-full max-w-md mx-auto aspect-[1.5/1] flex flex-wrap justify-center items-center gap-3 p-6 bg-slate-50 rounded-2xl border border-slate-200">
      <div className="grid grid-cols-8 gap-4">
        {currentTeeth.map((num) => (
          <button
            key={num}
            onClick={() => onToggleTeeth(num)}
            className={`group relative w-10 h-12 flex flex-col items-center justify-center rounded-lg border-2 transition-all ${
              selectedTeeth.includes(num)
                ? 'bg-indigo-100 border-indigo-600 text-indigo-700 shadow-md transform scale-105'
                : 'bg-white border-slate-200 text-slate-400 hover:border-indigo-300 hover:text-indigo-400'
            }`}
          >
            <span className="text-[10px] font-bold absolute top-1">{num}</span>
            <div className={`mt-2 w-6 h-6 rounded-t-lg border-2 ${
              selectedTeeth.includes(num) ? 'border-indigo-600 bg-indigo-500' : 'border-slate-300'
            }`}></div>
          </button>
        ))}
      </div>
      <div className="w-full text-center mt-4">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{arc} View</span>
      </div>
    </div>
  );
};
