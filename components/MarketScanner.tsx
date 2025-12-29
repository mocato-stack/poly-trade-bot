import React from 'react';
import { Market } from '../types';
import { Clock, TrendingUp } from 'lucide-react';

interface MarketScannerProps {
  markets: Market[];
  activeId: string | null;
  onSelect: (id: string) => void;
}

const MarketScanner: React.FC<MarketScannerProps> = ({ markets, activeId, onSelect }) => {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden flex flex-col h-full">
      <div className="p-4 border-b border-zinc-800 flex justify-between items-center">
        <h3 className="font-semibold text-zinc-100 flex items-center gap-2">
          <TrendingUp size={16} className="text-indigo-500" />
          活躍市場
        </h3>
        <span className="text-xs bg-indigo-500/10 text-indigo-400 px-2 py-1 rounded-full">
          掃描器：開啟
        </span>
      </div>
      <div className="overflow-y-auto flex-1">
        {markets.map((m) => {
          const timeLeft = Math.max(0, Math.floor((new Date(m.endDate).getTime() - Date.now()) / 1000));
          const mins = Math.floor(timeLeft / 60);
          const secs = timeLeft % 60;
          
          return (
            <button
              key={m.conditionId}
              onClick={() => onSelect(m.conditionId)}
              className={`w-full text-left p-4 border-b border-zinc-800/50 hover:bg-zinc-800 transition-colors ${
                activeId === m.conditionId ? 'bg-zinc-800/80 border-l-2 border-l-indigo-500' : 'border-l-2 border-l-transparent'
              }`}
            >
              <div className="text-sm text-zinc-200 font-medium truncate">{m.question}</div>
              <div className="flex items-center gap-4 mt-2">
                <div className="flex items-center gap-1 text-xs text-zinc-500">
                  <Clock size={12} />
                  <span>到期: {mins}分 {secs}秒</span>
                </div>
                <div className="text-xs text-zinc-600 bg-zinc-950 px-1.5 py-0.5 rounded">
                  ID: {m.conditionId.slice(0, 6)}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MarketScanner;