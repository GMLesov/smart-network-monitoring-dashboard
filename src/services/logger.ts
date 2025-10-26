// Comprehensive logging service for the Network Monitoring Dashboard

export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'critical'

export interface LogEntry {
  id: string
  timestamp: string
  level: LogLevel
  message: string
  category: string
  data?: any
  userId?: string
  sessionId?: string
  userAgent?: string
  url?: string
  stack?: string
}

export interface LoggerConfig {
  level: LogLevel
  enableConsole: boolean
  enableRemote: boolean
  enableStorage: boolean
  remoteEndpoint?: string
  maxStorageEntries: number
  categories: string[]
}

class Logger {
  private config: LoggerConfig
  private sessionId: string
  private logBuffer: LogEntry[] = []
  private flushTimer?: NodeJS.Timeout

  constructor(config: Partial<LoggerConfig> = {}) {
    this.config = {
      level: 'info',
      enableConsole: true,
      enableRemote: true,
      enableStorage: true,
      maxStorageEntries: 1000,
      categories: ['auth', 'api', 'ui', 'performance', 'error', 'security'],
      ...config
    }
    
    this.sessionId = this.generateSessionId()
    this.setupGlobalErrorHandlers()
    this.setupPerformanceMonitoring()
  }

  private generateSessionId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }

  private shouldLog(level: LogLevel): boolean {
    const levels: LogLevel[] = ['debug', 'info', 'warn', 'error', 'critical']
    const configLevelIndex = levels.indexOf(this.config.level)
    const messageLevelIndex = levels.indexOf(level)
    return messageLevelIndex >= configLevelIndex
  }

  private createLogEntry(
    level: LogLevel,
    message: string,
    category: string,
    data?: any,
    error?: Error
  ): LogEntry {
    const userId = this.getCurrentUserId()
    
    return {
      id: Date.now().toString(36) + Math.random().toString(36).substr(2),
      timestamp: new Date().toISOString(),
      level,
      message,
      category,
      data,
      userId,
      sessionId: this.sessionId,
      userAgent: navigator.userAgent,
      url: window.location.href,
      stack: error?.stack
    }
  }

  private getCurrentUserId(): string | undefined {
    try {
      const userData = localStorage.getItem('user_data')
      if (userData) {
        const user = JSON.parse(userData)
        return user.id
      }
    } catch (e) {
      // Ignore parsing errors
    }
    return undefined
  }

  private logToConsole(entry: LogEntry): void {
    if (!this.config.enableConsole) return

    const prefix = `[${entry.timestamp}] [${entry.level.toUpperCase()}] [${entry.category}]`
    
    switch (entry.level) {
      case 'debug':
        console.debug(prefix, entry.message, entry.data)
        break
      case 'info':
        console.info(prefix, entry.message, entry.data)
        break
      case 'warn':
        console.warn(prefix, entry.message, entry.data)
        break
      case 'error':
      case 'critical':
        console.error(prefix, entry.message, entry.data, entry.stack)
        break
    }
  }

  private logToStorage(entry: LogEntry): void {
    if (!this.config.enableStorage) return

    try {
      const stored = localStorage.getItem('noc_dashboard_logs')
      const logs: LogEntry[] = stored ? JSON.parse(stored) : []
      
      logs.push(entry)
      
      // Keep only the last N entries
      if (logs.length > this.config.maxStorageEntries) {
        logs.splice(0, logs.length - this.config.maxStorageEntries)
      }
      
      localStorage.setItem('noc_dashboard_logs', JSON.stringify(logs))
    } catch (error) {
      console.error('Failed to store log entry:', error)
    }
  }

  private bufferForRemote(entry: LogEntry): void {
    if (!this.config.enableRemote) return

    this.logBuffer.push(entry)
    
    // Flush immediately for critical errors
    if (entry.level === 'critical' || entry.level === 'error') {
      this.flushLogs()
    } else {
      // Batch non-critical logs
      if (!this.flushTimer) {
        this.flushTimer = setTimeout(() => {
          this.flushLogs()
        }, 5000) // Flush every 5 seconds
      }
    }
  }

  private async flushLogs(): Promise<void> {
    if (this.logBuffer.length === 0) return

    const logsToSend = [...this.logBuffer]
    this.logBuffer = []
    
    if (this.flushTimer) {
      clearTimeout(this.flushTimer)
      this.flushTimer = undefined
    }

    if (!this.config.remoteEndpoint) return

    try {
      await fetch(this.config.remoteEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        },
        body: JSON.stringify({ logs: logsToSend })
      })
    } catch (error) {
      console.error('Failed to send logs to remote endpoint:', error)
      // Re-add to buffer for retry
      this.logBuffer.unshift(...logsToSend)
    }
  }

  private log(level: LogLevel, message: string, category: string, data?: any, error?: Error): void {
    if (!this.shouldLog(level)) return

    const entry = this.createLogEntry(level, message, category, data, error)
    
    this.logToConsole(entry)
    this.logToStorage(entry)
    this.bufferForRemote(entry)
  }

  // Public logging methods
  debug(message: string, category: string = 'general', data?: any): void {
    this.log('debug', message, category, data)
  }

  info(message: string, category: string = 'general', data?: any): void {
    this.log('info', message, category, data)
  }

  warn(message: string, category: string = 'general', data?: any): void {
    this.log('warn', message, category, data)
  }

  error(message: string, category: string = 'error', data?: any, error?: Error): void {
    this.log('error', message, category, data, error)
  }

  critical(message: string, category: string = 'error', data?: any, error?: Error): void {
    this.log('critical', message, category, data, error)
  }

  // Specialized logging methods
  logAuth(action: string, success: boolean, data?: any): void {
    this.log(
      success ? 'info' : 'warn',
      `Authentication ${action}: ${success ? 'success' : 'failed'}`,
      'auth',
      data
    )
  }

  logApiCall(method: string, endpoint: string, status: number, duration: number, data?: any): void {
    const level = status >= 400 ? 'error' : status >= 300 ? 'warn' : 'info'
    this.log(
      level,
      `API ${method} ${endpoint} - ${status} (${duration}ms)`,
      'api',
      { status, duration, ...data }
    )
  }

  logPerformance(metric: string, value: number, threshold?: number): void {
    const level = threshold && value > threshold ? 'warn' : 'info'
    this.log(
      level,
      `Performance metric: ${metric} = ${value}`,
      'performance',
      { metric, value, threshold }
    )
  }

  logUserAction(action: string, data?: any): void {
    this.log('info', `User action: ${action}`, 'ui', data)
  }

  logSecurityEvent(event: string, severity: 'low' | 'medium' | 'high', data?: any): void {
    const level = severity === 'high' ? 'critical' : severity === 'medium' ? 'error' : 'warn'
    this.log(level, `Security event: ${event}`, 'security', { severity, ...data })
  }

  // Setup global error handlers
  private setupGlobalErrorHandlers(): void {
    // Catch unhandled errors
    window.addEventListener('error', (event) => {
      this.critical(
        `Unhandled error: ${event.message}`,
        'error',
        {
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno
        },
        event.error
      )
    })

    // Catch unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.critical(
        `Unhandled promise rejection: ${event.reason}`,
        'error',
        { reason: event.reason }
      )
    })

    // Catch network errors
    window.addEventListener('offline', () => {
      this.warn('Network connection lost', 'network')
    })

    window.addEventListener('online', () => {
      this.info('Network connection restored', 'network')
    })
  }

  // Setup performance monitoring
  private setupPerformanceMonitoring(): void {
    // Monitor page load performance
    window.addEventListener('load', () => {
      setTimeout(() => {
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
        
        if (navigation) {
          this.logPerformance('page_load_time', navigation.loadEventEnd - navigation.fetchStart, 3000)
          this.logPerformance('dom_content_loaded', navigation.domContentLoadedEventEnd - navigation.fetchStart, 2000)
          this.logPerformance('first_contentful_paint', navigation.loadEventEnd - navigation.fetchStart, 1000)
        }
      }, 0)
    })

    // Monitor memory usage (if available)
    if ('memory' in performance) {
      setInterval(() => {
        const memory = (performance as any).memory
        this.logPerformance('memory_used', memory.usedJSHeapSize, 50 * 1024 * 1024) // 50MB threshold
      }, 30000) // Every 30 seconds
    }
  }

  // Utility methods
  getLogs(category?: string, level?: LogLevel): LogEntry[] {
    try {
      const stored = localStorage.getItem('noc_dashboard_logs')
      let logs: LogEntry[] = stored ? JSON.parse(stored) : []
      
      if (category) {
        logs = logs.filter(log => log.category === category)
      }
      
      if (level) {
        logs = logs.filter(log => log.level === level)
      }
      
      return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    } catch (error) {
      console.error('Failed to retrieve logs:', error)
      return []
    }
  }

  clearLogs(): void {
    localStorage.removeItem('noc_dashboard_logs')
    this.logBuffer = []
  }

  exportLogs(): string {
    const logs = this.getLogs()
    return JSON.stringify(logs, null, 2)
  }

  getSessionId(): string {
    return this.sessionId
  }

  updateConfig(newConfig: Partial<LoggerConfig>): void {
    this.config = { ...this.config, ...newConfig }
  }

  // Cleanup method
  destroy(): void {
    if (this.flushTimer) {
      clearTimeout(this.flushTimer)
    }
    this.flushLogs()
  }
}

