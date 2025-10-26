import type { NetworkData, Device, Alert, MetricData } from '../types'

// Generate mock real-time data
export const generateMockData = (): NetworkData => {
  const now = new Date()
  
  // Generate mock devices
  const mockDevices: Device[] = [
    {
      id: 'server-01',
      name: 'Server-01',
      type: 'server',
      ip: '192.168.1.100',
      status: 'online',
      cpu: Math.floor(Math.random() * 30) + 45,
      memory: Math.floor(Math.random() * 20) + 60,
      uptime: '15d 8h 23m',
      lastSeen: '2 minutes ago'
    },
    {
      id: 'router-main',
      name: 'Router-Main',
      type: 'router',
      ip: '192.168.1.1',
      status: 'warning',
      cpu: Math.floor(Math.random() * 15) + 78,
      memory: Math.floor(Math.random() * 10) + 82,
      uptime: '45d 12h 15m',
      lastSeen: '1 minute ago'
    },
    {
      id: 'switch-core',
      name: 'Switch-Core',
      type: 'switch',
      ip: '192.168.1.10',
      status: 'online',
      cpu: Math.floor(Math.random() * 20) + 32,
      memory: Math.floor(Math.random() * 15) + 45,
      uptime: '30d 5h 42m',
      lastSeen: 'Just now'
    },
    {
      id: 'server-02',
      name: 'Server-02',
      type: 'server',
      ip: '192.168.1.101',
      status: 'critical',
      cpu: Math.floor(Math.random() * 5) + 95,
      memory: Math.floor(Math.random() * 5) + 92,
      uptime: '2d 3h 11m',
      lastSeen: '5 minutes ago'
    },
    {
      id: 'switch-floor2',
      name: 'Switch-Floor2',
      type: 'switch',
      ip: '192.168.1.11',
      status: 'online',
      cpu: Math.floor(Math.random() * 25) + 28,
      memory: Math.floor(Math.random() * 20) + 50,
      uptime: '22d 18h 7m',
      lastSeen: '30 seconds ago'
    },
    {
      id: 'router-backup',
      name: 'Router-Backup',
      type: 'router',
      ip: '192.168.1.2',
      status: 'offline',
      cpu: 0,
      memory: 0,
      uptime: '0d 0h 0m',
      lastSeen: '2 hours ago'
    }
  ]

  // Generate trend data for the last 20 time points
  const generateTrendData = (baseValue: number, variance: number): MetricData[] => {
    const data: MetricData[] = []
    for (let i = 19; i >= 0; i--) {
      const time = new Date(now.getTime() - i * 30000) // 30 seconds apart
      const value = Math.max(0, Math.min(100, baseValue + (Math.random() - 0.5) * variance))
      data.push({
        timestamp: time.toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit',
          second: '2-digit'
        }),
        value: Math.round(value)
      })
    }
    return data
  }

  // Generate mock alerts
  const mockAlerts: Alert[] = [
    {
      id: 'alert-001',
      device: 'Server-02',
      type: 'critical',
      message: 'CPU usage above 95% for 10 minutes',
      timestamp: '2 minutes ago',
      acknowledged: false
    },
    {
      id: 'alert-002',
      device: 'Router-Main',
      type: 'warning',
      message: 'High memory utilization detected',
      timestamp: '5 minutes ago',
      acknowledged: false
    },
    {
      id: 'alert-003',
      device: 'Router-Backup',
      type: 'critical',
      message: 'Device offline for 2 hours',
      timestamp: '2 hours ago',
      acknowledged: false
    }
  ]

  // Calculate current system metrics
  const avgCpu = Math.floor(Math.random() * 20) + 45
  const avgMemory = Math.floor(Math.random() * 15) + 58
  const avgNetwork = Math.floor(Math.random() * 25) + 30

  const onlineDevices = mockDevices.filter(d => d.status === 'online').length
  const criticalAlerts = mockAlerts.filter(a => a.type === 'critical' && !a.acknowledged).length
  const warningAlerts = mockAlerts.filter(a => a.type === 'warning' && !a.acknowledged).length

  return {
    devices: mockDevices,
    metrics: {
      cpu: {
        current: avgCpu,
        trend: generateTrendData(avgCpu, 15)
      },
      memory: {
        current: avgMemory,
        trend: generateTrendData(avgMemory, 12)
      },
      network: {
        current: avgNetwork,
        trend: generateTrendData(avgNetwork, 20)
      }
    },
    alerts: mockAlerts,
    stats: {
      totalDevices: mockDevices.length,
      onlineDevices,
      criticalAlerts,
      warningAlerts
    },
    lastUpdated: now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }
}