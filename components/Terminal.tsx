import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';
import { Terminal as TerminalIcon } from 'lucide-react';

interface TerminalProps {
  logs: LogEntry[];
}

const Terminal: React.FC<TerminalProps> = ({ logs }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="flex flex-col h-full bg-zinc-950 border border-zinc-800 rounded-lg overflow-hidden font-mono text-sm shadow-xl">
      <div className="bg-zinc-900 px-4 py-2 border-b border-zinc-800 flex items-center gap-2">
        <TerminalIcon size={14} className="text-zinc-400" />
        <span className="text-zinc-400 font-semibold text-xs uppercase tracking-wider">執行日誌</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-1 terminal-scroll">
        {logs.length === 0 && (
            <div className="text-zinc-600 italic">系統已初始化。等待市場數據...</div>
        )}
        {logs.map((log) => (
          <div key={log.id} className="flex gap-3">
            <span className="text-zinc-600 shrink-0">[{log.timestamp}]</span>
            <span className={`
              ${log.type === 'INFO' ? 'text-blue-400' : ''}
              ${log.type === 'SUCCESS' ? 'text-emerald-400 font-bold' : ''}
              ${log.type === 'WARNING' ? 'text-amber-400' : ''}
              ${log.type === 'ERROR' ? 'text-red-500' : ''}
            `}>
              {log.type === 'SUCCESS' ? '>>> ' : ''}{log.message}
            </span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};

export default Terminal;