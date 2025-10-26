import { AlertTriangle, CheckCircle, Clock, X } from 'lucide-react'
import { cn } from '../../utils'
import type { Alert } from '../../types'

interface AlertsPanelProps {
  alerts: Alert[]
}

const AlertsPanel = ({ alerts }: AlertsPanelProps) => {
  const getAlertIcon = (type: Alert['type']) => {
    switch (type) {
      case 'critical':
        return AlertTriangle
      case 'warning':
        return Clock
      case 'info':
        return CheckCircle
      default:
        return AlertTriangle
    }
  }

  const getAlertColor = (type: Alert['type']) => {
    switch (type) {
      case 'critical':
        return 'text-status-critical border-status-critical/20 bg-status-critical/10'
      case 'warning':
        return 'text-status-warning border-status-warning/20 bg-status-warning/10'
      case 'info':
        return 'text-blue-400 border-blue-400/20 bg-blue-400/10'
      default:
        return 'text-noc-text-muted border-noc-border bg-noc-surface/50'
    }
  }

  const activeAlerts = alerts.filter(alert => !alert.acknowledged)
  const acknowledgedAlerts = alerts.filter(alert => alert.acknowledged)

  return (
    <div className="card animate-slide-up h-fit">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-noc-text">Active Alerts</h2>
        <div className="flex items-center space-x-2">
          <span className="bg-status-critical text-white text-xs px-2 py-1 rounded-full">
            {activeAlerts.filter(a => a.type === 'critical').length}
          </span>
          <span className="bg-status-warning text-white text-xs px-2 py-1 rounded-full">
            {activeAlerts.filter(a => a.type === 'warning').length}
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {activeAlerts.length === 0 ? (
          <div className="text-center py-8">
            <CheckCircle className="h-12 w-12 text-status-online mx-auto mb-3" />
            <p className="text-noc-text-muted">No active alerts</p>
            <p className="text-sm text-noc-text-muted">All systems are operating normally</p>
          </div>
        ) : (
          <>
            {activeAlerts.map((alert) => {
              const Icon = getAlertIcon(alert.type)
              
              return (
                <div
                  key={alert.id}
                  className={cn(
                    "border rounded-lg p-4 transition-all duration-200 hover:scale-105",
                    getAlertColor(alert.type)
                  )}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <Icon className="h-5 w-5 mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          <h3 className="font-medium text-sm">{alert.device}</h3>
                          <span className={cn(
                            "text-xs px-2 py-0.5 rounded-full font-medium",
                            alert.type === 'critical' ? 'bg-status-critical text-white' :
                            alert.type === 'warning' ? 'bg-status-warning text-white' :
                            'bg-blue-400 text-white'
                          )}>
                            {alert.type.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-sm text-current mb-2">{alert.message}</p>
                        <p className="text-xs opacity-75">{alert.timestamp}</p>
                      </div>
                    </div>
                    <button
                      className="p-1 hover:bg-current hover:bg-opacity-20 rounded-full transition-colors"
                      title="Acknowledge alert"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )
            })}
          </>
        )}

        {acknowledgedAlerts.length > 0 && (
          <div className="mt-6 pt-4 border-t border-noc-border">
            <h3 className="text-sm font-medium text-noc-text-muted mb-3">
              Recent Acknowledged ({acknowledgedAlerts.length})
            </h3>
            <div className="space-y-2">
              {acknowledgedAlerts.slice(0, 3).map((alert) => {
                const Icon = getAlertIcon(alert.type)
                
                return (
                  <div
                    key={alert.id}
                    className="flex items-center space-x-3 p-2 bg-noc-surface/30 rounded opacity-60"
                  >
                    <Icon className="h-4 w-4 text-noc-text-muted" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-noc-text-muted truncate">
                        {alert.device}: {alert.message}
                      </p>
                    </div>
                    <CheckCircle className="h-4 w-4 text-status-online" />
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AlertsPanel