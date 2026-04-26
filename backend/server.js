const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const SimulationEngine = require('./simulation/engine');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const engine = new SimulationEngine(io);

let planeCounter = 0;

io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    
    // Send initial state
    engine.broadcastState();

    socket.on('spawn_plane', (data) => {
        planeCounter++;
        const planeId = `FL-${planeCounter.toString().padStart(3, '0')}`;
        let priority = 3;
        let priorityName = 'Regular';
        
        if (data.type === 'Emergency') {
            priority = 1;
            priorityName = 'Emergency';
        } else if (data.type === 'VIP') {
            priority = 2;
            priorityName = 'VIP';
        }
        
        engine.spawnPlane(planeId, priority, priorityName);
    });

    socket.on('stress_test', (data) => {
        const count = data.count || 20;
        engine.log(`Starting stress test with ${count} planes...`);
        for(let i=0; i<count; i++) {
            const rand = Math.random();
            let type = 'Regular';
            if (rand < 0.1) type = 'Emergency';
            else if (rand < 0.3) type = 'VIP';
            
            setTimeout(() => {
                planeCounter++;
                const planeId = `FL-${planeCounter.toString().padStart(3, '0')}`;
                let priority = 3;
                let priorityName = 'Regular';
                if (type === 'Emergency') { priority = 1; priorityName = 'Emergency'; }
                else if (type === 'VIP') { priority = 2; priorityName = 'VIP'; }
                
                engine.spawnPlane(planeId, priority, priorityName);
            }, i * 500);
        }
    });

    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
    });
});

const PORT = 3001;
server.listen(PORT, () => {
    console.log(`AeroSync OS Backend running on http://localhost:${PORT}`);
});
