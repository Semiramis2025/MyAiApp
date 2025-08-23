
# 📱 Progressive Web App Implementation

HydroTracker's PWA implementation transforms a React web app into a native-like mobile experience optimized for outdoor adventurers.

## 🚀 PWA Core Features

### Installation & App Identity
- **Native Installation**: One-tap install on iOS and Android
- **App Shortcuts**: Quick water logging from home screen
- **Branded Experience**: Custom icons, splash screens, and themes
- **Offline-First**: Full functionality without internet

### Advanced PWA Capabilities
- **Push Notifications**: Smart hydration reminders
- **Background Sync**: Queues actions when offline
- **App Shell**: Instant loading architecture
- **Auto-Updates**: Seamless service worker updates

## 🔧 Service Worker Architecture

### File Structure
```
client/public/
├── sw.js              # Main service worker
├── manifest.json      # PWA manifest
└── icons/            # Complete icon set
    ├── icon-16x16.png
    ├── icon-192x192.png
    ├── icon-512x512.png
    └── ...
```

### Caching Strategies

#### 1. App Shell Caching (Cache First)
```javascript
// Cache app shell resources immediately
const STATIC_CACHE = 'hydrotracker-static-v1';
const STATIC_ASSETS = [
  '/',
  '/manifest.json',
  '/icons/icon-192x192.png',
  // Generated during build
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => cache.addAll(STATIC_ASSETS))
  );
});
```

#### 2. API Caching (Network First with Cache Fallback)
```javascript
const API_CACHE = 'hydrotracker-api-v1';

self.addEventListener('fetch', (event) => {
  if (event.request.url.includes('/api/')) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          // Cache successful responses
          if (response.status === 200) {
            const responseClone = response.clone();
            caches.open(API_CACHE).then(cache => {
              cache.put(event.request, responseClone);
            });
          }
          return response;
        })
        .catch(() => {
          // Fallback to cache when offline
          return caches.match(event.request)
            .then(response => response || new Response(
              JSON.stringify({ error: 'Offline', cached: true }),
              { 
                status: 503,
                headers: { 'Content-Type': 'application/json' }
              }
            ));
        })
    );
  }
});
```

### Background Sync Implementation

#### Queuing Offline Actions
```javascript
// Queue water intake when offline
self.addEventListener('sync', (event) => {
  if (event.tag === 'water-intake-sync') {
    event.waitUntil(syncWaterIntake());
  }
});

async function syncWaterIntake() {
  const db = await openIndexedDB();
  const queuedIntakes = await db.getAll('pending-intakes');
  
  for (const intake of queuedIntakes) {
    try {
      const response = await fetch('/api/water-intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(intake.data)
      });
      
      if (response.ok) {
        await db.delete('pending-intakes', intake.id);
        
        // Notify client of successful sync
        self.clients.matchAll().then(clients => {
          clients.forEach(client => {
            client.postMessage({
              type: 'SYNC_SUCCESS',
              data: intake.data
            });
          });
        });
      }
    } catch (error) {
      console.error('Sync failed for intake:', error);
    }
  }
}
```

### Push Notifications

#### Notification Display
```javascript
self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {};
  
  const options = {
    body: data.body || 'Time to hydrate! 💧',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-96x96.png',
    tag: 'hydration-reminder',
    requireInteraction: true,
    actions: [
      {
        action: 'log-250ml',
        title: 'Quick Log 250ml 💧',
        icon: '/icons/water-action.png'
      },
      {
        action: 'log-500ml', 
        title: 'Log 500ml 🥤',
        icon: '/icons/bottle-action.png'
      },
      {
        action: 'snooze',
        title: 'Remind Later ⏰'
      }
    ],
    data: {
      url: '/',
      timestamp: Date.now()
    }
  };
  
  event.waitUntil(
    self.registration.showNotification(
      data.title || 'HydroTracker Reminder',
      options
    )
  );
});
```

