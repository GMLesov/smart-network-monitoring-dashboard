import { useState, useEffect } from 'react'
import { generateMockData } from './utils/mockData'
import type { NetworkData } from './types'

// Enhanced Visual Dashboard - Matching Screenshots
function App() {
  const [networkData, setNetworkData] = useState<NetworkData | null>(null)
  const [loading, setLoading] = useState(true)
  const [historicalData, setHistoricalData] = useState<any[]>([])

  useEffect(() => {
    const loadData = async () => {
      try {
        await new Promise(resolve => setTimeout(resolve, 500))
        
        const data = generateMockData()
        setNetworkData(data)
        
        // Generate historical data for charts
        const timestamp = new Date().toLocaleTimeString()
        setHistoricalData(prev => {
          const newData = [...prev, {
            time: timestamp,
            cpu: data.metrics.cpu.current,
            memory: data.metrics.memory.current,
            network: data.metrics.network.current,
            timestamp: Date.now()
          }]
          return newData.slice(-20) // Keep last 20 points
        })
        
        setLoading(false)
      } catch (error) {
        console.error('Error loading data:', error)
        setLoading(false)
      }
    }

    loadData()
    const interval = setInterval(loadData, 3000)
    return () => clearInterval(interval)
  }, [])

  // Generate SVG line chart path for multiple data points
  const generateChartPath = (data: number[], width: number = 500, height: number = 160) => {
    if (data.length < 2) return ''
    
    const padding = 20
    const chartWidth = width - padding * 2
    const chartHeight = height - padding * 2
    
    const points = data.map((value, index) => {
      const x = padding + (index / (data.length - 1)) * chartWidth
      const y = height - padding - ((value / 100) * chartHeight)
      return `${x},${y}`
    })
    
    return `M ${points.join(' L ')}`
  }

  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        backgroundColor: '#0f1419',
        color: '#e5e7eb',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'system-ui, sans-serif'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '80px',
            height: '80px',
            border: '4px solid #3b82f6',
            borderTop: '4px solid transparent',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 20px'
          }}></div>
          <div style={{ fontSize: '18px' }}>Loading Network Operations Center...</div>
        </div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
        `}</style>
      </div>
    )
  }

  if (!networkData) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        backgroundColor: '#0f1419',
        color: '#ef4444',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div>❌ Failed to load network data</div>
      </div>
    )
  }

  const cpuData = historicalData.map(d => d.cpu)
  const memoryData = historicalData.map(d => d.memory)
  const networkBandwidth = historicalData.map(d => d.network)

  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#0f1419',
      color: '#e5e7eb',
      padding: '24px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>

      {/* Header - Exact Match to Screenshot */}
      <div style={{ 
        marginBottom: '32px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <h1 style={{ 
            fontSize: '32px', 
            fontWeight: 'bold', 
            margin: '0 0 4px 0',
            color: '#ffffff'
          }}>
            Network Operations Center
          </h1>
          <div style={{ 
            fontSize: '16px', 
            color: '#64748b',
            fontWeight: '400'
          }}>
            Real-time infrastructure monitoring & analytics
          </div>
        </div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          color: '#10b981',
          fontSize: '14px',
          fontWeight: '500'
        }}>
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: '#10b981',
            animation: 'pulse 2s infinite'
          }}></div>
          Live Monitoring
        </div>
      </div>

      {/* Main Metrics Cards - Exactly like Screenshots */}
      <div style={{ 
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '20px',
        marginBottom: '32px'
      }}>
        {/* Average CPU Usage */}
        <div style={{
          backgroundColor: '#1a1f25',
          borderRadius: '8px',
          padding: '20px',
          border: '1px solid #2a3441'
        }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            marginBottom: '8px'
          }}>
            <span style={{ color: '#64748b', fontSize: '14px' }}>Average CPU Usage</span>
            <div style={{ color: '#10b981', fontSize: '16px' }}>📈</div>
          </div>
          <div style={{ 
            fontSize: '36px', 
            fontWeight: 'bold', 
            color: '#10b981',
            marginBottom: '4px'
          }}>
            {networkData.metrics.cpu.current}%
          </div>
          <div style={{ color: '#10b981', fontSize: '14px' }}>
            +2.3%
          </div>
        </div>

        {/* Average Memory */}
        <div style={{
          backgroundColor: '#1a1f25',
          borderRadius: '8px',
          padding: '20px',
          border: '1px solid #2a3441'
        }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            marginBottom: '8px'
          }}>
            <span style={{ color: '#64748b', fontSize: '14px' }}>Average Memory</span>
            <div style={{ color: '#10b981', fontSize: '16px' }}>💾</div>
          </div>
          <div style={{ 
            fontSize: '36px', 
            fontWeight: 'bold', 
            color: '#10b981',
            marginBottom: '4px'
          }}>
            {networkData.metrics.memory.current}%
          </div>
          <div style={{ color: '#ef4444', fontSize: '14px' }}>
            -1.1%
          </div>
        </div>

        {/* Network Health */}
        <div style={{
          backgroundColor: '#1a1f25',
          borderRadius: '8px',
          padding: '20px',
          border: '1px solid #2a3441'
        }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            marginBottom: '8px'
          }}>
            <span style={{ color: '#64748b', fontSize: '14px' }}>Network Health</span>
            <div style={{ color: '#f59e0b', fontSize: '16px' }}>📶</div>
          </div>
          <div style={{ 
            fontSize: '36px', 
            fontWeight: 'bold', 
            color: '#f59e0b',
            marginBottom: '4px'
          }}>
            66.7%
          </div>
          <div style={{ color: '#64748b', fontSize: '14px' }}>
            4/6
          </div>
        </div>

        {/* Active Devices */}
        <div style={{
          backgroundColor: '#1a1f25',
          borderRadius: '8px',
          padding: '20px',
          border: '1px solid #2a3441'
        }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            marginBottom: '8px'
          }}>
            <span style={{ color: '#64748b', fontSize: '14px' }}>Active Devices</span>
            <div style={{ color: '#10b981', fontSize: '16px' }}>🖥️</div>
          </div>
          <div style={{ 
            fontSize: '36px', 
            fontWeight: 'bold', 
            color: '#10b981',
            marginBottom: '4px'
          }}>
            {networkData.devices.filter(d => d.status === 'online').length}
          </div>
          <div style={{ color: '#64748b', fontSize: '14px' }}>
            {networkData.devices.length} total
          </div>
        </div>
      </div>

      {/* Chart Sections - Like Screenshots */}
      <div style={{ 
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '20px',
        marginBottom: '32px'
      }}>
        {/* System Performance Chart */}
        <div style={{
          backgroundColor: '#1a1f25',
          borderRadius: '8px',
          padding: '20px',
          border: '1px solid #2a3441'
        }}>
          <h3 style={{ 
            margin: '0 0 20px 0', 
            fontSize: '18px', 
            fontWeight: '600',
            color: '#ffffff'
          }}>
            System Performance (Last 20 min)
          </h3>
          
          <div style={{ position: 'relative' }}>
            <svg width="100%" height="200" viewBox="0 0 500 200">
              {/* Grid lines */}
              {[0, 20, 40, 60, 80].map(y => (
                <line 
                  key={y}
                  x1="40" 
                  y1={180 - (y * 1.75)} 
                  x2="480" 
                  y2={180 - (y * 1.75)} 
                  stroke="#2a3441" 
                  strokeWidth="1"
                />
              ))}
              
              {/* Y-axis labels */}
              {[0, 20, 40, 60, 80].map(y => (
                <text 
                  key={y}
                  x="30" 
                  y={185 - (y * 1.75)} 
                  fill="#64748b" 
                  fontSize="12"
                  textAnchor="end"
                >
                  {y}
                </text>
              ))}
              
              {/* X-axis time labels */}
              {historicalData.slice(-7).map((d, i) => (
                <text 
                  key={i}
                  x={40 + (i * 73)} 
                  y="195" 
                  fill="#64748b" 
                  fontSize="10"
                  textAnchor="middle"
                >
                  {d.time}
                </text>
              ))}
              
              {/* CPU Line */}
              {cpuData.length > 1 && (
                <path
                  d={generateChartPath(cpuData.slice(-7), 440, 140)}
                  fill="none"
                  stroke="#06b6d4"
                  strokeWidth="2"
                  transform="translate(40, 20)"
                />
              )}
              
              {/* Memory Line */}
              {memoryData.length > 1 && (
                <path
                  d={generateChartPath(memoryData.slice(-7), 440, 140)}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2"
                  transform="translate(40, 20)"
                />
              )}
            </svg>
            
            {/* Legend */}
            <div style={{ 
              position: 'absolute',
              bottom: '30px',
              left: '40px',
              display: 'flex',
              gap: '20px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ 
                  width: '16px', 
                  height: '2px', 
                  backgroundColor: '#06b6d4' 
                }}></div>
                <span style={{ color: '#06b6d4', fontSize: '12px' }}>CPU %</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ 
                  width: '16px', 
                  height: '2px', 
                  backgroundColor: '#10b981' 
                }}></div>
                <span style={{ color: '#10b981', fontSize: '12px' }}>Memory %</span>
              </div>
            </div>
          </div>
        </div>

        {/* Network Bandwidth Chart */}
        <div style={{
          backgroundColor: '#1a1f25',
          borderRadius: '8px',
          padding: '20px',
          border: '1px solid #2a3441'
        }}>
          <h3 style={{ 
            margin: '0 0 20px 0', 
            fontSize: '18px', 
            fontWeight: '600',
            color: '#ffffff'
          }}>
            Network Bandwidth
          </h3>
          
          <div style={{ position: 'relative' }}>
            <svg width="100%" height="200" viewBox="0 0 500 200">
              {/* Grid lines */}
              {[0, 20, 40, 60, 80].map(y => (
                <line 
                  key={y}
                  x1="40" 
                  y1={180 - (y * 1.75)} 
                  x2="480" 
                  y2={180 - (y * 1.75)} 
                  stroke="#2a3441" 
                  strokeWidth="1"
                />
              ))}
              
              {/* Y-axis labels */}
              {[0, 20, 40, 60, 80].map(y => (
                <text 
                  key={y}
                  x="30" 
                  y={185 - (y * 1.75)} 
                  fill="#64748b" 
                  fontSize="12"
                  textAnchor="end"
                >
                  {y}
                </text>
              ))}
              
              {/* X-axis time labels */}
              {historicalData.slice(-7).map((d, i) => (
                <text 
                  key={i}
                  x={40 + (i * 73)} 
                  y="195" 
                  fill="#64748b" 
                  fontSize="10"
                  textAnchor="middle"
                >
                  {d.time}
                </text>
              ))}
              
              {/* Bandwidth Line */}
              {networkBandwidth.length > 1 && (
                <path
                  d={generateChartPath(networkBandwidth.slice(-7), 440, 140)}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="2"
                  transform="translate(40, 20)"
                />
              )}
            </svg>
            
            {/* Legend */}
            <div style={{ 
              position: 'absolute',
              bottom: '30px',
              left: '40px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ 
                  width: '16px', 
                  height: '2px', 
                  backgroundColor: '#f59e0b' 
                }}></div>
                <span style={{ color: '#f59e0b', fontSize: '12px' }}>Bandwidth (Mbps)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Infrastructure Devices & Alerts - Like Screenshots */}
      <div style={{ 
        display: 'grid',
        gridTemplateColumns: '2fr 1fr',
        gap: '20px'
      }}>
        {/* Infrastructure Devices */}
        <div style={{
          backgroundColor: '#1a1f25',
          borderRadius: '8px',
          padding: '20px',
          border: '1px solid #2a3441'
        }}>
          <h3 style={{ 
            margin: '0 0 20px 0', 
            fontSize: '18px', 
            fontWeight: '600',
            color: '#ffffff'
          }}>
            Infrastructure Devices
          </h3>
          
          <div style={{ 
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '16px'
          }}>
            {networkData.devices.slice(0, 6).map((device) => (
              <div key={device.id} style={{
                backgroundColor: '#0f1419',
                borderRadius: '8px',
                padding: '16px',
                border: '1px solid #2a3441'
              }}>
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  marginBottom: '12px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ color: '#06b6d4', fontSize: '16px' }}>
                      {device.type === 'server' ? '🖥️' : device.type === 'router' ? '📡' : '🔗'}
                    </div>
                    <span style={{ color: '#ffffff', fontWeight: '500' }}>
                      {device.name}
                    </span>
                  </div>
                  <div style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: device.status === 'online' ? '#10b981' : 
                                   device.status === 'warning' ? '#f59e0b' : '#ef4444'
                  }}></div>
                </div>
                
                <div style={{ color: '#64748b', fontSize: '12px', marginBottom: '8px' }}>
                  {device.ip}
                </div>
                
                <div style={{ marginBottom: '8px' }}>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between',
                    marginBottom: '4px'
                  }}>
                    <span style={{ color: '#64748b', fontSize: '12px' }}>CPU</span>
                    <span style={{ color: '#ffffff', fontSize: '12px' }}>
                      {device.cpu}%
                    </span>
                  </div>
                  <div style={{
                    height: '4px',
                    backgroundColor: '#2a3441',
                    borderRadius: '2px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: `${device.cpu}%`,
                      height: '100%',
                      backgroundColor: device.cpu > 80 ? '#ef4444' : 
                                     device.cpu > 60 ? '#f59e0b' : '#10b981',
                      transition: 'width 0.3s ease'
                    }}></div>
                  </div>
                </div>
                
                <div style={{ marginBottom: '8px' }}>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between',
                    marginBottom: '4px'
                  }}>
                    <span style={{ color: '#64748b', fontSize: '12px' }}>Memory</span>
                    <span style={{ color: '#ffffff', fontSize: '12px' }}>
                      {device.memory}%
                    </span>
                  </div>
                  <div style={{
                    height: '4px',
                    backgroundColor: '#2a3441',
                    borderRadius: '2px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: `${device.memory}%`,
                      height: '100%',
                      backgroundColor: device.memory > 80 ? '#ef4444' : 
                                     device.memory > 60 ? '#f59e0b' : '#10b981',
                      transition: 'width 0.3s ease'
                    }}></div>
                  </div>
                </div>
                
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between',
                  fontSize: '12px',
                  color: '#64748b'
                }}>
                  <span>Uptime</span>
                  <span>{device.uptime}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Alerts */}
        <div style={{
          backgroundColor: '#1a1f25',
          borderRadius: '8px',
          padding: '20px',
          border: '1px solid #2a3441'
        }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px'
          }}>
            <h3 style={{ 
              margin: '0', 
              fontSize: '18px', 
              fontWeight: '600',
              color: '#ffffff'
            }}>
              Recent Alerts
            </h3>
            <span style={{ 
              color: '#64748b', 
              fontSize: '14px'
            }}>
              3 Active
            </span>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* Critical Alert */}
            <div style={{
              backgroundColor: '#1a0f0f',
              border: '1px solid #ef4444',
              borderRadius: '8px',
              padding: '12px'
            }}>
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between',
                marginBottom: '4px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ color: '#ef4444', fontSize: '14px' }}>⚠️</div>
                  <span style={{ color: '#ef4444', fontSize: '14px', fontWeight: '500' }}>
                    High CPU usage detected
                  </span>
                </div>
                <button style={{
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: '#64748b',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}>✕</button>
              </div>
              <div style={{ color: '#64748b', fontSize: '12px' }}>
                Server-01 • 2 min ago
              </div>
            </div>

            {/* Warning Alert */}
            <div style={{
              backgroundColor: '#1a1a0f',
              border: '1px solid #f59e0b',
              borderRadius: '8px',
              padding: '12px'
            }}>
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between',
                marginBottom: '4px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ color: '#f59e0b', fontSize: '14px' }}>⚠️</div>
                  <span style={{ color: '#f59e0b', fontSize: '14px', fontWeight: '500' }}>
                    Memory threshold exceeded
                  </span>
                </div>
                <button style={{
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: '#64748b',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}>✕</button>
              </div>
              <div style={{ color: '#64748b', fontSize: '12px' }}>
                Router-Main • 5 min ago
              </div>
            </div>

            {/* Info Alert */}
            <div style={{
              backgroundColor: '#0f1a1a',
              border: '1px solid #06b6d4',
              borderRadius: '8px',
              padding: '12px'
            }}>
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between',
                marginBottom: '4px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ color: '#06b6d4', fontSize: '14px' }}>ℹ️</div>
                  <span style={{ color: '#06b6d4', fontSize: '14px', fontWeight: '500' }}>
                    Scheduled maintenance completed
                  </span>
                </div>
                <button style={{
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: '#64748b',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}>✕</button>
              </div>
              <div style={{ color: '#64748b', fontSize: '12px' }}>
                Switch-Core • 10 min ago
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App