import React, { useState, useEffect } from 'react';
import { Target, Plus, TrendingDown, TrendingUp, Activity } from 'lucide-react';

interface ProgressEntry {
  date: string;
  weight: number;
}

interface Props {
  currentWeight: number;
  targetWeight: number;
}

export default function ProgressTracker({ currentWeight, targetWeight }: Props) {
  const [logs, setLogs] = useState<ProgressEntry[]>([]);
  const [newWeight, setNewWeight] = useState<string>('');

  useEffect(() => {
    const saved = localStorage.getItem('bharatfit_progress');
    if (saved) {
      try {
        setLogs(JSON.parse(saved));
      } catch (e) {}
    } else {
      // Initialize with the starting weight from the profile
      const initial = [{ date: new Date().toISOString(), weight: currentWeight }];
      setLogs(initial);
      localStorage.setItem('bharatfit_progress', JSON.stringify(initial));
    }
  }, [currentWeight]);

  const handleAddLog = () => {
    const w = parseFloat(newWeight);
    if (isNaN(w) || w <= 0) return;
    
    const newLogs = [...logs, { date: new Date().toISOString(), weight: w }];
    setLogs(newLogs);
    localStorage.setItem('bharatfit_progress', JSON.stringify(newLogs));
    setNewWeight('');
  };

  const latestWeight = logs.length > 0 ? logs[logs.length - 1].weight : currentWeight;
  const diff = latestWeight - targetWeight;
  const isGoalReached = (currentWeight > targetWeight && diff <= 0) || (currentWeight < targetWeight && diff >= 0);
  const progressText = diff > 0 ? `\${diff.toFixed(1)} kg to lose` : `\${Math.abs(diff).toFixed(1)} kg to gain`;

  return (
    <div className="bg-white rounded-3xl border border-black/5 shadow-sm p-6 space-y-6">
      <div className="flex items-center gap-2 text-indigo-600 font-bold">
        <Target size={18} />
        <h4>Interactive Progress Tracker</h4>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-indigo-50 rounded-2xl p-4 border border-indigo-100/50">
          <p className="text-[10px] uppercase text-indigo-900/40 font-bold mb-1">Latest Weight</p>
          <p className="text-2xl font-bold text-indigo-900">{latestWeight} <span className="text-sm font-medium text-indigo-900/60">kg</span></p>
        </div>
        <div className="bg-indigo-50 rounded-2xl p-4 border border-indigo-100/50">
          <p className="text-[10px] uppercase text-indigo-900/40 font-bold mb-1">Target Weight</p>
          <p className="text-2xl font-bold text-indigo-900">{targetWeight} <span className="text-sm font-medium text-indigo-900/60">kg</span></p>
        </div>
      </div>

      <div className="flex items-center gap-2 text-sm font-medium text-indigo-700 bg-indigo-50/50 p-3 rounded-xl">
        {isGoalReached ? (
          <>
            <Activity size={16} className="text-emerald-500" />
            <span className="text-emerald-700">Target Reached! Amazing job!</span>
          </>
        ) : (
          <>
            {diff > 0 ? <TrendingDown size={16} /> : <TrendingUp size={16} />}
            {diff === 0 ? "You are exactly at your target weight!" : progressText}
          </>
        )}
      </div>

      <div className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-widest text-black/40">Log Today's Weight</p>
        <div className="flex gap-2">
          <input 
            type="number" 
            value={newWeight}
            onChange={e => setNewWeight(e.target.value)}
            placeholder="e.g. 64.5"
            className="flex-1 px-4 py-3 rounded-xl border border-black/10 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
            onKeyDown={(e) => e.key === 'Enter' && handleAddLog()}
          />
          <button 
            onClick={handleAddLog} 
            disabled={!newWeight}
            className="bg-indigo-600 disabled:bg-indigo-300 text-white px-4 rounded-xl hover:bg-indigo-700 transition-colors flex items-center justify-center"
          >
            <Plus size={20} />
          </button>
        </div>
      </div>

      {logs.length > 0 && (
        <div className="space-y-3 pt-4 border-t border-black/5">
          <p className="text-xs font-bold uppercase tracking-widest text-black/40">History</p>
          <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar pr-2">
            {logs.slice().reverse().map((log, i) => (
              <div key={i} className="flex justify-between items-center text-sm py-2 border-b border-black/5 last:border-0">
                <span className="text-black/50 font-medium">
                  {new Date(log.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
                <span className="font-bold text-black/80">{log.weight} kg</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
