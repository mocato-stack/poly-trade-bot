import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Activity, DollarSign, Cpu, Settings, PlayCircle, PauseCircle, X } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

import StatsCard from './components/StatsCard';
import Terminal from './components/Terminal';
import MarketScanner from './components/MarketScanner';
import OrderBookVisualizer from './components/OrderBookVisualizer';

import { MOCK_MARKETS, REFRESH_RATE_MS, MIN_PROFIT_MARGIN } from './constants';
import { Market, LogEntry, MarketState, TradeStat } from './types';

// Utility for generating random order book prices around 0.50
const generateRandomPrice = (base: number, variance: number) => {
  return base + (Math.random() * variance * 2 - variance);
};

const App: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  // Settings State
  const [settings, setSettings] = useState({
    apiKey: "********************************",
    slippage: 0.5,
    minProfit: 1.0,
    tradeAmount: 10.0
  });

  const [activeMarketId, setActiveMarketId] = useState<string | null>(null);
  const [marketState, setMarketState] = useState<MarketState | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [stats, setStats] = useState<TradeStat[]>([]);
  const [totalProfit, setTotalProfit] = useState(0);
  const [execCount, setExecCount] = useState(0);

  // Helper to add logs
  const addLog = useCallback((message: string, type: LogEntry['type'] = 'INFO') => {
    setLogs(prev => [
      ...prev,
      {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toLocaleTimeString(),
        type,
        message
      }
    ].slice(-50)); // Keep last 50 logs
  }, []);

  // System Initialization
  useEffect(() => {
    addLog("系統已初始化。CLOB 客戶端：已連線。", "INFO");
    addLog("Polymarket Gamma API：已連線。", "INFO");
    addLog("等待使用者啟動指令...", "WARNING");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The "Bot" Loop
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      // 1. Discovery Phase (Simulated)
      if (!activeMarketId) {
        // Auto-select first market for demo purposes if none selected
        setActiveMarketId(MOCK_MARKETS[0].conditionId);
        addLog(`[市場發現] 找到候選：${MOCK_MARKETS[0].question}`, "INFO");
        return;
      }

      // 2. Data Fetch & Analysis Phase
      const currentMarket = MOCK_MARKETS.find(m => m.conditionId === activeMarketId);
      if (!currentMarket) return;

      // Simulate fluctuating prices
      // We want to occasionally trigger an arb opportunity (sum < 1.0)
      // Base price 0.495 + 0.495 = 0.99 (profit)
      // Base price 0.505 + 0.505 = 1.01 (loss/no trade)
      const isLucky = Math.random() > 0.85; // 15% chance of arb
      const basePrice = isLucky ? 0.49 : 0.505; 
      
      const askYes = generateRandomPrice(basePrice, 0.015);
      const askNo = generateRandomPrice(basePrice, 0.015);
      
      const newState: MarketState = {
        market: currentMarket,
        obYes: { asks: [{ price: askYes, size: 500 }], bids: [] },
        obNo: { asks: [{ price: askNo, size: 450 }], bids: [] },
        spread: 1.0 - (askYes + askNo),
        timestamp: Date.now()
      };

      setMarketState(newState);

      // 3. Execution Phase
      // Use dynamic settings for profit margin calculation
      const minProfitDecimal = settings.minProfit / 100;

      if (newState.spread >= minProfitDecimal) {
        addLog(`[套利機會] 價差 ${(newState.spread * 100).toFixed(2)}% > 最小 ${settings.minProfit.toFixed(1)}%`, "SUCCESS");
        
        // Simulate Execution Latency
        setTimeout(() => {
            const profitAmt = settings.tradeAmount * newState.spread; // Use settings.tradeAmount
            setTotalProfit(p => p + profitAmt);
            setExecCount(c => c + 1);
            addLog(`[執行] FOK 訂單已成交。利潤：+$${profitAmt.toFixed(4)}`, "SUCCESS");
        }, 200);
      } else {
        // Occasionally log scanning status
        if (Math.random() > 0.7) {
            addLog(`[掃描] ${currentMarket.tokenYes}/${currentMarket.tokenNo} 總和：${(askYes+askNo).toFixed(3)}。無套利空間。`, "INFO");
        }
      }

      // Update Chart Stats
      setStats(prev => [
        ...prev,
        {
            timestamp: new Date().toLocaleTimeString(),
            profit: totalProfit,
            spread: newState.spread * 100
        }
      ].slice(-20)); // Keep last 20 points

    }, REFRESH_RATE_MS);

    return () => clearInterval(interval);
  }, [isRunning, activeMarketId, addLog, totalProfit, settings.minProfit, settings.tradeAmount]);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-200 p-6 font-sans selection:bg-indigo-500/30 relative">
      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/50">
                    <h2 className="font-semibold text-zinc-100 flex items-center gap-2">
                        <Settings size={18} className="text-indigo-500" />
                        系統設定
                    </h2>
                    <button onClick={() => setShowSettings(false)} className="text-zinc-500 hover:text-zinc-300 transition-colors">
                        <X size={20} />
                    </button>
                </div>
                <div className="p-6 space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Polygon 私鑰</label>
                        <input 
                            type="text" 
                            value={settings.apiKey} 
                            onChange={(e) => setSettings({...settings, apiKey: e.target.value})}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-sm text-zinc-400 font-mono focus:outline-none focus:border-indigo-500 transition-colors" 
                        />
                        <p className="text-[10px] text-zinc-600">基於安全考量，私鑰通常透過環境變數設定，此處僅供模擬。</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                         <div className="space-y-2">
                            <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">最大滑點</label>
                            <div className="flex items-center gap-2 bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 focus-within:border-indigo-500 transition-colors">
                                <input 
                                    type="number" 
                                    value={settings.slippage} 
                                    onChange={(e) => setSettings({...settings, slippage: parseFloat(e.target.value)})}
                                    step="0.1"
                                    min="0"
                                    className="bg-transparent w-full text-sm font-mono text-zinc-300 focus:outline-none"
                                />
                                <span className="text-xs text-zinc-600">%</span>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">最小利潤</label>
                            <div className="flex items-center gap-2 bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 focus-within:border-indigo-500 transition-colors">
                                <input 
                                    type="number" 
                                    value={settings.minProfit} 
                                    onChange={(e) => setSettings({...settings, minProfit: parseFloat(e.target.value)})}
                                    step="0.1"
                                    min="0"
                                    className="bg-transparent w-full text-sm font-mono text-zinc-300 focus:outline-none"
                                />
                                <span className="text-xs text-zinc-600">%</span>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">每次下單金額</label>
                            <div className="flex items-center gap-2 bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 focus-within:border-indigo-500 transition-colors">
                                <span className="text-xs text-zinc-600">$</span>
                                <input 
                                    type="number" 
                                    value={settings.tradeAmount} 
                                    onChange={(e) => setSettings({...settings, tradeAmount: parseFloat(e.target.value)})}
                                    step="10"
                                    min="1"
                                    className="bg-transparent w-full text-sm font-mono text-zinc-300 focus:outline-none"
                                />
                                <span className="text-xs text-zinc-600">USDC</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="p-4 border-t border-zinc-800 bg-zinc-900/50 flex justify-end gap-2">
                    <button onClick={() => setShowSettings(false)} className="px-4 py-2 text-sm text-zinc-400 hover:text-zinc-200 transition-colors">取消</button>
                    <button onClick={() => {
                        setShowSettings(false);
                        addLog(`系統配置已更新：最小利潤 ${settings.minProfit}%, 下單 $${settings.tradeAmount}`, "INFO");
                    }} className="px-4 py-2 text-sm bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-md shadow-lg shadow-indigo-500/20 transition-all">
                        儲存變更
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Header */}
      <header className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-900/20">
                <Activity className="text-white" />
            </div>
            <div>
                <h1 className="text-xl font-bold text-white tracking-tight">PolyArb 終端機</h1>
                <p className="text-xs text-zinc-500 font-mono">v2.4.0 • CLOB: 已連線 • Polygon 主網</p>
            </div>
        </div>
        <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900 rounded-full border border-zinc-800">
                <div className={`w-2 h-2 rounded-full ${isRunning ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></div>
                <span className="text-xs font-mono text-zinc-400">{isRunning ? '系統運作中' : '系統已停止'}</span>
            </div>
            <button 
                onClick={() => {
                    setIsRunning(!isRunning);
                    addLog(isRunning ? "正在停止機器人迴圈..." : "正在啟動主要事件迴圈...", isRunning ? "WARNING" : "INFO");
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium text-sm transition-all ${
                    isRunning 
                    ? 'bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 border border-rose-500/20' 
                    : 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border border-emerald-500/20'
                }`}
            >
                {isRunning ? <PauseCircle size={18}/> : <PlayCircle size={18} />}
                {isRunning ? '停止機器人' : '啟動機器人'}
            </button>
            <button 
                onClick={() => setShowSettings(true)}
                className="p-2 text-zinc-400 hover:text-white transition-colors"
                title="設定"
            >
                <Settings size={20} />
            </button>
        </div>
      </header>

      {/* Main Grid */}
      <div className="grid grid-cols-12 gap-6 h-[calc(100vh-100px)]">
        
        {/* Left Column: Stats & Market List (3 cols) */}
        <div className="col-span-12 lg:col-span-3 flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4">
                <StatsCard 
                    title="總利潤" 
                    value={`$${totalProfit.toFixed(4)}`} 
                    subValue="今日 +12.5%" 
                    icon={DollarSign} 
                    colorClass="text-emerald-400 bg-emerald-400/10"
                />
                <StatsCard 
                    title="執行次數" 
                    value={execCount.toString()} 
                    subValue="FOK 訂單" 
                    icon={Cpu} 
                    colorClass="text-indigo-400 bg-indigo-400/10"
                />
            </div>
            <MarketScanner 
                markets={MOCK_MARKETS} 
                activeId={activeMarketId} 
                onSelect={(id) => {
                    setActiveMarketId(id);
                    addLog(`手動介入：切換至市場 ${id.slice(0,8)}`, 'WARNING');
                }}
            />
        </div>

        {/* Middle Column: Visualization & Charts (6 cols) */}
        <div className="col-span-12 lg:col-span-6 flex flex-col gap-6">
            <OrderBookVisualizer data={marketState} />
            
            <div className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg p-4 flex flex-col min-h-[250px]">
                <h3 className="text-sm font-semibold text-zinc-400 mb-4">即時價差變異</h3>
                <div className="flex-1 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={stats}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                            <XAxis dataKey="timestamp" hide />
                            <YAxis domain={[-2, 5]} stroke="#52525b" fontSize={10} />
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a' }}
                                itemStyle={{ color: '#e4e4e7' }}
                            />
                            <Line 
                                type="monotone" 
                                dataKey="spread" 
                                stroke="#818cf8" 
                                strokeWidth={2} 
                                dot={false} 
                                isAnimationActive={false}
                            />
                            {/* Threshold Line */}
                            <Line type="step" dataKey={() => settings.minProfit} stroke="#34d399" strokeDasharray="5 5" strokeWidth={1} dot={false} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>

        {/* Right Column: Terminal (3 cols) */}
        <div className="col-span-12 lg:col-span-3">
            <Terminal logs={logs} />
        </div>

      </div>
    </div>
  );
};

export default App;