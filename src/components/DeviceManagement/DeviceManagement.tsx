import React, { useState } from 'react';
import type { Device } from '../../types';

interface DeviceFormData {
  name: string;
  ip: string;
  type: 'server' | 'router' | 'switch' | 'firewall' | 'workstation';
  location: string;
  description: string;
  monitoringEnabled: boolean;
  thresholds: {
    cpu: number;
    memory: number;
    disk: number;
    network: number;
  };
  tags: string[];
}

interface DeviceManagementProps {
  devices: Device[];
  onDeviceAdd: (device: DeviceFormData) => void;
  onDeviceUpdate: (deviceId: string, updates: Partial<DeviceFormData>) => void;
  onDeviceDelete: (deviceId: string) => void;
  onDeviceToggle: (deviceId: string, enabled: boolean) => void;
}

const DeviceManagement: React.FC<DeviceManagementProps> = ({
  devices,
  onDeviceAdd,
  onDeviceUpdate,
  onDeviceDelete,
  onDeviceToggle
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingDevice, setEditingDevice] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const [formData, setFormData] = useState<DeviceFormData>({
    name: '',
    ip: '',
    type: 'server',
    location: '',
    description: '',
    monitoringEnabled: true,
    thresholds: {
      cpu: 80,
      memory: 85,
      disk: 90,
      network: 95
    },
    tags: []
  });

  const deviceTypes = [
    { value: 'server', label: '🖥️ Server', icon: '🖥️' },
    { value: 'router', label: '📡 Router', icon: '📡' },
    { value: 'switch', label: '🔀 Switch', icon: '🔀' },
    { value: 'firewall', label: '🛡️ Firewall', icon: '🛡️' },
    { value: 'workstation', label: '💻 Workstation', icon: '💻' }
  ];

  const resetForm = () => {
    setFormData({
      name: '',
      ip: '',
      type: 'server',
      location: '',
      description: '',
      monitoringEnabled: true,
      thresholds: {
        cpu: 80,
        memory: 85,
        disk: 90,
        network: 95
      },
      tags: []
    });
    setEditingDevice(null);
    setShowAddForm(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingDevice) {
      onDeviceUpdate(editingDevice, formData);
    } else {
      onDeviceAdd(formData);
    }
    
    resetForm();
  };

  const handleEdit = (device: Device) => {
    setFormData({
      name: device.name,
      ip: device.ip,
      type: device.type as any,
      location: device.location || '',
      description: device.description || '',
      monitoringEnabled: device.monitoringEnabled ?? true,
      thresholds: device.thresholds || {
        cpu: 80,
        memory: 85,
        disk: 90,
        network: 95
      },
      tags: device.tags || []
    });
    setEditingDevice(device.id);
    setShowAddForm(true);
  };

  const filteredDevices = devices.filter(device => {
    const matchesSearch = device.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         device.ip.includes(searchTerm) ||
                         (device.location && device.location.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesType = filterType === 'all' || device.type === filterType;
    const matchesStatus = filterStatus === 'all' || device.status === filterStatus;
    
    return matchesSearch && matchesType && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return '#10b981';
      case 'warning': return '#f59e0b';
      case 'critical': return '#ef4444';
      case 'offline': return '#6b7280';
      default: return '#6b7280';
    }
  };

  const getTypeIcon = (type: string) => {
    const typeObj = deviceTypes.find(t => t.value === type);
    return typeObj ? typeObj.icon : '🖥️';
  };

  return (
    <div style={{
      backgroundColor: '#1a1f25',
      border: '1px solid #2a3441',
      borderRadius: '8px',
      padding: '24px',
      color: '#e5e7eb'
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px'
      }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '24px', fontWeight: 'bold' }}>
            🔧 Device Management
          </h2>
          <p style={{ margin: '4px 0 0 0', color: '#9ca3af', fontSize: '14px' }}>
            Manage network devices and monitoring configuration
          </p>
        </div>
        
        <button
          onClick={() => setShowAddForm(true)}
          style={{
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            padding: '10px 16px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          ➕ Add Device
        </button>
      </div>

      {/* Filters */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr auto auto auto',
        gap: '12px',
        marginBottom: '24px',
        alignItems: 'center'
      }}>
        <input
          type="text"
          placeholder="🔍 Search devices..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            backgroundColor: '#0f1419',
            border: '1px solid #374151',
            borderRadius: '6px',
            padding: '8px 12px',
            color: '#e5e7eb',
            fontSize: '14px'
          }}
        />
        
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          style={{
            backgroundColor: '#0f1419',
            border: '1px solid #374151',
            borderRadius: '6px',
            padding: '8px 12px',
            color: '#e5e7eb',
            fontSize: '14px'
          }}
        >
          <option value="all">All Types</option>
          {deviceTypes.map(type => (
            <option key={type.value} value={type.value}>{type.label}</option>
          ))}
        </select>
        
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          style={{
            backgroundColor: '#0f1419',
            border: '1px solid #374151',
            borderRadius: '6px',
            padding: '8px 12px',
            color: '#e5e7eb',
            fontSize: '14px'
          }}
        >
          <option value="all">All Status</option>
          <option value="online">🟢 Online</option>
          <option value="warning">🟡 Warning</option>
          <option value="critical">🔴 Critical</option>
          <option value="offline">⚫ Offline</option>
        </select>

        <div style={{ fontSize: '14px', color: '#9ca3af' }}>
          {filteredDevices.length} devices
        </div>
      </div>

      {/* Device List */}
      <div style={{
        display: 'grid',
        gap: '12px',
        marginBottom: '24px'
      }}>
        {filteredDevices.map(device => (
          <div key={device.id} style={{
            backgroundColor: '#0f1419',
            border: '1px solid #374151',
            borderRadius: '6px',
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1 }}>
              <div style={{
                fontSize: '24px',
                display: 'flex',
                alignItems: 'center'
              }}>
                {getTypeIcon(device.type)}
              </div>
              
              <div style={{ flex: 1 }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  marginBottom: '4px'
                }}>
                  <span style={{ fontWeight: '600', fontSize: '16px' }}>
                    {device.name}
                  </span>
                  <div style={{
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    backgroundColor: getStatusColor(device.status)
                  }}></div>
                  <span style={{
                    fontSize: '12px',
                    color: '#9ca3af',
                    textTransform: 'capitalize'
                  }}>
                    {device.status}
                  </span>
                </div>
                
                <div style={{ fontSize: '14px', color: '#9ca3af' }}>
                  📍 {device.ip} • {device.location || 'No location set'}
                </div>
                
                {device.description && (
                  <div style={{ fontSize: '13px', color: '#6b7280', marginTop: '4px' }}>
                    {device.description}
                  </div>
                )}
              </div>
              
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '12px',
                minWidth: '240px'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', color: '#9ca3af' }}>CPU</div>
                  <div style={{
                    fontSize: '16px',
                    fontWeight: '600',
                    color: device.cpu > 80 ? '#ef4444' : device.cpu > 60 ? '#f59e0b' : '#10b981'
                  }}>
                    {device.cpu}%
                  </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', color: '#9ca3af' }}>Memory</div>
                  <div style={{
                    fontSize: '16px',
                    fontWeight: '600',
                    color: device.memory > 85 ? '#ef4444' : device.memory > 70 ? '#f59e0b' : '#10b981'
                  }}>
                    {device.memory}%
                  </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', color: '#9ca3af' }}>Uptime</div>
                  <div style={{ fontSize: '14px', fontWeight: '600' }}>
                    {device.uptime}
                  </div>
                </div>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '8px', marginLeft: '16px' }}>
              <button
                onClick={() => onDeviceToggle(device.id, !(device.monitoringEnabled ?? true))}
                style={{
                  backgroundColor: device.monitoringEnabled ? '#ef4444' : '#10b981',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '6px 10px',
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
                title={device.monitoringEnabled ? 'Disable monitoring' : 'Enable monitoring'}
              >
                {device.monitoringEnabled ? '⏸️' : '▶️'}
              </button>
              
              <button
                onClick={() => handleEdit(device)}
                style={{
                  backgroundColor: '#6b7280',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '6px 10px',
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
                title="Edit device"
              >
                ✏️
              </button>
              
              <button
                onClick={() => {
                  if (confirm(`Are you sure you want to delete ${device.name}?`)) {
                    onDeviceDelete(device.id);
                  }
                }}
                style={{
                  backgroundColor: '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '6px 10px',
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
                title="Delete device"
              >
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Form Modal */}
      {showAddForm && (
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
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: '#1a1f25',
            border: '1px solid #2a3441',
            borderRadius: '8px',
            padding: '24px',
            width: '90%',
            maxWidth: '600px',
            maxHeight: '90vh',
            overflow: 'auto'
          }}>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '20px' }}>
              {editingDevice ? '✏️ Edit Device' : '➕ Add New Device'}
            </h3>
            
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gap: '16px' }}>
                {/* Basic Info */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#9ca3af' }}>
                      Device Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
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
                  
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#9ca3af' }}>
                      IP Address *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.ip}
                      onChange={(e) => setFormData({...formData, ip: e.target.value})}
                      placeholder="192.168.1.1"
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
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#9ca3af' }}>
                      Device Type
                    </label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({...formData, type: e.target.value as any})}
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
                      {deviceTypes.map(type => (
                        <option key={type.value} value={type.value}>{type.label}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#9ca3af' }}>
                      Location
                    </label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData({...formData, location: e.target.value})}
                      placeholder="Data Center A, Rack 12"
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
                </div>

                {/* Description */}
                <div>
                  <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#9ca3af' }}>
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="Additional details about this device..."
                    rows={3}
                    style={{
                      width: '100%',
                      backgroundColor: '#0f1419',
                      border: '1px solid #374151',
                      borderRadius: '6px',
                      padding: '8px 12px',
                      color: '#e5e7eb',
                      fontSize: '14px',
                      resize: 'vertical'
                    }}
                  />
                </div>

                {/* Monitoring Thresholds */}
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: '#9ca3af' }}>
                    Alert Thresholds (%)
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px', fontSize: '12px', color: '#6b7280' }}>
                        CPU
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={formData.thresholds.cpu}
                        onChange={(e) => setFormData({
                          ...formData,
                          thresholds: {...formData.thresholds, cpu: parseInt(e.target.value)}
                        })}
                        style={{
                          width: '100%',
                          backgroundColor: '#0f1419',
                          border: '1px solid #374151',
                          borderRadius: '4px',
                          padding: '6px 8px',
                          color: '#e5e7eb',
                          fontSize: '14px'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px', fontSize: '12px', color: '#6b7280' }}>
                        Memory
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={formData.thresholds.memory}
                        onChange={(e) => setFormData({
                          ...formData,
                          thresholds: {...formData.thresholds, memory: parseInt(e.target.value)}
                        })}
                        style={{
                          width: '100%',
                          backgroundColor: '#0f1419',
                          border: '1px solid #374151',
                          borderRadius: '4px',
                          padding: '6px 8px',
                          color: '#e5e7eb',
                          fontSize: '14px'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px', fontSize: '12px', color: '#6b7280' }}>
                        Disk
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={formData.thresholds.disk}
                        onChange={(e) => setFormData({
                          ...formData,
                          thresholds: {...formData.thresholds, disk: parseInt(e.target.value)}
                        })}
                        style={{
                          width: '100%',
                          backgroundColor: '#0f1419',
                          border: '1px solid #374151',
                          borderRadius: '4px',
                          padding: '6px 8px',
                          color: '#e5e7eb',
                          fontSize: '14px'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px', fontSize: '12px', color: '#6b7280' }}>
                        Network
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={formData.thresholds.network}
                        onChange={(e) => setFormData({
                          ...formData,
                          thresholds: {...formData.thresholds, network: parseInt(e.target.value)}
                        })}
                        style={{
                          width: '100%',
                          backgroundColor: '#0f1419',
                          border: '1px solid #374151',
                          borderRadius: '4px',
                          padding: '6px 8px',
                          color: '#e5e7eb',
                          fontSize: '14px'
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Monitoring Enabled */}
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                    <input
                      type="checkbox"
                      checked={formData.monitoringEnabled}
                      onChange={(e) => setFormData({...formData, monitoringEnabled: e.target.checked})}
                    />
                    Enable monitoring for this device
                  </label>
                </div>
              </div>

              {/* Form Actions */}
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '12px',
                marginTop: '24px'
              }}>
                <button
                  type="button"
                  onClick={resetForm}
                  style={{
                    backgroundColor: '#6b7280',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '10px 16px',
                    fontSize: '14px',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    backgroundColor: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '10px 16px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  {editingDevice ? 'Update Device' : 'Add Device'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeviceManagement;