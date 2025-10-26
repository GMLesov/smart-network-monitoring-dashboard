import type { UserPreferences, Alert, MetricData } from '../types'

// IndexedDB wrapper for storing historical data
class DatabaseService {
  private dbName = 'NetworkMonitoringDB'
  private dbVersion = 1
  private db: IDBDatabase | null = null

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion)

      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        this.db = request.result
        resolve()
      }

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result

        // Create object stores
        if (!db.objectStoreNames.contains('metrics')) {
          const metricsStore = db.createObjectStore('metrics', { keyPath: 'id', autoIncrement: true })
          metricsStore.createIndex('timestamp', 'timestamp', { unique: false })
          metricsStore.createIndex('type', 'type', { unique: false })
        }

        if (!db.objectStoreNames.contains('alerts')) {
          const alertsStore = db.createObjectStore('alerts', { keyPath: 'id' })
          alertsStore.createIndex('timestamp', 'timestamp', { unique: false })
          alertsStore.createIndex('type', 'type', { unique: false })
        }

        if (!db.objectStoreNames.contains('devices')) {
          const devicesStore = db.createObjectStore('devices', { keyPath: 'id' })
          devicesStore.createIndex('name', 'name', { unique: false })
        }

        if (!db.objectStoreNames.contains('sessions')) {
          db.createObjectStore('sessions', { keyPath: 'id', autoIncrement: true })
        }
      }
    })
  }

  async storeMetrics(metrics: { type: string; data: MetricData[]; timestamp: string }): Promise<void> {
    if (!this.db) await this.init()
    
    const transaction = this.db!.transaction(['metrics'], 'readwrite')
    const store = transaction.objectStore('metrics')
    
    await new Promise<void>((resolve, reject) => {
      const request = store.add(metrics)
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  async getMetricsHistory(type: string, hours: number = 24): Promise<MetricData[]> {
    if (!this.db) await this.init()
    
    const cutoffTime = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString()
    const transaction = this.db!.transaction(['metrics'], 'readonly')
    const store = transaction.objectStore('metrics')
    const index = store.index('type')
    
    return new Promise((resolve, reject) => {
      const results: MetricData[] = []
      const request = index.openCursor(IDBKeyRange.only(type))
      
      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest).result
        if (cursor) {
          if (cursor.value.timestamp >= cutoffTime) {
            results.push(...cursor.value.data)
          }
          cursor.continue()
        } else {
          resolve(results.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()))
        }
      }
      
      request.onerror = () => reject(request.error)
    })
  }

  async storeAlert(alert: Alert): Promise<void> {
    if (!this.db) await this.init()
    
    const transaction = this.db!.transaction(['alerts'], 'readwrite')
    const store = transaction.objectStore('alerts')
    
    await new Promise<void>((resolve, reject) => {
      const request = store.put(alert)
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  async getAlertsHistory(days: number = 7): Promise<Alert[]> {
    if (!this.db) await this.init()
    
    const cutoffTime = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()
    const transaction = this.db!.transaction(['alerts'], 'readonly')
    const store = transaction.objectStore('alerts')
    
    return new Promise((resolve, reject) => {
      const results: Alert[] = []
      const request = store.openCursor()
      
      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest).result
        if (cursor) {
          if (cursor.value.timestamp >= cutoffTime) {
            results.push(cursor.value)
          }
          cursor.continue()
        } else {
          resolve(results.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()))
        }
      }
      
      request.onerror = () => reject(request.error)
    })
  }

  async clearOldData(days: number = 30): Promise<void> {
    if (!this.db) await this.init()
    
    const cutoffTime = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()
    const transaction = this.db!.transaction(['metrics', 'alerts'], 'readwrite')
    
    // Clear old metrics
    const metricsStore = transaction.objectStore('metrics')
    const metricsIndex = metricsStore.index('timestamp')
    const metricsRequest = metricsIndex.openCursor(IDBKeyRange.upperBound(cutoffTime))
    
    metricsRequest.onsuccess = (event) => {
      const cursor = (event.target as IDBRequest).result
      if (cursor) {
        cursor.delete()
        cursor.continue()
      }
    }
    
    // Clear old alerts
    const alertsStore = transaction.objectStore('alerts')
    const alertsIndex = alertsStore.index('timestamp')
    const alertsRequest = alertsIndex.openCursor(IDBKeyRange.upperBound(cutoffTime))
    
    alertsRequest.onsuccess = (event) => {
      const cursor = (event.target as IDBRequest).result
      if (cursor) {
        cursor.delete()
        cursor.continue()
      }
    }
  }
}

