import { useEffect, useRef } from 'react';
import { Terminal } from 'lucide-react';

export default function LogPanel({ logs }) {
  const endOfLogsRef = useRef(null);

  useEffect(() => {
    endOfLogsRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // Colorize certain keywords
  const formatLogMsg = (msg) => {
    if (msg.includes('Emergency')) return <span className="text-danger font-bold">{msg}</span>;
    if (msg.includes('VIP')) return <span className="text-warning font-bold">{msg}</span>;
    if (msg.includes('Landing')) return <span className="text-primary font-semibold">{msg}</span>;
    if (msg.includes('Taking Off')) return <span className="text-primary font-semibold">{msg}</span>;
    if (msg.includes('released')) return <span className="text-success">{msg}</span>;
    if (msg.includes('docked')) return <span className="text-blue-300">{msg}</span>;
    if (msg.includes('waiting') || msg.includes('requesting')) return <span className="text-gray-400">{msg}</span>;
    return msg;
  };

  return (
    <div className="glass-panel p-6 flex-1 flex flex-col min-h-[300px] max-h-[500px]">
      <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
        <Terminal size={20} />
        System Logs
      </h2>
      
      <div className="flex-1 overflow-y-auto bg-[#05080f] rounded-lg border border-white/5 p-4 font-mono text-sm space-y-2">
        {logs.length === 0 ? (
          <div className="text-gray-600 italic">Waiting for simulation events...</div>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="border-b border-white/5 pb-2">
              <span className="text-gray-500 text-xs mr-2">
                [{new Date(log.time).toLocaleTimeString()}]
              </span>
              <span>{formatLogMsg(log.message)}</span>
            </div>
          ))
        )}
        <div ref={endOfLogsRef} />
      </div>
    </div>
  );
}