#### Notification Actions
```javascript
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  const action = event.action;
  const data = event.notification.data;
  
  if (action === 'log-250ml' || action === 'log-500ml') {
    const amount = action === 'log-250ml' ? 250 : 500;
    
    event.waitUntil(
      // Queue water intake (will sync when online)
      queueWaterIntake({
        amount,
        type: 'quick-log',
        timestamp: new Date().toISOString()
      }).then(() => {
        // Open app to show confirmation
        return clients.openWindow(data.url || '/');
      })
    );
  } else if (action === 'snooze') {
    // Schedule reminder for 30 minutes later
    scheduleNotification(30 * 60 * 1000);
  } else {
    // Default action - open app
    event.waitUntil(
      clients.openWindow(data.url || '/')
    );
  }
});
```

## 📋 Web App Manifest

### Complete Manifest Configuration
```json
{
  "name": "HydroTracker - Hydration Tracking for Adventurers",
  "short_name": "HydroTracker",
  "description": "Track your hydration with smart reminders, voice input, and offline support. Perfect for outdoor adventures.",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#3b82f6",
  "orientation": "portrait-primary",
  "scope": "/",
  "lang": "en",
  "categories": ["health", "fitness", "outdoor", "lifestyle"],
  "icons": [
    {
      "src": "/icons/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    }
  ],
  "shortcuts": [
    {
      "name": "Quick Log Water",
      "short_name": "Log Water",
      "description": "Quickly log 250ml of water",
      "url": "/?action=quick-log&amount=250",
      "icons": [
        {
          "src": "/icons/shortcut-water.png",
          "sizes": "96x96"
        }
      ]
    },
    {
      "name": "Voice Input", 
      "short_name": "Voice Log",
      "description": "Use voice to log water intake",
      "url": "/?action=voice-input",
      "icons": [
        {
          "src": "/icons/shortcut-voice.png",
          "sizes": "96x96"
        }
      ]
    },
    {
      "name": "Today's Progress",
      "short_name": "Progress",
      "description": "View today's hydration progress",
      "url": "/?view=progress",
      "icons": [
        {
          "src": "/icons/shortcut-progress.png",
          "sizes": "96x96"
        }
      ]
    }
  ]
}
```

## 🎯 PWA React Integration

### Installation Hook
```typescript
// client/src/hooks/use-pwa.tsx
interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export function usePWA() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    // Check if app is already installed
    const checkInstalled = () => {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
      const isAppleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent);
      const isAppleStandalone = (window.navigator as any).standalone === true;
      
      setIsInstalled(isStandalone || (isAppleMobile && isAppleStandalone));
    };

    checkInstalled();

    // Listen for installation events
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setIsInstallable(true);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setIsInstallable(false);
      setDeferredPrompt(null);
    };

    // Network status listeners
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const installApp = async () => {
    if (!deferredPrompt) return false;

    try {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      
      if (outcome === 'accepted') {
        setIsInstallable(false);
        setDeferredPrompt(null);
        return true;
      }
    } catch (error) {
      console.error('Installation failed:', error);
    }
    
    return false;
  };

  return {
    installApp,
    isInstallable,
    isInstalled,
    isOnline,
    canInstall: isInstallable && !isInstalled
  };
}
```

### Install Prompt Component
```typescript
// client/src/components/pwa-install-prompt.tsx
export default function PWAInstallPrompt() {
  const { installApp, canInstall } = usePWA();
  const [showPrompt, setShowPrompt] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    if (canInstall && !isDismissed) {
      // Show prompt after 30 seconds
      const timer = setTimeout(() => {
        setShowPrompt(true);
      }, 30000);

      return () => clearTimeout(timer);
    }
  }, [canInstall, isDismissed]);

  const handleInstall = async () => {
    const success = await installApp();
    if (success) {
      setShowPrompt(false);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    setIsDismissed(true);
    // Remember dismissal for 24 hours
    localStorage.setItem('pwa-install-dismissed', Date.now().toString());
  };

  if (!showPrompt || !canInstall) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 md:bottom-6 md:left-6 md:right-auto md:max-w-sm">
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 p-4">
        <div className="flex items-start space-x-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
            <Smartphone className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm">Install HydroTracker</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Get native app experience with offline access and notifications
            </p>
            <div className="flex space-x-2 mt-3">
              <Button 
                size="sm" 
                onClick={handleInstall}
                className="text-xs h-8"
              >
                Install
              </Button>
              <Button 
                size="sm" 
                variant="ghost" 
                onClick={handleDismiss}
                className="text-xs h-8"
              >
                Later
              </Button>
            </div>
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={handleDismiss}
            className="p-1 h-auto w-auto"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
```

