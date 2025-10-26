import { LucideIcon } from 'lucide-react'
import { cn, getStatusColor } from '../../utils'
import type { MetricData } from '../../types'

interface MetricCardProps {
  title: string
  value: number
  unit: string
  icon: LucideIcon
  trend: MetricData[]
  status: 'online' | 'warning' | 'critical' | 'offline'
}

const MetricCard = ({ title, value, unit, icon: Icon, trend, status }: MetricCardProps) => {
  const isIncreasing = trend.length > 1 && trend[trend.length - 1].value > trend[trend.length - 2].value
  
  return (
    <div className="metric-card animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={cn("p-2 rounded-lg", 
            status === 'critical' ? 'bg-status-critical/20' :
            status === 'warning' ? 'bg-status-warning/20' :
            'bg-status-online/20'
          )}>
            <Icon className={cn("h-5 w-5", getStatusColor(status))} />
          </div>
          <div>
            <h3 className="text-sm font-medium text-noc-text-muted">{title}</h3>
          </div>
        </div>
        <div className={cn("w-3 h-3 rounded-full status-indicator", 
          status === 'online' && 'status-online',
          status === 'warning' && 'status-warning',
          status === 'critical' && 'status-critical',
          status === 'offline' && 'status-offline'
        )} />
      </div>
      
      <div className="flex items-baseline space-x-2 mb-3">
        <span className="text-2xl font-bold text-noc-text">
          {value}
        </span>
        <span className="text-sm text-noc-text-muted">{unit}</span>
        {trend.length > 1 && (
          <span className={cn(
            "text-xs px-2 py-1 rounded-full",
            isIncreasing ? "text-red-400 bg-red-400/10" : "text-green-400 bg-green-400/10"
          )}>
            {isIncreasing ? "↗" : "↘"}
          </span>
        )}
      </div>

      {/* Mini trend chart */}
      {trend.length > 0 && (
        <div className="h-12 flex items-end space-x-1">
          {trend.slice(-8).map((point, index) => (
            <div
              key={index}
              className={cn(
                "flex-1 rounded-t transition-all duration-300",
                status === 'critical' ? 'bg-status-critical/60' :
                status === 'warning' ? 'bg-status-warning/60' :
                'bg-status-online/60'
              )}
              style={{ height: `${(point.value / 100) * 100}%` }}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default MetricCard