/**
 * Utility Helper Functions
 */

/**
 * Format large numbers with commas
 */
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * Debounce function calls
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Throttle function calls
 */
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

/**
 * Parse JSON safely
 */
function safeJSONParse(json, fallback = null) {
    try {
        return JSON.parse(json);
    } catch (e) {
        console.error('JSON parse error:', e);
        return fallback;
    }
}

/**
 * Local storage wrapper with expiry
 */
const StorageManager = {
    set: (key, value, expiryMs = null) => {
        const data = { value, timestamp: Date.now() };
        if (expiryMs) data.expiry = Date.now() + expiryMs;
        localStorage.setItem(key, JSON.stringify(data));
    },
    get: (key) => {
        const item = localStorage.getItem(key);
        if (!item) return null;
        const data = safeJSONParse(item);
        if (data.expiry && Date.now() > data.expiry) {
            localStorage.removeItem(key);
            return null;
        }
        return data.value;
    },
    remove: (key) => localStorage.removeItem(key),
    clear: () => localStorage.clear()
};

/**
 * Rate limiter for API calls
 */
class RateLimiter {
    constructor(maxCalls, windowMs) {
        this.maxCalls = maxCalls;
        this.windowMs = windowMs;
        this.calls = [];
    }
    
    async acquire() {
        const now = Date.now();
        this.calls = this.calls.filter(time => now - time < this.windowMs);
        
        if (this.calls.length >= this.maxCalls) {
            const oldestCall = this.calls[0];
            const waitTime = this.windowMs - (now - oldestCall);
            await new Promise(resolve => setTimeout(resolve, waitTime));
            return this.acquire();
        }
        
        this.calls.push(now);
    }
}
