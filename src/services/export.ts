import type { NetworkData, Device, Alert, ReportConfig } from '../types'
import { databaseService } from './storage'

// Export service for generating reports and data exports
export class ExportService {
  // Generate CSV from array data
  private arrayToCSV(data: any[], headers?: string[]): string {
    if (data.length === 0) return ''
    
    const csvHeaders = headers || Object.keys(data[0])
    const csvRows = data.map(row => 
      csvHeaders.map(header => {
        const value = row[header]
        // Escape quotes and wrap in quotes if contains comma or quote
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`
        }
        return value
      }).join(',')
    )
    
    return [csvHeaders.join(','), ...csvRows].join('\n')
  }

  // Generate and download CSV file
  private downloadCSV(csv: string, filename: string): void {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', filename)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    }
  }

  // Generate and download JSON file
  private downloadJSON(data: any, filename: string): void {
    const json = JSON.stringify(data, null, 2)
    const blob = new Blob([json], { type: 'application/json;charset=utf-8;' })
    const link = document.createElement('a')
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', filename)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    }
  }

  // Export current dashboard data
  async exportDashboardData(data: NetworkData, format: 'csv' | 'json' = 'csv'): Promise<void> {
    const timestamp = new Date().toISOString().split('T')[0]
    
    if (format === 'csv') {
      // Export devices as CSV
      const devicesCSV = this.arrayToCSV(data.devices)
      this.downloadCSV(devicesCSV, `network-devices-${timestamp}.csv`)
      
      // Export alerts as CSV
      const alertsCSV = this.arrayToCSV(data.alerts)
      this.downloadCSV(alertsCSV, `network-alerts-${timestamp}.csv`)
      
      // Export metrics summary as CSV
      const metricsData = [
        { metric: 'CPU', current: data.metrics.cpu.current, status: data.metrics.cpu.current > 80 ? 'Critical' : data.metrics.cpu.current > 60 ? 'Warning' : 'Normal' },
        { metric: 'Memory', current: data.metrics.memory.current, status: data.metrics.memory.current > 85 ? 'Critical' : data.metrics.memory.current > 70 ? 'Warning' : 'Normal' },
        { metric: 'Network', current: data.metrics.network.current, status: data.metrics.network.current > 90 ? 'Critical' : data.metrics.network.current > 75 ? 'Warning' : 'Normal' }
      ]
      const metricsCSV = this.arrayToCSV(metricsData)
      this.downloadCSV(metricsCSV, `system-metrics-${timestamp}.csv`)
    } else {
      this.downloadJSON(data, `dashboard-export-${timestamp}.json`)
    }
  }

  // Export device list
  async exportDevices(devices: Device[], format: 'csv' | 'json' = 'csv'): Promise<void> {
    const timestamp = new Date().toISOString().split('T')[0]
    
    if (format === 'csv') {
      const csv = this.arrayToCSV(devices)
      this.downloadCSV(csv, `devices-export-${timestamp}.csv`)
    } else {
      this.downloadJSON(devices, `devices-export-${timestamp}.json`)
    }
  }

  // Export alerts with filtering
  async exportAlerts(alerts: Alert[], filters?: { type?: string; acknowledged?: boolean }, format: 'csv' | 'json' = 'csv'): Promise<void> {
    let filteredAlerts = alerts
    
    if (filters) {
      filteredAlerts = alerts.filter(alert => {
        if (filters.type && alert.type !== filters.type) return false
        if (filters.acknowledged !== undefined && alert.acknowledged !== filters.acknowledged) return false
        return true
      })
    }
    
    const timestamp = new Date().toISOString().split('T')[0]
    const filterSuffix = filters ? `-filtered` : ''
    
    if (format === 'csv') {
      const csv = this.arrayToCSV(filteredAlerts)
      this.downloadCSV(csv, `alerts-export${filterSuffix}-${timestamp}.csv`)
    } else {
      this.downloadJSON(filteredAlerts, `alerts-export${filterSuffix}-${timestamp}.json`)
    }
  }

  // Export historical metrics data
  async exportMetricsHistory(type: string, hours: number = 24, format: 'csv' | 'json' = 'csv'): Promise<void> {
    try {
      const historicalData = await databaseService.getMetricsHistory(type, hours)
      const timestamp = new Date().toISOString().split('T')[0]
      
      if (format === 'csv') {
        const csv = this.arrayToCSV(historicalData)
        this.downloadCSV(csv, `${type}-metrics-${hours}h-${timestamp}.csv`)
      } else {
        this.downloadJSON(historicalData, `${type}-metrics-${hours}h-${timestamp}.json`)
      }
    } catch (error) {
      console.error('Failed to export metrics history:', error)
      throw new Error('Failed to export historical data')
    }
  }

  // Generate comprehensive report
  async generateReport(config: ReportConfig): Promise<void> {
    const timestamp = new Date().toISOString().split('T')[0]
    const reportData: any = {
      reportConfig: config,
      generatedAt: new Date().toISOString(),
      data: {}
    }

    switch (config.type) {
      case 'summary':
        // Get current dashboard data (would come from API in real implementation)
        reportData.data = {
          summary: 'Comprehensive network monitoring report',
          timeRange: config.timeRange,
          // Add summary statistics here
        }
        break
        
      case 'metrics':
        try {
          const cpuData = await databaseService.getMetricsHistory('cpu', 24)
          const memoryData = await databaseService.getMetricsHistory('memory', 24)
          const networkData = await databaseService.getMetricsHistory('network', 24)
          
          reportData.data = {
            cpu: cpuData,
            memory: memoryData,
            network: networkData
          }
        } catch (error) {
          console.warn('Could not load historical metrics, using current data')
          reportData.data = { message: 'Historical data not available' }
        }
        break
        
      case 'alerts':
        try {
          const alertsHistory = await databaseService.getAlertsHistory(7)
          reportData.data = { alerts: alertsHistory }
        } catch (error) {
          console.warn('Could not load alerts history')
          reportData.data = { message: 'Alerts history not available' }
        }
        break
        
      case 'devices':
        // Would fetch from API in real implementation
        reportData.data = { message: 'Device report - would fetch from API' }
        break
    }

    const filename = `${config.type}-report-${timestamp}`
    
    if (config.format === 'csv' && Array.isArray(reportData.data)) {
      const csv = this.arrayToCSV(reportData.data)
      this.downloadCSV(csv, `${filename}.csv`)
    } else {
      this.downloadJSON(reportData, `${filename}.json`)
    }
  }

  // Export user preferences and settings
  async exportUserSettings(userId: string): Promise<void> {
    const { preferencesService } = await import('./storage')
    const userData = preferencesService.exportUserData(userId)
    const timestamp = new Date().toISOString().split('T')[0]
    
    const blob = new Blob([userData], { type: 'application/json;charset=utf-8;' })
    const link = document.createElement('a')
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `noc-dashboard-settings-${userId}-${timestamp}.json`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    }
  }

  // Import user settings
  async importUserSettings(userId: string, file: File): Promise<boolean> {
    try {
      const text = await file.text()
      const { preferencesService } = await import('./storage')
      return preferencesService.importUserData(userId, text)
    } catch (error) {
      console.error('Failed to import user settings:', error)
      return false
    }
  }

  // Generate PDF report (basic implementation - would need a PDF library for full functionality)
  async generatePDFReport(data: any, title: string): Promise<void> {
    // This is a placeholder - in a real implementation, you would use a library like jsPDF
    console.log('PDF generation would be implemented with a PDF library')
    
    // For now, we'll create a formatted HTML version that can be printed
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${title}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .section { margin-bottom: 20px; }
            .data { background: #f5f5f5; padding: 10px; border-radius: 5px; }
            pre { white-space: pre-wrap; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${title}</h1>
            <p>Generated on: ${new Date().toLocaleString()}</p>
          </div>
          <div class="section">
            <h2>Report Data</h2>
            <div class="data">
              <pre>${JSON.stringify(data, null, 2)}</pre>
            </div>
          </div>
        </body>
      </html>
    `
    
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8;' })
    const link = document.createElement('a')
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `${title.toLowerCase().replace(/\s+/g, '-')}.html`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    }
  }
}

// Create and export service instance
export const exportService = new ExportService()

// Export utility functions
export const exportUtils = {
  formatDateForFilename: (date: Date): string => {
    return date.toISOString().split('T')[0]
  },
  
  sanitizeFilename: (filename: string): string => {
    return filename.replace(/[^a-z0-9]/gi, '-').toLowerCase()
  },
  
  getFileExtension: (format: string): string => {
    switch (format) {
      case 'csv': return '.csv'
      case 'json': return '.json'
      case 'pdf': return '.pdf'
      default: return '.txt'
    }
  }
}