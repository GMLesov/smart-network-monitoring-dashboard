import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const getStatusColor = (status: string) => {
  switch (status) {
    case 'online':
      return 'text-status-online'
    case 'offline':
      return 'text-status-offline'
    case 'warning':
      return 'text-status-warning'
    case 'critical':
      return 'text-status-critical'
    default:
      return 'text-noc-text-muted'
  }
}

export const getStatusBgColor = (status: string) => {
  switch (status) {
    case 'online':
      return 'bg-status-online'
    case 'offline':
      return 'bg-status-offline'
    case 'warning':
      return 'bg-status-warning'
    case 'critical':
      return 'bg-status-critical'
    default:
      return 'bg-noc-text-muted'
  }
}