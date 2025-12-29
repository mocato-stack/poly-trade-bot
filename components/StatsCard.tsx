import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string;
  subValue?: string;
  icon: LucideIcon;
  colorClass?: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, subValue, icon: Icon, colorClass = "text-zinc-400" }) => {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-zinc-500">{title}</p>
        <h3 className="text-2xl font-bold text-zinc-100 mt-1">{value}</h3>
        {subValue && <p className={`text-xs mt-1 ${colorClass}`}>{subValue}</p>}
      </div>
      <div className={`p-2 bg-zinc-800 rounded-md ${colorClass}`}>
        <Icon size={20} />
      </div>
    </div>
  );
};

export default StatsCard;
