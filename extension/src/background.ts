// Session State
let currentSession = {
    domain: '',
    startTime: 0,
    scrollCount: 0,
    activeUrl: ''
};

// Queue of visits to send to backend
const visitQueue: any[] = [];
const BACKEND_URL = 'http://localhost:3000/api/track';
const SYNC_INTERVAL = 10000; // 10 seconds for testing

// --- Helpers ---

const getDomain = (url: string) => {
    try {
        const u = new URL(url);
        return u.hostname;
    } catch (e) {
        return '';
    }
};

const endSession = () => {
    if (!currentSession.domain || !currentSession.startTime) return;

    const now = Date.now();
    const duration = (now - currentSession.startTime) / 1000; // seconds

    if (duration > 1) { // Ignore < 1s blips
        const visit = {
            domain: currentSession.domain,
            path: currentSession.activeUrl,
            timeSpent: Math.round(duration),
            scrollEvents: currentSession.scrollCount,
            timestamp: new Date().toISOString()
        };
        console.log("Ending session:", visit);
        visitQueue.push(visit); // Add directly to queue
    }

    // Reset
    currentSession = {
        domain: '',
        startTime: 0,
        scrollCount: 0,
        activeUrl: ''
    };
};

const startSession = (url: string) => {
    const domain = getDomain(url);
    if (!domain) return;

    currentSession = {
        domain,
        activeUrl: url,
        startTime: Date.now(),
        scrollCount: 0
    };
    console.log(`Started session: ${domain}`);
};

// --- Event Listeners ---

// 1. Tab Updated (URL changed)
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.active) {
        endSession();
        if (tab.url) startSession(tab.url);
    }
});

// 2. Tab Activated (Switched tabs)
chrome.tabs.onActivated.addListener(async (activeInfo) => {
    endSession();
    const tab = await chrome.tabs.get(activeInfo.tabId);
    if (tab.url) startSession(tab.url);
});

// 3. Window Focus Changed
chrome.windows.onFocusChanged.addListener(async (windowId) => {
    if (windowId === chrome.windows.WINDOW_ID_NONE) {
        // User left browser
        endSession();
    } else {
        // User came back
        endSession(); // Safety flush
        const [tab] = await chrome.tabs.query({ active: true, windowId });
        if (tab && tab.url) startSession(tab.url);
    }
});

// 4. Message from Content Script (Scrolls)
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'SCROLL_UPDATE') {
        currentSession.scrollCount += 100; // Since content script sends every 100
    }
});

// --- Data Sync ---

const syncData = async () => {
    // If current session is long, intermediate save?
    // For now, only flush queue
    if (visitQueue.length === 0) return;

    const visitsToSend = [...visitQueue];
    // Clear queue strictly before sending to avoid dupes on error? 
    // Or clear after success? Clear after slice for safety.
    visitQueue.length = 0;

    console.log(`Syncing ${visitsToSend.length} visits to backend...`);

    try {
        const res = await fetch(BACKEND_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ visits: visitsToSend })
        });
        if (!res.ok) {
            console.error('Failed to sync:', res.statusText);
            // Re-queue items if failed? Simplified: drop for now or store local.
            visitQueue.push(...visitsToSend);
        } else {
            console.log('Sync success!');
        }
    } catch (err) {
        console.error('Sync network error:', err);
        visitQueue.push(...visitsToSend);
    }
};

// Set up alarm using Chrome Alarms API
chrome.alarms.create("syncData", { periodInMinutes: 0.5 }); // Every 30 sec
chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === "syncData") {
        syncData();
    }
});

// Also sync on idle?
chrome.idle.onStateChanged.addListener((state) => {
    if (state !== 'active') {
        endSession();
        syncData();
    }
});

console.log("Dopamine Tracker (Background) Initialized");
