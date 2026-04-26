import { PlaneTakeoff, Siren, Star, Activity } from 'lucide-react';

export default function ControlPanel({ onSpawn, onStressTest }) {
  return (
    <div className="flex gap-3">
      <button 
        onClick={() => onSpawn('Regular')}
        className="flex items-center gap-2 bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30 px-4 py-2 rounded-lg transition-colors"
      >
        <PlaneTakeoff size={18} />
        Add Regular
      </button>
      
      <button 
        onClick={() => onSpawn('VIP')}
        className="flex items-center gap-2 bg-warning/20 hover:bg-warning/30 text-warning border border-warning/30 px-4 py-2 rounded-lg transition-colors"
      >
        <Star size={18} />
        Add VIP
      </button>

      <button 
        onClick={() => onSpawn('Emergency')}
        className="flex items-center gap-2 bg-danger/20 hover:bg-danger/30 text-danger border border-danger/30 px-4 py-2 rounded-lg transition-colors"
      >
        <Siren size={18} />
        Emergency
      </button>

      <div className="w-px bg-white/10 mx-2"></div>

      <button 
        onClick={onStressTest}
        className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/20 px-4 py-2 rounded-lg transition-colors"
      >
        <Activity size={18} />
        Stress Test (10)
      </button>
    </div>
  );
}
