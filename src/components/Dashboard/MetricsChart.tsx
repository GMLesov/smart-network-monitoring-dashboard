import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import type { SystemMetrics } from '../../types'

interface MetricsChartProps {
  data: SystemMetrics
}

const MetricsChart = ({ data }: MetricsChartProps) => {
  // Combine all metrics into a single dataset
  const chartData = data.cpu.trend.map((cpuPoint, index) => ({
    time: cpuPoint.timestamp,
    CPU: cpuPoint.value,
    Memory: data.memory.trend[index]?.value || 0,
    Network: data.network.trend[index]?.value || 0,
  }))

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-noc-surface border border-noc-border rounded-lg p-3 shadow-lg">
          <p className="text-noc-text font-medium">{`Time: ${label}`}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {`${entry.dataKey}: ${entry.value}%`}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  return (
    <div className="card animate-slide-up">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-noc-text">System Metrics Trending</h2>
        <div className="flex items-center space-x-4 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-blue-400 rounded-full"></div>
            <span className="text-noc-text-muted">CPU</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-400 rounded-full"></div>
            <span className="text-noc-text-muted">Memory</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-purple-400 rounded-full"></div>
            <span className="text-noc-text-muted">Network</span>
          </div>
        </div>
      </div>
      
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a3441" />
            <XAxis 
              dataKey="time" 
              stroke="#9ca3af"
              fontSize={12}
              tickFormatter={(value) => value.split(':').slice(0, 2).join(':')}
            />
            <YAxis 
              stroke="#9ca3af"
              fontSize={12}
              domain={[0, 100]}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line 
              type="monotone" 
              dataKey="CPU" 
              stroke="#60a5fa" 
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, stroke: '#60a5fa', strokeWidth: 2 }}
            />
            <Line 
              type="monotone" 
              dataKey="Memory" 
              stroke="#34d399" 
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, stroke: '#34d399', strokeWidth: 2 }}
            />
            <Line 
              type="monotone" 
              dataKey="Network" 
              stroke="#a78bfa" 
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, stroke: '#a78bfa', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default MetricsChart