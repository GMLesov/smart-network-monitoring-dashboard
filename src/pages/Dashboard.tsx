import { Activity, Server, Wifi, AlertTriangle } from 'lucide-react'
import type { NetworkData } from '../types'
import Header from '../components/Layout/Header'
import MetricCard from '../components/Dashboard/MetricCard.tsx'
import DeviceGrid from '../components/Dashboard/DeviceGrid.tsx'
import MetricsChart from '../components/Dashboard/MetricsChart.tsx'
import AlertsPanel from '../components/Dashboard/AlertsPanel.tsx'

interface DashboardProps {
  data: NetworkData
}

const Dashboard = ({ data }: DashboardProps) => {
  return (
    <div className="min-h-screen bg-noc-bg p-6">
      {/* Header */}
      <Header lastUpdated={data.lastUpdated} />

      {/* Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <MetricCard
          title="CPU Usage"
          value={data.metrics.cpu.current}
          unit="%"
          icon={Activity}
          trend={data.metrics.cpu.trend}
          status={data.metrics.cpu.current > 80 ? 'critical' : data.metrics.cpu.current > 60 ? 'warning' : 'online'}
        />
        <MetricCard
          title="Memory Usage"
          value={data.metrics.memory.current}
          unit="%"
          icon={Server}
          trend={data.metrics.memory.trend}
          status={data.metrics.memory.current > 85 ? 'critical' : data.metrics.memory.current > 70 ? 'warning' : 'online'}
        />
        <MetricCard
          title="Network Load"
          value={data.metrics.network.current}
          unit="%"
          icon={Wifi}
          trend={data.metrics.network.trend}
          status={data.metrics.network.current > 90 ? 'critical' : data.metrics.network.current > 75 ? 'warning' : 'online'}
        />
        <MetricCard
          title="Active Alerts"
          value={data.stats.criticalAlerts + data.stats.warningAlerts}
          unit="alerts"
          icon={AlertTriangle}
          trend={[]}
          status={data.stats.criticalAlerts > 0 ? 'critical' : data.stats.warningAlerts > 0 ? 'warning' : 'online'}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Charts Section */}
        <div className="lg:col-span-2 space-y-6">
          <MetricsChart data={data.metrics} />
          <DeviceGrid devices={data.devices} />
        </div>

        {/* Alerts Panel */}
        <div className="lg:col-span-1">
          <AlertsPanel alerts={data.alerts} />
        </div>
      </div>
    </div>
  )
}

export default Dashboard