// LocalStorage service for user preferences and settings
class PreferencesService {
  private prefix = 'noc_dashboard_'

  setUserPreferences(userId: string, preferences: UserPreferences): void {
    const key = `${this.prefix}preferences_${userId}`
    localStorage.setItem(key, JSON.stringify(preferences))
  }

  getUserPreferences(userId: string): UserPreferences | null {
    const key = `${this.prefix}preferences_${userId}`
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : null
  }

  setDashboardLayout(userId: string, layout: any): void {
    const key = `${this.prefix}layout_${userId}`
    localStorage.setItem(key, JSON.stringify(layout))
  }

  getDashboardLayout(userId: string): any | null {
    const key = `${this.prefix}layout_${userId}`
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : null
  }

  setLastSession(userId: string, sessionData: any): void {
    const key = `${this.prefix}session_${userId}`
    localStorage.setItem(key, JSON.stringify({
      ...sessionData,
      timestamp: new Date().toISOString()
    }))
  }

  getLastSession(userId: string): any | null {
    const key = `${this.prefix}session_${userId}`
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : null
  }

  clearUserData(userId: string): void {
    const keys = Object.keys(localStorage)
    keys.forEach(key => {
      if (key.startsWith(`${this.prefix}`) && key.includes(userId)) {
        localStorage.removeItem(key)
      }
    })
  }

  // Export preferences for backup
  exportUserData(userId: string): string {
    const userData = {
      preferences: this.getUserPreferences(userId),
      layout: this.getDashboardLayout(userId),
      session: this.getLastSession(userId),
      timestamp: new Date().toISOString()
    }
    return JSON.stringify(userData, null, 2)
  }

  // Import preferences from backup
  importUserData(userId: string, data: string): boolean {
    try {
      const userData = JSON.parse(data)
      
      if (userData.preferences) {
        this.setUserPreferences(userId, userData.preferences)
      }
      
      if (userData.layout) {
        this.setDashboardLayout(userId, userData.layout)
      }
      
      return true
    } catch (error) {
      console.error('Failed to import user data:', error)
      return false
    }
  }
}

// Cache service for temporary data storage
class CacheService {
  private cache = new Map<string, { data: any; timestamp: number; ttl: number }>()
  private defaultTTL = 5 * 60 * 1000 // 5 minutes

  set(key: string, data: any, ttl: number = this.defaultTTL): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    })
  }

  get(key: string): any | null {
    const item = this.cache.get(key)
    
    if (!item) return null
    
    if (Date.now() - item.timestamp > item.ttl) {
      this.cache.delete(key)
      return null
    }
    
    return item.data
  }

  has(key: string): boolean {
    const item = this.cache.get(key)
    if (!item) return false
    
    if (Date.now() - item.timestamp > item.ttl) {
      this.cache.delete(key)
      return false
    }
    
    return true
  }

  delete(key: string): void {
    this.cache.delete(key)
  }

  clear(): void {
    this.cache.clear()
  }

  // Clean up expired items
  cleanup(): void {
    const now = Date.now()
    for (const [key, item] of this.cache.entries()) {
      if (now - item.timestamp > item.ttl) {
        this.cache.delete(key)
      }
    }
  }
}

// Create service instances
export const databaseService = new DatabaseService()
export const preferencesService = new PreferencesService()
export const cacheService = new CacheService()

// Initialize database on module load
databaseService.init().catch(console.error)

// Set up cache cleanup interval
setInterval(() => cacheService.cleanup(), 60000) // Clean every minute

// Export default preferences
export const defaultPreferences: UserPreferences = {
  theme: 'dark',
  refreshInterval: 3000,
  notifications: {
    email: true,
    browser: true,
    sound: false
  },
  dashboardLayout: {
    metricsOrder: ['cpu', 'memory', 'network', 'alerts'],
    chartsVisible: true,
    alertsPosition: 'right'
  }
}