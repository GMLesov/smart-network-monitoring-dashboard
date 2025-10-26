// Core data types for the network monitoring dashboard

export interface Device {
  id: string
  name: string
  type: 'server' | 'router' | 'switch' | 'firewall' | 'workstation'
  ip: string
  status: 'online' | 'offline' | 'warning' | 'critical'
  cpu: number
  memory: number
  uptime: string
  lastSeen: string
  location?: string
  description?: string
  monitoringEnabled?: boolean
  thresholds?: {
    cpu: number
    memory: number
    disk: number
    network: number
  }
  tags?: string[]
}

export interface MetricData {
  timestamp: string
  value: number
}

export interface SystemMetrics {
  cpu: {
    current: number
    trend: MetricData[]
  }
  memory: {
    current: number
    trend: MetricData[]
  }
  network: {
    current: number
    trend: MetricData[]
  }
}

export interface Alert {
  id: string
  device: string
  type: 'critical' | 'warning' | 'info'
  message: string
  timestamp: string
  acknowledged: boolean
}

export interface NetworkStats {
  totalDevices: number
  onlineDevices: number
  criticalAlerts: number
  warningAlerts: number
}

export interface NetworkData {
  devices: Device[]
  metrics: SystemMetrics
  alerts: Alert[]
  stats: NetworkStats
  lastUpdated: string
}

export interface ChartDataPoint {
  time: string
  value: number
}

// Authentication types
export interface User {
  id: string
  username: string
  email: string
  role: 'admin' | 'analyst' | 'viewer'
  firstName: string
  lastName: string
  avatar?: string
  lastLogin: string
  permissions: Permission[]
}

export interface Permission {
  resource: string
  actions: ('read' | 'write' | 'delete' | 'admin')[]
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

export interface LoginCredentials {
  username: string
  password: string
}

// Settings and preferences
export interface UserPreferences {
  theme: 'dark' | 'light'
  refreshInterval: number
  notifications: {
    email: boolean
    browser: boolean
    sound: boolean
  }
  dashboardLayout: {
    metricsOrder: string[]
    chartsVisible: boolean
    alertsPosition: 'right' | 'bottom'
  }
}

// API response types
export interface ApiResponse<T> {
  data: T
  status: 'success' | 'error'
  message?: string
  timestamp: string
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

// Export and reporting types
export interface ReportConfig {
  type: 'metrics' | 'devices' | 'alerts' | 'summary'
  timeRange: {
    start: string
    end: string
  }
  format: 'csv' | 'pdf' | 'json'
  filters?: Record<string, any>
}