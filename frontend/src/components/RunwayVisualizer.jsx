import { Lock, Unlock } from 'lucide-react';

export default function RunwayVisualizer({ occupant, queue, planes }) {
  
  const getPlaneDetails = (id) => planes.find(p => p.id === id);

  return (
    <div className="glass-panel p-6 flex flex-col min-h-[300px]">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          Runway Semaphore (Binary)
        </h2>
        <div className="flex items-center gap-2">
          {occupant ? (
            <span className="flex items-center gap-1 text-danger bg-danger/10 px-3 py-1 rounded-full text-sm font-medium border border-danger/20">
              <Lock size={14} /> Locked (Capacity: 0/1)
            </span>
          ) : (
            <span className="flex items-center gap-1 text-success bg-success/10 px-3 py-1 rounded-full text-sm font-medium border border-success/20">
              <Unlock size={14} /> Free (Capacity: 1/1)
            </span>
          )}
        </div>
      </div>

      <div className="relative flex-1 bg-gray-900 rounded-xl border border-white/5 overflow-hidden">
        {/* Runway Line */}
        <div className="absolute top-1/2 left-0 right-0 h-2 bg-white/10 -translate-y-1/2 border-y border-white/5 border-dashed"></div>
        
        {/* Occupant */}
        <div className="absolute inset-0 flex items-center justify-center">
          {occupant ? (
            <div className="bg-surface border-2 border-danger shadow-[0_0_15px_rgba(239,68,68,0.3)] px-6 py-3 rounded-lg flex items-center gap-3 transform scale-110 transition-transform">
              <span className="text-2xl">✈️</span>
              <div>
                <div className="font-bold text-lg">{occupant}</div>
                <div className="text-xs text-danger uppercase tracking-wider font-semibold">
                  Critical Section Active
                </div>
              </div>
            </div>
          ) : (
            <div className="text-gray-600 font-medium tracking-widest">RUNWAY CLEAR</div>
          )}
        </div>
      </div>

      {/* Wait Queue */}
      <div className="mt-4">
        <h3 className="text-sm text-gray-400 mb-2">Runway Queue (Priority Ordered):</h3>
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
