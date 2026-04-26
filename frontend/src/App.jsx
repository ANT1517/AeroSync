import { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import ControlPanel from './components/ControlPanel';
import RunwayVisualizer from './components/RunwayVisualizer';
import GateVisualizer from './components/GateVisualizer';
import LogPanel from './components/LogPanel';

const SOCKET_SERVER_URL = "http://localhost:3001";

function App() {
  const [socket, setSocket] = useState(null);
  const [state, setState] = useState({
    runway: null,
    gates: [null, null, null],
    runwayQueue: [],
    gateQueue: [],
    planes: []
  });
  const [logs, setLogs] = useState([]);
  
  const endOfLogsRef = useRef(null);

  useEffect(() => {
    const newSocket = io(SOCKET_SERVER_URL);
    setSocket(newSocket);

    newSocket.on('state', (newState) => {
      setState(newState);
    });

    newSocket.on('log', (logMsg) => {
      setLogs((prev) => [...prev, logMsg]);
      // Auto-scroll logic happens in LogPanel
    });

    return () => newSocket.close();
  }, []);

  const spawnPlane = (type) => {
    if (socket) {
      socket.emit('spawn_plane', { type });
    }
  };

  const stressTest = () => {
    if (socket) {
      socket.emit('stress_test', { count: 10 });
    }
  };

  return (
    <div className="min-h-screen p-6 flex flex-col gap-6 max-w-7xl mx-auto">
      <header className="flex justify-between items-center glass-panel p-6">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-blue-400 bg-clip-text text-transparent">
            AeroSync OS
          </h1>
          <p className="text-gray-400 mt-1">Multithreaded Terminal Management System</p>
        </div>
        <ControlPanel onSpawn={spawnPlane} onStressTest={stressTest} />
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <RunwayVisualizer 
            occupant={state.runway} 
            queue={state.runwayQueue} 
            planes={state.planes} 
          />
          <GateVisualizer 
            gates={state.gates} 
            queue={state.gateQueue} 
            planes={state.planes} 
          />
        </div>
        
        <div className="flex flex-col gap-6 h-full">
          <div className="glass-panel p-6 flex-1 flex flex-col min-h-[400px]">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-success"></span>
              Live Plane Status
            </h2>
            <div className="flex-1 overflow-y-auto pr-2 space-y-3">
              {state.planes.length === 0 ? (
                <p className="text-gray-500 text-center mt-10">No active planes</p>
              ) : (
                state.planes.map(p => (
                  <div key={p.id} className="bg-white/5 border border-white/10 rounded p-3 flex justify-between items-center">
                    <div>
                      <span className={`font-mono font-bold text-sm px-2 py-0.5 rounded mr-2 ${
                        p.priority === 1 ? 'bg-danger/20 text-danger' :
                        p.priority === 2 ? 'bg-warning/20 text-warning' :
                        'bg-primary/20 text-primary'
                      }`}>
                        {p.priorityName}
                      </span>
                      <span className="font-semibold">{p.id}</span>
                    </div>
                    <span className="text-sm text-gray-300">{p.status}</span>
                  </div>
                ))
              )}
            </div>
          </div>
          
          <LogPanel logs={logs} />
        </div>
      </div>
    </div>
  )
}

export default App
