class AtomicSync {
    constructor(config = {}) {
        this.dbName = config.dbName || 'AtomicSyncDB';
        this.dbVersion = 1;
        this.storeName = 'action_queue';
        this.apiUrl = config.apiUrl;
        this.db = null;
        this.isOnline = navigator.onLine;
        this._initNetworkListeners();
    }

    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);

            request.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains(this.storeName)) {
                    const store = db.createObjectStore(this.storeName, { keyPath: 'id', autoIncrement: true });
                    store.createIndex('timestamp', 'timestamp', { unique: false });
                }
            };

            request.onsuccess = (e) => {
                this.db = e.target.result;
                resolve(true);
            };

            request.onerror = (e) => reject(e.target.error);
        });
    }

    async pushAction(actionName, payload) {
        const actionData = {
            action: actionName,
            payload: payload,
            timestamp: Date.now(),
            status: 'pending'
        };

        return new Promise((resolve, reject) => {
            const tx = this.db.transaction([this.storeName], 'readwrite');
            const store = tx.objectStore(this.storeName);
            const req = store.add(actionData);

            req.onsuccess = () => {
                actionData.id = req.result;
                window.dispatchEvent(new CustomEvent('atomic:queued', { detail: actionData }));
                
                if (this.isOnline) this.processQueue();
                resolve(req.result);
            };

            req.onerror = (e) => reject(e.target.error);
        });
    }

    _initNetworkListeners() {
        window.addEventListener('online', () => {
            this.isOnline = true;
            window.dispatchEvent(new CustomEvent('atomic:network', { detail: { status: 'online' } }));
            this.processQueue();
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
            window.dispatchEvent(new CustomEvent('atomic:network', { detail: { status: 'offline' } }));
        });
    }

    async processQueue() {
        if (!this.isOnline || !this.db) return;

        const tx = this.db.transaction([this.storeName], 'readonly');
        const store = tx.objectStore(this.storeName);
        const req = store.getAll();

        req.onsuccess = async () => {
            const items = req.result.filter(item => item.status === 'pending');
            if (items.length === 0) return;

            try {
                const response = await fetch(this.apiUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ sync_batch: items })
                });

                if (response.ok) {
                    const data = await response.json();
                    if (data.status === 'success') {
                        items.forEach(item => {
                            window.dispatchEvent(new CustomEvent('atomic:synced', { detail: item }));
                        });
                        this._clearSyncedItems(items.map(i => i.id));
                    }
                }
            } catch (error) {
                console.error(error);
            }
        };
    }

    async _clearSyncedItems(ids) {
        const tx = this.db.transaction([this.storeName], 'readwrite');
        const store = tx.objectStore(this.storeName);
        ids.forEach(id => store.delete(id));
    }
}