import type { NetworkData, Device, Alert, ApiResponse, PaginatedResponse } from '../types'

// Base API configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api'
const API_TIMEOUT = 10000

class ApiError extends Error {
  constructor(public status: number, message: string, public code?: string) {
    super(message)
    this.name = 'ApiError'
  }
}

// HTTP client with authentication and error handling
class ApiClient {
  private baseURL: string
  private timeout: number

  constructor(baseURL: string = API_BASE_URL, timeout: number = API_TIMEOUT) {
    this.baseURL = baseURL
    this.timeout = timeout
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`
    const token = localStorage.getItem('auth_token')

    const config: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), this.timeout)

    try {
      const response = await fetch(url, {
        ...config,
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new ApiError(
          response.status,
          errorData.message || `HTTP ${response.status}: ${response.statusText}`,
          errorData.code
        )
      }

      return await response.json()
    } catch (error) {
      clearTimeout(timeoutId)
      
      if (error instanceof ApiError) {
        throw error
      }
      
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new ApiError(408, 'Request timeout')
      }
      
      throw new ApiError(0, 'Network error occurred')
    }
  }

  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' })
  }

  async post<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  async put<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' })
  }
}

const apiClient = new ApiClient()

// Network monitoring API endpoints
export const networkApi = {
  // Dashboard data
  getDashboardData: async (): Promise<NetworkData> => {
    try {
      const response = await apiClient.get<NetworkData>('/dashboard')
      return response.data
    } catch (error) {
      console.warn('API call failed, using mock data:', error)
      // Fallback to mock data if API is not available
      const { generateMockData } = await import('../utils/mockData')
      return generateMockData()
    }
  },

  // Device management
  getDevices: async (): Promise<PaginatedResponse<Device>> => {
    const response = await apiClient.get<PaginatedResponse<Device>>('/devices')
    return response.data
  },

  getDevice: async (deviceId: string): Promise<Device> => {
    const response = await apiClient.get<Device>(`/devices/${deviceId}`)
    return response.data
  },

  createDevice: async (device: Omit<Device, 'id'>): Promise<Device> => {
    const response = await apiClient.post<Device>('/devices', device)
    return response.data
  },

  updateDevice: async (deviceId: string, device: Partial<Device>): Promise<Device> => {
    const response = await apiClient.put<Device>(`/devices/${deviceId}`, device)
    return response.data
  },

  deleteDevice: async (deviceId: string): Promise<void> => {
    await apiClient.delete(`/devices/${deviceId}`)
  },

  // Alert management
  getAlerts: async (page: number = 1, limit: number = 20): Promise<PaginatedResponse<Alert>> => {
    const response = await apiClient.get<PaginatedResponse<Alert>>(`/alerts?page=${page}&limit=${limit}`)
    return response.data
  },

  acknowledgeAlert: async (alertId: string): Promise<Alert> => {
    const response = await apiClient.put<Alert>(`/alerts/${alertId}/acknowledge`)
    return response.data
  },

  resolveAlert: async (alertId: string): Promise<Alert> => {
    const response = await apiClient.put<Alert>(`/alerts/${alertId}/resolve`)
    return response.data
  },

  // Metrics and monitoring
  getMetrics: async (timeRange: string = '1h'): Promise<any> => {
    const response = await apiClient.get(`/metrics?range=${timeRange}`)
    return response.data
  },

  getDeviceMetrics: async (deviceId: string, timeRange: string = '1h'): Promise<any> => {
    const response = await apiClient.get(`/devices/${deviceId}/metrics?range=${timeRange}`)
    return response.data
  },

  // Health checks
  healthCheck: async (): Promise<{ status: string; timestamp: string }> => {
    const response = await apiClient.get<{ status: string; timestamp: string }>('/health')
    return response.data
  }
}

// Real-time data service using WebSocket
export class RealTimeService {
  private ws: WebSocket | null = null
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectDelay = 1000

  constructor(private onData: (data: NetworkData) => void) {}

  connect() {
    try {
      const token = localStorage.getItem('auth_token')
      const wsUrl = `${API_BASE_URL.replace('http', 'ws')}/ws?token=${token}`
      
      this.ws = new WebSocket(wsUrl)
      
      this.ws.onopen = () => {
        console.log('WebSocket connected')
        this.reconnectAttempts = 0
      }
      
      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          this.onData(data)
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error)
        }
      }
      
      this.ws.onclose = () => {
        console.log('WebSocket disconnected')
        this.attemptReconnect()
      }
      
      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error)
      }
    } catch (error) {
      console.error('Failed to connect WebSocket:', error)
      this.attemptReconnect()
    }
  }

  private attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++
      setTimeout(() => {
        console.log(`Attempting to reconnect WebSocket (${this.reconnectAttempts}/${this.maxReconnectAttempts})`)
        this.connect()
      }, this.reconnectDelay * this.reconnectAttempts)
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
  }

  send(data: any) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data))
    }
  }
}

// Export types and utilities
export { ApiError, apiClient }
export type { ApiResponse, PaginatedResponse }