### Offline Status Indicator
```typescript
// client/src/components/offline-indicator.tsx
export default function OfflineIndicator() {
  const { isOnline } = usePWA();
  const [showOfflineMessage, setShowOfflineMessage] = useState(false);

  useEffect(() => {
    if (!isOnline) {
      setShowOfflineMessage(true);
    } else {
      // Hide message when back online
      const timer = setTimeout(() => {
        setShowOfflineMessage(false);
      }, 3000);
      
      return () => clearTimeout(timer);
    }
  }, [isOnline]);

  if (!showOfflineMessage) return null;

  return (
    <div className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      !isOnline ? 'translate-y-0' : '-translate-y-full'
    }`}>
      <div className="bg-yellow-500 text-yellow-900 px-4 py-2 text-center text-sm font-medium">
        <div className="flex items-center justify-center space-x-2">
          <WifiOff className="w-4 h-4" />
          <span>
            {!isOnline 
              ? 'You\'re offline. Changes will sync when connected.'
              : 'Back online! Syncing your data...'
            }
          </span>
        </div>
      </div>
    </div>
  );
}
```

## 🔔 Push Notification Manager

### Notification Permission & Subscription
```typescript
// client/src/components/notification-manager.tsx
export default function NotificationManager() {
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isSubscribed, setIsSubscribed] = useState(false);

  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
      checkSubscription();
    }
  }, []);

  const checkSubscription = async () => {
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      try {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        setIsSubscribed(!!subscription);
      } catch (error) {
        console.error('Error checking subscription:', error);
      }
    }
  };

  const requestPermission = async () => {
    if (!('Notification' in window)) {
      alert('This browser does not support notifications');
      return;
    }

    const permission = await Notification.requestPermission();
    setPermission(permission);

    if (permission === 'granted') {
      await subscribeToNotifications();
    }
  };

  const subscribeToNotifications = async () => {
    try {
      const registration = await navigator.serviceWorker.ready;
      
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(process.env.VITE_VAPID_PUBLIC_KEY!)
      });

      // Send subscription to server
      await fetch('/api/notifications/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(subscription)
      });

      setIsSubscribed(true);
    } catch (error) {
      console.error('Failed to subscribe to notifications:', error);
    }
  };

  return (
    <div className="space-y-4">
      {permission === 'default' && (
        <Button onClick={requestPermission} className="w-full">
          <Bell className="w-4 h-4 mr-2" />
          Enable Hydration Reminders
        </Button>
      )}
      
      {permission === 'granted' && !isSubscribed && (
        <Button onClick={subscribeToNotifications} className="w-full">
          <Bell className="w-4 h-4 mr-2" />
          Subscribe to Reminders
        </Button>
      )}
      
      {permission === 'granted' && isSubscribed && (
        <div className="flex items-center space-x-2 text-green-600">
          <BellRing className="w-4 h-4" />
          <span className="text-sm">Notifications enabled</span>
        </div>
      )}
    </div>
  );
}
```

## 📱 Mobile-Specific Features

### App Shortcuts Handler
```typescript
// Handle PWA shortcuts in main app
useEffect(() => {
  const urlParams = new URLSearchParams(window.location.search);
  const action = urlParams.get('action');
  const amount = urlParams.get('amount');

  if (action === 'quick-log' && amount) {
    // Auto-log water from shortcut
    addWater(parseInt(amount), 'shortcut');
    
    // Show confirmation
    toast({
      title: "Water Logged! 💧",
      description: `Added ${amount}ml from app shortcut`,
    });
    
    // Clean URL
    window.history.replaceState({}, '', '/');
  } else if (action === 'voice-input') {
    // Activate voice input
    startVoiceInput();
    window.history.replaceState({}, '', '/');
  }
}, []);
```

### iOS Safari Specific Handling
```typescript
// Handle iOS Safari installation
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
const isInStandaloneMode = ('standalone' in window.navigator) && (window.navigator as any).standalone;

