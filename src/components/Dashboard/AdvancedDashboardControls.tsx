import React, { useState, useEffect } from 'react';

interface DashboardLayout {
  id: string;
  name: string;
  components: {
    id: string;
    type: 'metrics' | 'devices' | 'alerts' | 'charts' | 'logs';
    position: { x: number; y: number; w: number; h: number };
    config: any;
  }[];
}

interface DashboardControlsProps {
  onFilterChange: (filters: any) => void;
  onLayoutChange: (layout: DashboardLayout) => void;
  onExportData: (format: 'csv' | 'json' | 'pdf') => void;
  currentFilters: any;
  currentLayout: DashboardLayout;
}

const AdvancedDashboardControls: React.FC<DashboardControlsProps> = ({
  onFilterChange,
  onLayoutChange,
  onExportData,
  currentFilters,
  currentLayout
}) => {
  const [showControls, setShowControls] = useState(false);
  const [activeTab, setActiveTab] = useState<'filters' | 'layout' | 'export'>('filters');
  const [searchTerm, setSearchTerm] = useState(currentFilters.search || '');
  const [dateRange, setDateRange] = useState(currentFilters.dateRange || 'last24h');
  const [deviceTypes, setDeviceTypes] = useState(currentFilters.deviceTypes || []);
  const [alertLevels, setAlertLevels] = useState(currentFilters.alertLevels || []);
  const [customLayouts, setCustomLayouts] = useState<DashboardLayout[]>([]);
  const [showLayoutEditor, setShowLayoutEditor] = useState(false);

  const deviceTypeOptions = [
    { value: 'server', label: '🖥️ Servers', icon: '🖥️' },
    { value: 'router', label: '📡 Routers', icon: '📡' },
    { value: 'switch', label: '🔀 Switches', icon: '🔀' },
    { value: 'firewall', label: '🛡️ Firewalls', icon: '🛡️' },
    { value: 'workstation', label: '💻 Workstations', icon: '💻' }
  ];

  const alertLevelOptions = [
    { value: 'critical', label: '🔴 Critical', color: '#ef4444' },
    { value: 'warning', label: '🟡 Warning', color: '#f59e0b' },
    { value: 'info', label: '🔵 Info', color: '#3b82f6' }
  ];

  const dateRangeOptions = [
    { value: 'last1h', label: 'Last Hour' },
    { value: 'last6h', label: 'Last 6 Hours' },
    { value: 'last24h', label: 'Last 24 Hours' },
    { value: 'last7d', label: 'Last 7 Days' },
    { value: 'last30d', label: 'Last 30 Days' },
    { value: 'custom', label: 'Custom Range' }
  ];

  const defaultLayouts: DashboardLayout[] = [
    {
      id: 'default',
      name: 'Default Dashboard',
      components: [
        { id: 'metrics', type: 'metrics', position: { x: 0, y: 0, w: 12, h: 2 }, config: {} },
        { id: 'devices', type: 'devices', position: { x: 0, y: 2, w: 8, h: 4 }, config: {} },
        { id: 'alerts', type: 'alerts', position: { x: 8, y: 2, w: 4, h: 4 }, config: {} }
      ]
    },
    {
      id: 'monitoring',
      name: 'Monitoring Focus',
      components: [
        { id: 'charts', type: 'charts', position: { x: 0, y: 0, w: 8, h: 3 }, config: {} },
        { id: 'metrics', type: 'metrics', position: { x: 8, y: 0, w: 4, h: 3 }, config: {} },
        { id: 'devices', type: 'devices', position: { x: 0, y: 3, w: 12, h: 3 }, config: {} }
      ]
    },
    {
      id: 'alerts',
      name: 'Alert Management',
      components: [
        { id: 'alerts', type: 'alerts', position: { x: 0, y: 0, w: 6, h: 4 }, config: {} },
        { id: 'logs', type: 'logs', position: { x: 6, y: 0, w: 6, h: 4 }, config: {} },
        { id: 'metrics', type: 'metrics', position: { x: 0, y: 4, w: 12, h: 2 }, config: {} }
      ]
    }
  ];

  useEffect(() => {
    const saved = localStorage.getItem('custom-layouts');
    if (saved) {
      setCustomLayouts(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    const filters = {
      search: searchTerm,
      dateRange,
      deviceTypes,
      alertLevels
    };
    onFilterChange(filters);
  }, [searchTerm, dateRange, deviceTypes, alertLevels, onFilterChange]);

  const handleDeviceTypeToggle = (type: string) => {
    setDeviceTypes((prev: string[]) => 
      prev.includes(type) 
        ? prev.filter((t: string) => t !== type)
        : [...prev, type]
    );
  };

  const handleAlertLevelToggle = (level: string) => {
    setAlertLevels((prev: string[]) => 
      prev.includes(level) 
        ? prev.filter((l: string) => l !== level)
        : [...prev, level]
    );
  };

  const handleLayoutSelect = (layout: DashboardLayout) => {
    onLayoutChange(layout);
    setShowControls(false);
  };

  const clearAllFilters = () => {
    setSearchTerm('');
    setDateRange('last24h');
    setDeviceTypes([]);
    setAlertLevels([]);
  };

  return (
    <>
      {/* Control Toggle Button */}
      <button
        onClick={() => setShowControls(!showControls)}
        style={{
          position: 'fixed',
          top: '20px',
          left: '20px',
          backgroundColor: '#3b82f6',
          color: 'white',
          border: 'none',
          borderRadius: '50%',
          width: '48px',
          height: '48px',
          fontSize: '18px',
          cursor: 'pointer',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
        }}
        title="Dashboard Controls"
      >
        ⚙️
      </button>

      {/* Controls Panel */}
      {showControls && (
        <div style={{
          position: 'fixed',
          top: '80px',
          left: '20px',
          width: '360px',
          backgroundColor: '#1a1f25',
          border: '1px solid #2a3441',
          borderRadius: '8px',
          padding: '20px',
          zIndex: 999,
          color: '#e5e7eb',
          maxHeight: 'calc(100vh - 120px)',
          overflow: 'auto',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
        }}>
          {/* Header */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px'
          }}>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold' }}>
              🎛️ Dashboard Controls
            </h3>
            <button
              onClick={() => setShowControls(false)}
              style={{
                backgroundColor: 'transparent',
                border: 'none',
                color: '#9ca3af',
                fontSize: '18px',
                cursor: 'pointer'
              }}
            >
              ✕
            </button>
          </div>

          {/* Tabs */}
          <div style={{
            display: 'flex',
            borderBottom: '1px solid #374151',
            marginBottom: '20px'
          }}>
            {(['filters', 'layout', 'export'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: activeTab === tab ? '#3b82f6' : '#9ca3af',
                  borderBottom: `2px solid ${activeTab === tab ? '#3b82f6' : 'transparent'}`,
                  cursor: 'pointer',
                  fontSize: '14px',
                  textTransform: 'capitalize'
                }}
              >
                {tab === 'filters' && '🔍'} {tab === 'layout' && '📐'} {tab === 'export' && '📤'} {tab}
              </button>
            ))}
          </div>

          {/* Filters Tab */}
          {activeTab === 'filters' && (
            <div style={{ display: 'grid', gap: '16px' }}>
              {/* Search */}
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', color: '#9ca3af' }}>
                  🔍 Search
                </label>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search devices, IPs, alerts..."
                  style={{
                    width: '100%',
                    backgroundColor: '#0f1419',
                    border: '1px solid #374151',
                    borderRadius: '6px',
                    padding: '8px 12px',
                    color: '#e5e7eb',
                    fontSize: '14px'
                  }}
                />
              </div>

              {/* Date Range */}
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', color: '#9ca3af' }}>
                  📅 Time Range
                </label>
                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  style={{
                    width: '100%',
                    backgroundColor: '#0f1419',
                    border: '1px solid #374151',
                    borderRadius: '6px',
                    padding: '8px 12px',
                    color: '#e5e7eb',
                    fontSize: '14px'
                  }}
                >
                  {dateRangeOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Device Types */}
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: '#9ca3af' }}>
                  🖥️ Device Types
                </label>
                <div style={{ display: 'grid', gap: '6px' }}>
                  {deviceTypeOptions.map(option => (
                    <label key={option.value} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '6px 8px',
                      backgroundColor: deviceTypes.includes(option.value) ? '#3b82f620' : 'transparent',
                      border: '1px solid #374151',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '14px'
                    }}>
                      <input
                        type="checkbox"
                        checked={deviceTypes.includes(option.value)}
                        onChange={() => handleDeviceTypeToggle(option.value)}
                        style={{ margin: 0 }}
                      />
                      <span>{option.icon}</span>
                      <span>{option.label.split(' ')[1]}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Alert Levels */}
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: '#9ca3af' }}>
                  🚨 Alert Levels
                </label>
                <div style={{ display: 'grid', gap: '6px' }}>
                  {alertLevelOptions.map(option => (
                    <label key={option.value} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '6px 8px',
                      backgroundColor: alertLevels.includes(option.value) ? `${option.color}20` : 'transparent',
                      border: '1px solid #374151',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '14px'
                    }}>
                      <input
                        type="checkbox"
                        checked={alertLevels.includes(option.value)}
                        onChange={() => handleAlertLevelToggle(option.value)}
                        style={{ margin: 0 }}
                      />
                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Clear Filters */}
              <button
                onClick={clearAllFilters}
                style={{
                  backgroundColor: '#6b7280',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '8px 12px',
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                🗑️ Clear All Filters
              </button>
            </div>
          )}

          {/* Layout Tab */}
          {activeTab === 'layout' && (
            <div style={{ display: 'grid', gap: '12px' }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <h4 style={{ margin: 0, fontSize: '16px' }}>Dashboard Layouts</h4>
                <button
                  onClick={() => setShowLayoutEditor(true)}
                  style={{
                    backgroundColor: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '4px 8px',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  ✨ Custom
                </button>
              </div>

              {/* Default Layouts */}
              {defaultLayouts.map(layout => (
                <div key={layout.id} style={{
                  backgroundColor: currentLayout.id === layout.id ? '#3b82f620' : '#0f1419',
                  border: '1px solid #374151',
                  borderRadius: '6px',
                  padding: '12px',
                  cursor: 'pointer'
                }} onClick={() => handleLayoutSelect(layout)}>
                  <div style={{ 
                    fontWeight: '600', 
                    marginBottom: '4px',
                    color: currentLayout.id === layout.id ? '#3b82f6' : '#e5e7eb'
                  }}>
                    {layout.name}
                  </div>
                  <div style={{ fontSize: '12px', color: '#9ca3af' }}>
                    {layout.components.length} components
                  </div>
                </div>
              ))}

              {/* Custom Layouts */}
              {customLayouts.map(layout => (
                <div key={layout.id} style={{
                  backgroundColor: currentLayout.id === layout.id ? '#3b82f620' : '#0f1419',
                  border: '1px solid #374151',
                  borderRadius: '6px',
                  padding: '12px',
                  cursor: 'pointer'
                }} onClick={() => handleLayoutSelect(layout)}>
                  <div style={{ 
                    fontWeight: '600', 
                    marginBottom: '4px',
                    color: currentLayout.id === layout.id ? '#3b82f6' : '#e5e7eb'
                  }}>
                    ⭐ {layout.name}
                  </div>
                  <div style={{ fontSize: '12px', color: '#9ca3af' }}>
                    Custom • {layout.components.length} components
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Export Tab */}
          {activeTab === 'export' && (
            <div style={{ display: 'grid', gap: '12px' }}>
              <h4 style={{ margin: 0, fontSize: '16px' }}>Export Dashboard Data</h4>
              
              <div style={{ display: 'grid', gap: '8px' }}>
                <button
                  onClick={() => onExportData('csv')}
                  style={{
                    backgroundColor: '#10b981',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '12px',
                    fontSize: '14px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  📊 Export as CSV
                </button>
                
                <button
                  onClick={() => onExportData('json')}
                  style={{
                    backgroundColor: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '12px',
                    fontSize: '14px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  📋 Export as JSON
                </button>
                
                <button
                  onClick={() => onExportData('pdf')}
                  style={{
                    backgroundColor: '#ef4444',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '12px',
                    fontSize: '14px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  📄 Export as PDF Report
                </button>
              </div>

              <div style={{
                backgroundColor: '#0f1419',
                border: '1px solid #374151',
                borderRadius: '6px',
                padding: '12px',
                fontSize: '12px',
                color: '#9ca3af'
              }}>
                💡 <strong>Tip:</strong> Exports include current filter settings and visible data only.
              </div>
            </div>
          )}
        </div>
      )}

      {/* Layout Editor Modal */}
      {showLayoutEditor && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1001
        }}>
          <div style={{
            backgroundColor: '#1a1f25',
            border: '1px solid #2a3441',
            borderRadius: '8px',
            padding: '24px',
            width: '90%',
            maxWidth: '600px',
            color: '#e5e7eb'
          }}>
            <h3 style={{ margin: '0 0 16px 0' }}>✨ Custom Layout Builder</h3>
            <p style={{ color: '#9ca3af', fontSize: '14px', marginBottom: '20px' }}>
              Feature coming soon! Build custom dashboard layouts with drag-and-drop components.
            </p>
            <button
              onClick={() => setShowLayoutEditor(false)}
              style={{
                backgroundColor: '#6b7280',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                padding: '8px 16px',
                fontSize: '14px',
                cursor: 'pointer'
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default AdvancedDashboardControls;