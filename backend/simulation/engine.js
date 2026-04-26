const PrioritySemaphore = require('./semaphore');

const TIMING = {
    LANDING: 2000,
    TAKEOFF: 2000,
    REFUELING: 5000,
};

class SimulationEngine {
    constructor(io) {
        this.io = io;
        // Binary Semaphore for Runway (1 capacity)
        this.runwaySemaphore = new PrioritySemaphore('Runway', 1);
        // Counting Semaphore for Gates (3 capacity)
        this.gateSemaphore = new PrioritySemaphore('Gate', 3);
        
        this.planes = new Map();
        this.runwayOccupant = null;
        this.gates = [null, null, null];
        
        this.logCount = 0;
    }

    log(message) {
        this.logCount++;
        const logMsg = { id: this.logCount, time: new Date().toISOString(), message };
        console.log(`[LOG] ${message}`);
        this.io.emit('log', logMsg);
    }

    broadcastState() {
        this.io.emit('state', {
            runway: this.runwayOccupant,
            gates: this.gates,
            runwayQueue: this.runwaySemaphore.getQueueSnapshot(),
            gateQueue: this.gateSemaphore.getQueueSnapshot(),
            planes: Array.from(this.planes.values())
        });
    }

    updatePlaneState(planeId, status) {
        if (this.planes.has(planeId)) {
            this.planes.get(planeId).status = status;
        }
        this.broadcastState();
    }

    assignGate(planeId) {
        for (let i = 0; i < this.gates.length; i++) {
            if (this.gates[i] === null) {
                this.gates[i] = planeId;
                return i;
            }
        }
        return -1;
    }

    freeGate(gateIndex) {
        this.gates[gateIndex] = null;
    }

    async sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async spawnPlane(planeId, priority, priorityName) {
        this.planes.set(planeId, { id: planeId, priority, priorityName, status: 'Waiting' });
        this.log(`Plane ${planeId} (${priorityName}) approaching.`);
        this.broadcastState();
        
        this.planeLifecycle(planeId, priority, priorityName);
    }

    async planeLifecycle(planeId, priority, priorityName) {
        try {
            // PHASE 1: Deadlock Avoidance - Acquire Gate First
            this.log(`Plane ${planeId} requesting Gate.`);
            this.updatePlaneState(planeId, 'Waiting for Gate');
            await this.gateSemaphore.acquire(priority, planeId);
            this.log(`Plane ${planeId} allocated a slot at a Gate.`);
            
            // PHASE 2: Acquire Runway for Landing
            this.updatePlaneState(planeId, 'Waiting for Runway (Landing)');
            this.log(`Plane ${planeId} requesting Runway for Landing.`);
            await this.runwaySemaphore.acquire(priority, planeId);
            this.runwayOccupant = planeId;
            
            // Landing Critical Section
            this.updatePlaneState(planeId, 'Landing');
            this.log(`Plane ${planeId} is Landing (Critical Section)...`);
            await this.sleep(TIMING.LANDING);
            
            // Release Runway and officially dock at Gate
            this.runwayOccupant = null;
            this.runwaySemaphore.release();
            this.log(`Plane ${planeId} released Runway.`);
            
            // Docking
            const gateIndex = this.assignGate(planeId);
            this.updatePlaneState(planeId, `Docked at Gate ${gateIndex + 1}`);
            this.log(`Plane ${planeId} docked at Gate ${gateIndex + 1}. Refueling...`);
            
            // Refueling
            await this.sleep(TIMING.REFUELING);
            this.log(`Plane ${planeId} finished Refueling.`);
            
            // PHASE 3: Acquire Runway for Takeoff
            this.updatePlaneState(planeId, 'Waiting for Runway (Takeoff)');
            this.log(`Plane ${planeId} requesting Runway for Takeoff.`);
            await this.runwaySemaphore.acquire(priority, planeId);
            this.runwayOccupant = planeId;
            
            // Leave Gate
            this.freeGate(gateIndex);
            this.gateSemaphore.release();
            this.log(`Plane ${planeId} left Gate ${gateIndex + 1} and released it.`);
            
            // Takeoff Critical Section
            this.updatePlaneState(planeId, 'Taking Off');
            this.log(`Plane ${planeId} is Taking Off (Critical Section)...`);
            await this.sleep(TIMING.TAKEOFF);
            
            // Complete
            this.runwayOccupant = null;
            this.runwaySemaphore.release();
            this.log(`Plane ${planeId} released Runway. Departed successfully.`);
            
            this.updatePlaneState(planeId, 'Departed');
            setTimeout(() => {
                this.planes.delete(planeId);
                this.broadcastState();
            }, 5000);
            
        } catch (error) {
            console.error(`Error in plane ${planeId} lifecycle:`, error);
        }
    }
}

module.exports = SimulationEngine;