if (isIOS && !isInStandaloneMode) {
  // Show iOS installation instructions
  return (
    <div className="fixed bottom-4 left-4 right-4 bg-blue-500 text-white p-4 rounded-lg">
      <p className="text-sm">
        Install HydroTracker: Tap <Share className="inline w-4 h-4" /> then "Add to Home Screen"
      </p>
    </div>
  );
}
```

This PWA implementation provides a native app experience while maintaining web accessibility and cross-platform compatibility.
# 📱 Progressive Web App (PWA) Implementation

Comprehensive guide to HydroTracker's PWA features including offline functionality, push notifications, and native app-like experience.

## 🎯 PWA Architecture Overview

HydroTracker implements a **complete PWA stack** designed for outdoor adventurers who need reliable hydration tracking regardless of network connectivity.

```
┌─────────────────────────────────────────┐
│              PWA STACK                  │
│                                         │
│  ┌─────────────┐ ┌─────────────────────┐│
│  │   Web App   │ │    Service Worker   ││
│  │  Manifest   │ │   Background Sync   ││
│  │             │ │   Push Notifications││
│  └─────────────┘ └─────────────────────┘│
│                                         │
│  ┌─────────────┐ ┌─────────────────────┐│
│  │ IndexedDB   │ │   Cache Strategy    ││
│  │ Offline     │ │   Network First     ││
│  │ Storage     │ │   Cache First       ││
│  └─────────────┘ └─────────────────────┘│
└─────────────────────────────────────────┘
```

## 📋 Web App Manifest

### Complete Manifest Configuration
```json
// client/public/manifest.json
{
  "name": "HydroTracker - Hydration Tracking PWA",
  "short_name": "HydroTracker",
  "description": "Track your hydration with smart reminders and offline support for outdoor adventurers",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0f172a",
  "theme_color": "#3b82f6",
  "orientation": "portrait",
  "scope": "/",
  "lang": "en",
  "dir": "ltr",
  
  "icons": [
    {
      "src": "/icons/icon-16x16.png",
      "sizes": "16x16",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-32x32.png",
      "sizes": "32x32",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "maskable"
    },
    {
      "src": "/icons/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any"
    }
  ],
  
  "shortcuts": [
    {
      "name": "Quick Log 250ml",
      "short_name": "Log Water",
      "description": "Quickly log 250ml of water",
      "url": "/?action=quick-log&amount=250",
      "icons": [
        {
          "src": "/icons/icon-96x96.png",
          "sizes": "96x96"
        }
      ]
    },
    {
      "name": "View Progress",
      "short_name": "Progress",
      "description": "Check today's hydration progress",
      "url": "/stats",
      "icons": [
        {
          "src": "/icons/icon-96x96.png",
          "sizes": "96x96"
        }
      ]
    }
  ],
  
  "categories": ["health", "fitness", "lifestyle", "productivity"],
  "screenshots": [
    {
      "src": "/screenshots/home-mobile.png",
      "sizes": "640x1136",
      "type": "image/png",
      "form_factor": "narrow"
    },
    {
      "src": "/screenshots/home-desktop.png",
      "sizes": "1280x720",
      "type": "image/png",
      "form_factor": "wide"
    }
  ]
}
```

**Key Features:**
- **Standalone Display**: Removes browser UI for native app feel
- **App Shortcuts**: Quick actions from home screen icon
- **Multiple Icon Sizes**: Optimized for all devices and contexts
- **Screenshots**: App store-like preview images

## 🔧 Service Worker Implementation

### Service Worker Registration
```typescript
// client/src/main.tsx
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      console.log('[PWA] Service Worker registered successfully:', registration.scope);
      
      // Listen for updates
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // New version available
              showUpdateNotification();
            }
          });
        }
      });
    } catch (error) {
      console.error('[PWA] Service Worker registration failed:', error);
    }
  });
}
```

### Core Service Worker Logic
```javascript
// client/public/sw.js
const CACHE_NAME = 'hydrotracker-v1.0.0';
const STATIC_CACHE = 'hydrotracker-static-v1';
const DYNAMIC_CACHE = 'hydrotracker-dynamic-v1';

