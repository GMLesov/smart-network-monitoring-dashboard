import { Server, Router, Network } from 'lucide-react'
import { cn, getStatusColor, getStatusBgColor } from '../../utils'
import type { Device } from '../../types'

interface DeviceGridProps {
  devices: Device[]
}

const DeviceGrid = ({ devices }: DeviceGridProps) => {
  const getDeviceIcon = (type: Device['type']) => {
    switch (type) {
      case 'server':
        return Server
      case 'router':
        return Router
      case 'switch':
        return Network
      default:
        return Server
    }
  }

  return (
    <div className="card animate-slide-up">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-noc-text">Device Status</h2>
        <span className="text-sm text-noc-text-muted">
          {devices.filter(d => d.status === 'online').length} of {devices.length} online
        </span>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {devices.map((device) => {
          const Icon = getDeviceIcon(device.type)
          
          return (
            <div
              key={device.id}
              className="bg-noc-surface/50 border border-noc-border rounded-lg p-4 hover:bg-noc-surface/80 transition-colors duration-200"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className={cn("p-2 rounded-lg", 
                    device.status === 'critical' ? 'bg-status-critical/20' :
                    device.status === 'warning' ? 'bg-status-warning/20' :
                    device.status === 'offline' ? 'bg-status-offline/20' :
                    'bg-status-online/20'
                  )}>
                    <Icon className={cn("h-4 w-4", getStatusColor(device.status))} />
                  </div>
                  <div>
                    <h3 className="font-medium text-noc-text">{device.name}</h3>
                    <p className="text-xs text-noc-text-muted">{device.ip}</p>
                  </div>
                </div>
                <div className={cn("w-3 h-3 rounded-full", getStatusBgColor(device.status), 
                  device.status !== 'offline' && 'animate-pulse-slow'
                )} />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-noc-text-muted">CPU</span>
                  <span className={cn("text-xs font-medium",
                    device.cpu > 80 ? 'text-status-critical' :
                    device.cpu > 60 ? 'text-status-warning' :
                    'text-noc-text'
                  )}>
                    {device.cpu}%
                  </span>
                </div>
                <div className="w-full bg-noc-border rounded-full h-1.5">
                  <div 
                    className={cn("h-1.5 rounded-full transition-all duration-300",
                      device.cpu > 80 ? 'bg-status-critical' :
                      device.cpu > 60 ? 'bg-status-warning' :
                      'bg-status-online'
                    )}
                    style={{ width: `${device.status === 'offline' ? 0 : device.cpu}%` }}
                  />
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-xs text-noc-text-muted">Memory</span>
                  <span className={cn("text-xs font-medium",
                    device.memory > 85 ? 'text-status-critical' :
                    device.memory > 70 ? 'text-status-warning' :
                    'text-noc-text'
                  )}>
                    {device.memory}%
                  </span>
                </div>
                <div className="w-full bg-noc-border rounded-full h-1.5">
                  <div 
                    className={cn("h-1.5 rounded-full transition-all duration-300",
                      device.memory > 85 ? 'bg-status-critical' :
                      device.memory > 70 ? 'bg-status-warning' :
                      'bg-status-online'
                    )}
                    style={{ width: `${device.status === 'offline' ? 0 : device.memory}%` }}
                  />
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-noc-border">
                <div className="flex justify-between text-xs text-noc-text-muted">
                  <span>Uptime: {device.uptime}</span>
                  <span>{device.lastSeen}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default DeviceGrid