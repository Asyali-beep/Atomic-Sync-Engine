# ⚛️ Atomic-Sync: Enterprise-Grade Offline-First Engine

![Vanilla JS](https://img.shields.io/badge/Vanilla_JS-ES6-F7DF1E.svg?logo=javascript)
![IndexedDB](https://img.shields.io/badge/Storage-IndexedDB-005571.svg?logo=sqlite)
![Zero Setup](https://img.shields.io/badge/Setup-Zero_Dependencies-brightgreen.svg)
![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)

A resilient, local-first synchronization engine and edge-computing dashboard designed to guarantee 100% data integrity for web applications running in unstable network environments (e.g., POS systems, WMS, field operations).

## 🧠 The Problem & The Solution

In mission-critical applications like Point of Sale (POS) or Warehouse Management, network drops result in blocked UI threads, lost data, or partial database commits. 

**Atomic-Sync** solves this by shifting the architecture to a "Local-First" paradigm:

**Local Queuing:** All transactions are instantly saved to the browser's native `IndexedDB`.

**Adaptive Network Monitoring:** The engine listens to active network states. If offline, the UI remains fully functional while actions are queued.

**Atomic Execution:** Upon network recovery, queued actions are batched and dispatched to the server. The engine strictly follows an "ACK/NACK" loop to ensure partial payloads are never lost.

## 📐 System Architecture

```mermaid
sequenceDiagram
    participant Client (UI)
    participant Atomic Engine (IndexedDB)
    participant Server API
    
    Note over Client,Atomic Engine: Offline State
    Client->>Atomic Engine: pushAction('NEW_ORDER', payload)
    Atomic Engine-->>Client: Emits 'atomic:queued' Event (UI Updates instantly)
    
    Note over Client,Server API: Network Restored (Online State)
    Atomic Engine->>Server API: POST /sync (Batch Payload)
    Server API-->>Atomic Engine: 200 OK (Processed IDs)
    Atomic Engine->>Atomic Engine: Deletes synced IDs from IndexedDB
    Atomic Engine-->>Client: Emits 'atomic:synced' Event (UI Updates to Synced)
```

## 📂 Repository Structure & Zero-Setup Backends

To demonstrate the engine's language-agnostic capability, this repository includes a custom Vanilla JS frontend dashboard and three different backend implementations. The backends use a zero-setup, file-based JSON database so you can test the sync logic instantly.

```text
📦 atomic-sync-engine
 ┣ 📂 frontend-js          # Core Engine + Real-time Dashboard UI
 ┣ 📂 backend-nodejs       # Express.js Sync Endpoint
 ┣ 📂 backend-python       # FastAPI Sync Endpoint
 ┗ 📂 backend-php          # Native PHP Sync Endpoint
```

## 🚀 Quick Start (Local Proof of Concept)

### Step 1: Start a Backend Server (Choose One)

#### Option A: Node.js

```bash
cd backend-nodejs
npm install express cors
node server.js
```

#### Option B: Python (FastAPI)

```bash
cd backend-python
pip install fastapi uvicorn
uvicorn main:app --port 3000
```

#### Option C: PHP

```bash
cd backend-php
php -S localhost:3000
```

### Step 2: Test the Edge Dashboard

**Step 2.1:** Open `frontend-js/index.html` in your browser.

**Step 2.2:** Open your browser's DevTools (F12) -> **Network** tab -> Select **Offline**.

**Step 2.3:** Click **"+ Create Dummy Transaction"**. Watch the local queue fill up via IndexedDB.

**Step 2.4:** Switch back to **Online**. The engine will automatically detect the connection, post the batch to the server, and move items to the Synchronization Log.

---

## 📄 License
This project is licensed under the MIT License.