const STATIC_FILES = [
  '/',
  '/index.html',
  '/static/css/main.css',
  '/static/js/main.js',
  '/manifest.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png'
];

// Install event - cache static files
self.addEventListener('install', (event) => {
  console.log('[SW] Installing service worker...');
  
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => {
        console.log('[SW] Caching static files');
        return cache.addAll(STATIC_FILES);
      })
      .then(() => {
        console.log('[SW] Skip waiting...');
        return self.skipWaiting();
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating service worker...');
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
              console.log('[SW] Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('[SW] Claiming clients...');
        return self.clients.claim();
      })
  );
});

// Fetch event - implement caching strategies
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests and chrome-extension requests
  if (request.method !== 'GET' || url.protocol === 'chrome-extension:') {
    return;
  }

  // API requests - Network First strategy
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(handleApiRequest(request));
    return;
  }

  // Static files - Cache First strategy
  event.respondWith(handleStaticRequest(request));
});

// Network First strategy for API requests
async function handleApiRequest(request) {
  try {
    // Try network first
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      // Cache successful responses for offline fallback
      const cache = await caches.open(DYNAMIC_CACHE);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.log('[SW] Network failed for API request, trying cache...');
    
    // Fallback to cache
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // If no cache, return offline page for navigation requests
    if (request.mode === 'navigate') {
      return caches.match('/offline.html');
    }
    
    throw error;
  }
}

// Cache First strategy for static files
async function handleStaticRequest(request) {
  // Check cache first
  const cachedResponse = await caches.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }

  try {
    // Try network
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      // Cache successful responses
      const cache = await caches.open(DYNAMIC_CACHE);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    // Fallback to index.html for navigation requests
    if (request.mode === 'navigate') {
      const fallbackResponse = await caches.match('/index.html');
      if (fallbackResponse) {
        return fallbackResponse;
      }
    }
    
    throw error;
  }
}
```

## 🔄 Background Sync Implementation

### Offline Data Queue
```javascript
// Background sync for offline water intake logging
self.addEventListener('sync', (event) => {
  console.log('[SW] Background sync:', event.tag);
  
  if (event.tag === 'water-intake-sync') {
    event.waitUntil(syncWaterIntake());
  }
});

async function syncWaterIntake() {
  try {
    const db = await openIndexedDB();
    const queuedIntakes = await db.getAll('pending-intakes');
    
    for (const intake of queuedIntakes) {
      try {
        const response = await fetch('/api/water-intake', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(intake.data)
        });
        
        if (response.ok) {
          // Remove from queue on success
          await db.delete('pending-intakes', intake.id);
          
          // Notify client of successful sync
          self.clients.matchAll().then(clients => {
            clients.forEach(client => {
              client.postMessage({
                type: 'SYNC_SUCCESS',
                data: intake.data
              });
            });
          });
        }
      } catch (error) {
        console.error('[SW] Sync failed for intake:', intake.id, error);
      }
    }
  } catch (error) {
    console.error('[SW] Background sync failed:', error);
  }
}