// Create singleton logger instance
export const logger = new Logger({
  level: process.env.NODE_ENV === 'development' ? 'debug' : 'info',
  remoteEndpoint: '/api/logs'
})

// Export additional utilities
export const loggerUtils = {
  formatLogEntry: (entry: LogEntry): string => {
    return `[${entry.timestamp}] [${entry.level.toUpperCase()}] [${entry.category}] ${entry.message}`
  },
  
  filterLogsByTimeRange: (logs: LogEntry[], hours: number): LogEntry[] => {
    const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000)
    return logs.filter(log => new Date(log.timestamp) >= cutoff)
  },
  
  getLogStatistics: (logs: LogEntry[]) => {
    const stats = {
      total: logs.length,
      byLevel: {} as Record<LogLevel, number>,
      byCategory: {} as Record<string, number>,
      timeRange: {
        start: logs.length > 0 ? logs[logs.length - 1].timestamp : null,
        end: logs.length > 0 ? logs[0].timestamp : null
      }
    }
    
    logs.forEach(log => {
      stats.byLevel[log.level] = (stats.byLevel[log.level] || 0) + 1
      stats.byCategory[log.category] = (stats.byCategory[log.category] || 0) + 1
    })
    
    return stats
  }
}

// React hook for using logger in components
export const useLogger = () => {
  return {
    logger,
    logUserAction: (action: string, data?: any) => logger.logUserAction(action, data),
    logError: (error: Error, context?: string) => logger.error(error.message, 'ui', { context }, error),
    logPerformance: (metric: string, value: number) => logger.logPerformance(metric, value)
  }
}