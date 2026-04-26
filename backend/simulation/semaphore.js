class PrioritySemaphore {
    constructor(name, capacity) {
        this.name = name;
        this.capacity = capacity;
        this.available = capacity;
        // Element: { priority, resolve, planeId, timestamp }
        this.queue = [];
    }

    async acquire(priority = 3, planeId = 'Unknown') {
        if (this.available > 0) {
            this.available--;
            return;
        }

        return new Promise(resolve => {
            this.queue.push({ priority, resolve, planeId, timestamp: Date.now() });
            // Sort: lower priority value = higher priority.
            // If same priority, earlier timestamp wins (FIFO).
            this.queue.sort((a, b) => {
                if (a.priority === b.priority) {
                    return a.timestamp - b.timestamp;
                }
                return a.priority - b.priority;
            });
        });
    }

    release() {
        if (this.queue.length > 0) {
            const next = this.queue.shift();
            next.resolve();
        } else {
            this.available++;
            if (this.available > this.capacity) {
                this.available = this.capacity;
            }
        }
    }
    
    getQueueSnapshot() {
        return this.queue.map(item => ({ planeId: item.planeId, priority: item.priority }));
    }
}

module.exports = PrioritySemaphore;