// IndexedDB helper functions
async function openIndexedDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('HydroTrackerDB', 1);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      
      if (!db.objectStoreNames.contains('pending-intakes')) {
        const store = db.createObjectStore('pending-intakes', { keyPath: 'id' });
        store.createIndex('timestamp', 'timestamp');
      }
    };
  });
}
```

### Client-Side Offline Handling
```typescript
// client/src/hooks/use-pwa.tsx
export function usePWA() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);

  useEffect(() => {
    // Listen for online/offline events
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Listen for install prompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Listen for service worker messages
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data.type === 'SYNC_SUCCESS') {
          // Handle successful background sync
          toast({
            title: "Data synced! 📶",
            description: "Your offline changes have been saved.",
          });
        }
      });
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const installApp = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
        setIsInstallable(false);
      }
    }
  };

  const queueOfflineAction = async (action: any) => {
    if (!isOnline) {
      // Queue action for background sync
      const db = await openIndexedDB();
      await db.add('pending-intakes', {
        id: Date.now().toString(),
        data: action,
        timestamp: new Date().toISOString()
      });

      // Register sync
      if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
        const registration = await navigator.serviceWorker.ready;
        await registration.sync.register('water-intake-sync');
      }

      return true;
    }
    return false;
  };

  return {
    isOnline,
    isInstallable,
    installApp,
    queueOfflineAction
  };
}
```

## 🔔 Push Notifications

### Notification Permission Setup
```typescript
// components/notification-manager.tsx
export default function NotificationManager() {
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isSubscribed, setIsSubscribed] = useState(false);

  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
      checkSubscription();
    }
  }, []);

  const checkSubscription = async () => {
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      try {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        setIsSubscribed(!!subscription);
      } catch (error) {
        console.error('Error checking subscription:', error);
      }
    }
  };

  const requestPermission = async () => {
    if (!('Notification' in window)) {
      alert('This browser does not support notifications');
      return;
    }

    const permission = await Notification.requestPermission();
    setPermission(permission);

    if (permission === 'granted') {
      await subscribeToNotifications();
    }
  };

  const subscribeToNotifications = async () => {
    try {
      const registration = await navigator.serviceWorker.ready;
      
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
      });

      // Send subscription to server
      await fetch('/api/notifications/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(subscription)
      });

      setIsSubscribed(true);
    } catch (error) {
      console.error('Error subscribing to notifications:', error);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Hydration Reminders
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {permission === 'default' && (
          <div className="text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              Get reminded to stay hydrated throughout the day
            </p>
            <Button onClick={requestPermission} className="w-full">
              <Bell className="h-4 w-4 mr-2" />
              Enable Notifications
            </Button>
          </div>
        )}

        {permission === 'granted' && !isSubscribed && (
          <div className="text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              Set up smart hydration reminders
            </p>
            <Button onClick={subscribeToNotifications} className="w-full">
              <Settings className="h-4 w-4 mr-2" />
              Setup Reminders
            </Button>
          </div>
        )}

        {permission === 'granted' && isSubscribed && (
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center gap-2 text-green-600">
              <CheckCircle className="h-4 w-4" />
              <span className="text-sm font-medium">Notifications Enabled</span>
            </div>
            <p className="text-xs text-muted-foreground">
              You'll receive smart reminders based on your activity
            </p>
          </div>
        )}

        {permission === 'denied' && (
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center gap-2 text-amber-600">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-sm font-medium">Notifications Blocked</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Enable notifications in your browser settings to receive reminders
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
```

### Service Worker Notification Handling
```javascript
// Service worker notification events
self.addEventListener('push', (event) => {
  const options = {
    body: 'Time for some water! Stay hydrated on your adventure.',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-72x72.png',
    tag: 'hydration-reminder',
    requireInteraction: false,
    actions: [
      {
        action: 'log-250ml',
        title: '250ml',
        icon: '/icons/icon-96x96.png'
      },
      {
        action: 'log-500ml', 
        title: '500ml',
        icon: '/icons/icon-96x96.png'
      },
      {
        action: 'snooze',
        title: 'Snooze 30min',
        icon: '/icons/icon-96x96.png'
      }
    ],
    data: {
      url: '/',
      timestamp: Date.now()
    }
  };

  event.waitUntil(
    self.registration.showNotification(
      event.data?.text() || 'HydroTracker Reminder',
      options
    )
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  const action = event.action;
  const data = event.notification.data;
  
  if (action === 'log-250ml' || action === 'log-500ml') {
    const amount = action === 'log-250ml' ? 250 : 500;
    
    event.waitUntil(
      // Queue water intake (will sync when online)
      queueWaterIntake({
        amount,
        type: 'quick-log',
        timestamp: new Date().toISOString()
      }).then(() => {
        // Open app to show confirmation
        return clients.openWindow(data.url || '/');
      })
    );
  } else if (action === 'snooze') {
    // Schedule reminder for 30 minutes later
    scheduleNotification(30 * 60 * 1000);
  } else {
    // Default action - open app
    event.waitUntil(
      clients.openWindow(data.url || '/')
    );
  }
});
```

## 📦 PWA Installation

### Install Prompt Component
```typescript
// components/pwa-install-prompt.tsx
export default function PWAInstallPrompt() {
  const { isInstallable, installApp, isOnline } = usePWA();
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    // Show install prompt after user has used app for a bit
    const timer = setTimeout(() => {
      if (isInstallable) {
        setShowPrompt(true);
      }
    }, 30000); // Show after 30 seconds

    return () => clearTimeout(timer);
  }, [isInstallable]);

  if (!showPrompt || !isInstallable) return null;

  return (
    <div className="fixed bottom-20 left-4 right-4 z-40 max-w-sm mx-auto">
      <Card className="border-primary/20 bg-background/95 backdrop-blur">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Download className="w-5 h-5 text-primary" />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-sm">Install HydroTracker</h3>
              <p className="text-xs text-muted-foreground mt-1">
                Get the full app experience with offline support and quick access
              </p>
              <div className="flex gap-2 mt-3">
                <Button 
                  size="sm" 
                  onClick={installApp}
                  className="text-xs h-8"
                >
                  Install
                </Button>
                <Button 
                  size="sm" 
                  variant="ghost" 
                  onClick={() => setShowPrompt(false)}
                  className="text-xs h-8"
                >
                  Not now
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
```

### Installation Detection
```typescript
// Detect if app is installed
useEffect(() => {
  // Check if running as installed PWA
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
                      (window.navigator as any).standalone ||
                      document.referrer.includes('android-app://');

  if (isStandalone) {
    // Hide browser-specific UI
    document.body.classList.add('pwa-installed');
  }

  // Listen for app installation
  window.addEventListener('appinstalled', () => {
    setIsInstallable(false);
    toast({
      title: "App installed! 🎉",
      description: "HydroTracker is now available from your home screen",
    });
  });
}, []);
```

## 🔍 Offline Indicator

### Network Status Component
```typescript
// components/offline-indicator.tsx
export default function OfflineIndicator() {
  const { isOnline } = usePWA();
  const [showOfflineMessage, setShowOfflineMessage] = useState(false);

  useEffect(() => {
    if (!isOnline) {
      setShowOfflineMessage(true);
    } else {
      // Hide message when back online
      const timer = setTimeout(() => {
        setShowOfflineMessage(false);
      }, 3000);
      
      return () => clearTimeout(timer);
    }
  }, [isOnline]);

  if (!showOfflineMessage) return null;

  return (
    <div className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      !isOnline ? 'translate-y-0' : '-translate-y-full'
    }`}>
      <div className="bg-yellow-500 text-yellow-900 px-4 py-2 text-center text-sm font-medium">
        <div className="flex items-center justify-center space-x-2">
          <WifiOff className="w-4 h-4" />
          <span>
            {!isOnline 
              ? 'You\'re offline. Changes will sync when connected.'
              : 'Back online! Syncing your data...'
            }
          </span>
        </div>
      </div>
    </div>
  );
}
```

## 📊 PWA Performance

### Metrics Tracking
```typescript
// PWA performance monitoring
export function trackPWAMetrics() {
  // Service worker performance
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready.then(registration => {
      console.log('[PWA] Service Worker ready:', registration.scope);
    });
  }

  // Cache hit rate
  const trackCacheHit = (request: string, hit: boolean) => {
    console.log(`[PWA] Cache ${hit ? 'HIT' : 'MISS'}: ${request}`);
  };

  // Installation metrics
  let installPromptCount = 0;
  window.addEventListener('beforeinstallprompt', () => {
    installPromptCount++;
    console.log('[PWA] Install prompt shown:', installPromptCount);
  });

  // Offline usage
  window.addEventListener('online', () => {
    console.log('[PWA] Back online');
  });

  window.addEventListener('offline', () => {
    console.log('[PWA] Gone offline');
  });
}
```

This PWA implementation ensures HydroTracker works reliably in any environment, providing a native app experience with full offline functionality for outdoor adventurers.
