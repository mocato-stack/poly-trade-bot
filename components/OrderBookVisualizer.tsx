import React from 'react';
import { MarketState } from '../types';
import { ArrowRight, CheckCircle2, AlertTriangle } from 'lucide-react';
import { MIN_PROFIT_MARGIN } from '../constants';

interface OrderBookVisualizerProps {
  data: MarketState | null;
}

const OrderBookVisualizer: React.FC<OrderBookVisualizerProps> = ({ data }) => {
  if (!data) return (
    <div className="flex-1 min-h-[400px] flex items-center justify-center text-zinc-600 bg-zinc-900/50 rounded-lg border border-dashed border-zinc-800">
      請選擇一個市場以查看訂單簿
    </div>
  );

  // We are looking for arbitrage: Buying YES and Buying NO.
  // This means we look at the ASK side of both books.
  const bestAskYes = data.obYes.asks[0];
  const bestAskNo = data.obNo.asks[0];
  
  const totalCost = bestAskYes.price + bestAskNo.price;
  const profit = 1.0 - totalCost;
  const isProfitable = profit >= MIN_PROFIT_MARGIN;

  return (
    <div className="flex flex-col gap-4">
      {/* Visualizer Container */}
      <div className="grid grid-cols-2 gap-4">
        {/* YES Token */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
            <h4 className="text-emerald-500 font-bold mb-3 text-center uppercase tracking-widest text-xs">代幣 YES</h4>
            <div className="space-y-1">
                <div className="flex justify-between text-xs text-zinc-500 pb-1 border-b border-zinc-800">
                    <span>賣價 (Ask)</span>
                    <span>數量</span>
                </div>
                {data.obYes.asks.slice(0, 5).map((level, i) => (
                    <div key={i} className={`flex justify-between text-sm font-mono ${i === 0 ? 'text-white bg-emerald-900/20 rounded px-1' : 'text-zinc-400 px-1'}`}>
                        <span>${level.price.toFixed(3)}</span>
                        <span>{level.size.toFixed(0)}</span>
                    </div>
                ))}
            </div>
        </div>

        {/* NO Token */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
            <h4 className="text-rose-500 font-bold mb-3 text-center uppercase tracking-widest text-xs">代幣 NO</h4>
            <div className="space-y-1">
                <div className="flex justify-between text-xs text-zinc-500 pb-1 border-b border-zinc-800">
                    <span>賣價 (Ask)</span>
                    <span>數量</span>
                </div>
                {data.obNo.asks.slice(0, 5).map((level, i) => (
                    <div key={i} className={`flex justify-between text-sm font-mono ${i === 0 ? 'text-white bg-rose-900/20 rounded px-1' : 'text-zinc-400 px-1'}`}>
                        <span>${level.price.toFixed(3)}</span>
                        <span>{level.size.toFixed(0)}</span>
                    </div>
                ))}
            </div>
        </div>
      </div>

      {/* Arbitrage Calculator Logic Visualization */}
      <div className={`border rounded-lg p-6 relative overflow-hidden transition-all duration-300 ${isProfitable ? 'bg-emerald-950/30 border-emerald-500/50' : 'bg-zinc-900 border-zinc-800'}`}>
        <div className="absolute top-0 right-0 p-2 opacity-10">
            {isProfitable ? <CheckCircle2 size={100} /> : <AlertTriangle size={100} />}
        </div>
        
        <div className="flex items-center justify-between relative z-10">
            <div className="text-center">
                <p className="text-xs text-zinc-500 uppercase">成本 YES</p>
                <p className="text-2xl font-mono text-emerald-400">${bestAskYes.price.toFixed(3)}</p>
            </div>
            <div className="text-zinc-600 font-light text-2xl">+</div>
            <div className="text-center">
                <p className="text-xs text-zinc-500 uppercase">成本 NO</p>
                <p className="text-2xl font-mono text-rose-400">${bestAskNo.price.toFixed(3)}</p>
            </div>
            <div className="text-zinc-600 font-light text-2xl">=</div>
            <div className="text-center">
                <p className="text-xs text-zinc-500 uppercase">總成本</p>
                <p className={`text-2xl font-mono font-bold ${isProfitable ? 'text-white' : 'text-zinc-300'}`}>${totalCost.toFixed(3)}</p>
            </div>
            <div className="h-8 w-px bg-zinc-700 mx-4"></div>
             <div className="text-center">
                <p className="text-xs text-zinc-500 uppercase">價差 (利潤)</p>
                <p className={`text-3xl font-mono font-bold ${isProfitable ? 'text-emerald-400 drop-shadow-[0_0_10px_rgba(52,211,153,0.5)]' : 'text-zinc-500'}`}>
                    {(profit * 100).toFixed(2)}%
                </p>
            </div>
        </div>
        
        {isProfitable && (
             <div className="mt-4 flex items-center gap-2 text-emerald-400 text-sm animate-pulse">
                <ArrowRight size={16} />
                <span>偵測到套利機會！正在執行 FOK 訂單...</span>
             </div>
        )}
      </div>
    </div>
  );
};

export default OrderBookVisualizer;