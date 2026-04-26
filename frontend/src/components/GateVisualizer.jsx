import { Layers } from 'lucide-react';

export default function GateVisualizer({ gates, queue, planes }) {
  const availableCount = gates.filter(g => g === null).length;

  return (
    <div className="glass-panel p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          Gate Semaphore (Counting)
        </h2>
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-sm font-medium border ${
            availableCount === 0 
              ? 'text-danger bg-danger/10 border-danger/20' 
              : 'text-success bg-success/10 border-success/20'
          }`}>
            <Layers size={14} className="inline mr-1" />
            Capacity: {availableCount}/3
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {gates.map((occupant, idx) => (
          <div key={idx} className={`relative p-4 rounded-xl border flex flex-col items-center justify-center min-h-[120px] transition-all ${
            occupant 
              ? 'bg-surface border-primary/50 shadow-[0_0_15px_rgba(59,130,246,0.15)]' 
              : 'bg-white/5 border-white/10 border-dashed'
          }`}>
            <div className="absolute top-2 left-3 text-xs text-gray-500 font-bold">GATE {idx + 1}</div>
            
            {occupant ? (
              <div className="text-center mt-2">
                <span className="text-3xl block mb-2">🛬</span>
                <span className="font-bold text-primary">{occupant}</span>
              </div>
            ) : (
              <span className="text-gray-600 font-medium tracking-widest text-sm">EMPTY</span>
            )}
          </div>
        ))}
      </div>

      {/* Wait Queue */}
      <div className="mt-4">
        <h3 className="text-sm text-gray-400 mb-2">Gate Queue (Priority Ordered):</h3>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {queue && queue.length > 0 ? (
            queue.map((q, i) => (
              <div key={i} className={`flex-shrink-0 px-3 py-1 rounded text-sm border ${
                q.priority === 1 ? 'border-danger/50 text-danger bg-danger/10' :
                q.priority === 2 ? 'border-warning/50 text-warning bg-warning/10' :
                'border-primary/50 text-primary bg-primary/10'
              }`}>
                {q.planeId}
              </div>
            ))
          ) : (
            <span className="text-sm text-gray-600">Queue is empty</span>
          )}
        </div>
      </div>
    </div>
  );
}
